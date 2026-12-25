/**
 * Mermaid 图解渲染（客户端）。
 *
 * 站点里只有少数笔记带 ```mermaid 代码块（如 C 语言的 40 题型多解笔记）。
 * mermaid 体积较大，这里做成动态 import：没有图解的页面不会加载它。
 *
 * 流程：VitePress 先把 ```mermaid 渲染成 <div class="language-mermaid"><pre><code>源码</code></pre></div>；
 * 水合后（onMounted / 路由切换）把源码取出来交给 mermaid.render，生成 SVG 替换进同一个容器。
 * 配色从主题的 --r-* token 读取，明暗两套跟随站点主题；主题切换后按新配色重画。
 */
import type { MermaidConfig } from 'mermaid'

type MermaidApi = (typeof import('mermaid'))['default']

let mermaidPromise: Promise<MermaidApi> | null = null
let themeObserver: MutationObserver | null = null
let themeTimer: number | undefined
let lastDark = false
let renderSeq = 0

/** 容器选择器：正文里由 VitePress 生成的 mermaid 代码块 */
const BLOCK_SELECTOR = '.vp-doc .language-mermaid'

function loadMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((mod) => mod.default)
  }
  return mermaidPromise
}

function readToken(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim()
  return value || fallback
}

/** 把主题的 --r-* token 翻译成 mermaid 的 themeVariables（暖纸色 / 暗色炭黑各一套）。 */
function buildConfig(dark: boolean): MermaidConfig {
  const root = getComputedStyle(document.documentElement)
  // 画布用暖纸底（--r-mermaid-canvas），节点用更亮的奶油纸（--r-mermaid-node），避免纯白底
  const bg = readToken(root, '--r-mermaid-canvas', dark ? '#20201f' : '#f0ebe1')
  const muted = readToken(root, '--r-mermaid-node', dark ? '#2e2e2c' : '#faf9f5')
  const text = readToken(root, '--r-text-1', dark ? '#e9e9e4' : '#241f1a')
  const text2 = readToken(root, '--r-text-2', dark ? '#a9a9a3' : '#5c5247')
  const border = readToken(root, '--r-border-strong', dark ? 'rgba(233,233,228,.13)' : 'rgba(36,31,26,.26)')
  const accent = readToken(root, '--r-accent', dark ? '#d97757' : '#b23e2a')
  const accentSubtle = readToken(root, '--r-accent-subtle', dark ? 'rgba(217,119,87,.14)' : '#f7eae1')
  const fontFamily = readToken(root, '--r-font-sans', 'system-ui, sans-serif')

  return {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    darkMode: dark,
    themeVariables: {
      darkMode: dark,
      background: bg,
      fontFamily,
      fontSize: '16px',
      primaryColor: muted,
      primaryTextColor: text,
      primaryBorderColor: border,
      secondaryColor: bg,
      secondaryTextColor: text,
      secondaryBorderColor: border,
      tertiaryColor: bg,
      tertiaryTextColor: text,
      tertiaryBorderColor: border,
      mainBkg: muted,
      nodeBorder: border,
      nodeTextColor: text,
      lineColor: text2,
      textColor: text,
      clusterBkg: bg,
      clusterBorder: border,
      titleColor: text,
      edgeLabelBackground: bg,
      labelTextColor: text,
      labelBoxBkgColor: muted,
      labelBoxBorderColor: border,
      loopTextColor: text,
      noteBkgColor: muted,
      noteTextColor: text,
      noteBorderColor: border,
      actorBkg: muted,
      actorBorder: border,
      actorTextColor: text,
      actorLineColor: text2,
      signalColor: text2,
      signalTextColor: text,
      activationBkgColor: accentSubtle,
      activationBorderColor: accent,
      stateBkg: muted,
      stateLabelColor: text,
      transitionColor: text2,
      transitionLabelColor: text2,
      compositeBackground: bg,
      compositeTitleBackground: bg,
      compositeBorder: border,
      altBackground: bg
    },
    flowchart: {
      htmlLabels: true,
      curve: 'basis',
      // 不用 useMaxWidth 把宽图压进正文宽度：1600px 的横向图缩到 750px 字只剩 6px。
      // 统一按原始像素（1:1）输出，窄图不放大、宽图在容器内横向滑动，并可点击放大查看。
      useMaxWidth: false,
      padding: 12,
      nodeSpacing: 34,
      rankSpacing: 44
    },
    state: { useMaxWidth: false },
    sequence: { useMaxWidth: false }
  }
}

function cleanupTemp(id: string): void {
  // mermaid.render 会在 body 上挂临时容器（id 为 d<id> 或 <id>），出错时可能残留
  for (const candidate of [`d${id}`, id]) {
    const el = document.getElementById(candidate)
    if (el && !el.closest('.vp-doc')) el.remove()
  }
}

async function renderOne(mermaid: MermaidApi, block: HTMLElement, dark: boolean, force: boolean): Promise<void> {
  if (block.dataset.mermaidRendered === '1' && !force) return
  const source = block.dataset.mermaidSource ?? block.querySelector('code')?.textContent?.trim() ?? ''
  if (!source) return
  block.dataset.mermaidSource = source
  block.dataset.mermaidRendered = '0'
  const id = `rst-mermaid-${++renderSeq}`
  try {
    mermaid.initialize(buildConfig(dark))
    const { svg } = await mermaid.render(id, source)
    // 渲染期间用户可能已切走路由：只替换仍在文档里的容器
    if (!block.isConnected) return
    block.innerHTML = svg
    block.classList.add('rst-mermaid')
    block.dataset.mermaidRendered = '1'
    block.removeAttribute('data-mermaid-error')
    applyNaturalSize(block)
    bindLightboxTrigger(block)
  } catch (error) {
    block.dataset.mermaidRendered = '0'
    block.dataset.mermaidError = '1'
    cleanupTemp(id)
    console.error('[mermaid] 图解渲染失败', error)
  }
}

async function renderBlocks(blocks: HTMLElement[], force: boolean): Promise<void> {
  if (!blocks.length) return
  const dark = document.documentElement.classList.contains('dark')
  lastDark = dark
  let mermaid: MermaidApi
  try {
    mermaid = await loadMermaid()
  } catch (error) {
    console.error('[mermaid] 加载失败，保留源码块', error)
    return
  }
  for (const block of blocks) {
    // 串行渲染：mermaid.initialize 是全局状态，并发会互相覆盖
    // eslint-disable-next-line no-await-in-loop
    await renderOne(mermaid, block, dark, force)
  }
}

function ensureThemeObserver(): void {
  if (themeObserver || typeof MutationObserver === 'undefined') return
  themeObserver = new MutationObserver(() => {
    if (themeTimer !== undefined) window.clearTimeout(themeTimer)
    themeTimer = window.setTimeout(() => {
      themeTimer = undefined
      const dark = document.documentElement.classList.contains('dark')
      if (dark === lastDark) return
      lastDark = dark
      const blocks = Array.from(document.querySelectorAll<HTMLElement>('.vp-doc .rst-mermaid[data-mermaid-source]'))
      void renderBlocks(blocks, true).then(() => {
        if (lightbox && !lightbox.root.hidden) void renderIntoLightbox(lightbox)
      })
    }, 120)
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
}

/** 让 SVG 以原始像素（1:1）显示；超出容器内宽时标记为宽图，走横向滚动而不是缩字。 */
function applyNaturalSize(block: HTMLElement): void {
  const svgEl = block.querySelector<SVGSVGElement>('svg')
  if (!svgEl) return
  const vb = (svgEl.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
  const attrW = Number.parseFloat(svgEl.getAttribute('width') || '')
  const naturalW = vb[2] > 0 ? vb[2] : Number.isFinite(attrW) ? attrW : block.clientWidth
  svgEl.style.width = `${Math.ceil(naturalW)}px`
  svgEl.style.maxWidth = 'none'
  svgEl.style.height = 'auto'
  const style = getComputedStyle(block)
  const padX = (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0)
  const innerW = block.clientWidth - padX
  block.dataset.mermaidWide = naturalW > innerW + 1 ? '1' : '0'
}

// ── 点击放大（Lightbox）─────────────────────────────────────────────────────
interface LightboxState {
  root: HTMLDivElement
  canvas: HTMLDivElement
  viewport: HTMLDivElement
  zoomLabel: HTMLSpanElement
  sourceSvg: SVGSVGElement | null
  naturalW: number
  naturalH: number
  zoom: number
  sourceText: string
  originBlock: HTMLElement | null
  lastFocus: HTMLElement | null
  prevBodyOverflow: string
}

let lightbox: LightboxState | null = null
let lightboxSeq = 0

function ensureLightbox(): LightboxState {
  if (lightbox) return lightbox
  const root = document.createElement('div')
  root.className = 'rst-mermaid-modal'
  root.hidden = true
  root.innerHTML = `
    <div class="rst-mermaid-modal__dialog" role="dialog" aria-modal="true" aria-label="图解大图预览">
      <div class="rst-mermaid-modal__bar">
        <span class="rst-mermaid-modal__title">图解预览</span>
        <div class="rst-mermaid-modal__actions">
          <button type="button" data-act="out" aria-label="缩小图解">−</button>
          <span class="rst-mermaid-modal__zoom" aria-live="polite">100%</span>
          <button type="button" data-act="in" aria-label="放大图解">+</button>
          <button type="button" data-act="fit">适应窗口</button>
          <button type="button" data-act="close" aria-label="关闭图解预览">关闭 ✕</button>
        </div>
      </div>
      <div class="rst-mermaid-modal__viewport"></div>
    </div>`

  const canvas = document.createElement('div')
  canvas.className = 'rst-mermaid-modal__canvas'
  const viewport = root.querySelector<HTMLDivElement>('.rst-mermaid-modal__viewport')!
  viewport.appendChild(canvas)

  const state: LightboxState = {
    root,
    canvas,
    viewport,
    zoomLabel: root.querySelector<HTMLSpanElement>('.rst-mermaid-modal__zoom')!,
    sourceSvg: null,
    naturalW: 0,
    naturalH: 0,
    zoom: 1,
    sourceText: '',
    originBlock: null,
    lastFocus: null,
    prevBodyOverflow: ''
  }

  const applyZoom = (next: number) => {
    state.zoom = Math.min(5, Math.max(0.2, next))
    state.canvas.style.width = `${Math.round(state.naturalW * state.zoom)}px`
    const svgEl = state.canvas.querySelector<SVGSVGElement>('svg')
    if (svgEl) {
      svgEl.style.width = `${Math.round(state.naturalW * state.zoom)}px`
      svgEl.style.height = `${Math.round(state.naturalH * state.zoom)}px`
      svgEl.style.maxWidth = 'none'
    }
    state.zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`
  }

  const fitZoom = (): number => {
    const vw = viewport.clientWidth || window.innerWidth - 48
    const vh = viewport.clientHeight || window.innerHeight - 120
    return Math.min(1.6, (vw - 32) / state.naturalW, (vh - 32) / state.naturalH)
  }

  root.addEventListener('click', (e) => {
    if (e.target === root) {
      closeLightbox()
      return
    }
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-act]')
    if (!btn) return
    const act = btn.dataset.act
    if (act === 'close') closeLightbox()
    else if (act === 'in') applyZoom(state.zoom * 1.25)
    else if (act === 'out') applyZoom(state.zoom / 1.25)
    else if (act === 'fit') applyZoom(fitZoom())
  })

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeLightbox()
    } else if (e.key === 'Tab') {
      const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button'))
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (!first || !last) return
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  })

  // 内部方法挂到 state 上供 open 调用
  ;(state as LightboxState & { applyZoom: (n: number) => void; fitZoom: () => number }).applyZoom = applyZoom
  ;(state as LightboxState & { fitZoom: () => number }).fitZoom = fitZoom

  document.body.appendChild(root)
  lightbox = state
  return state
}

function closeLightbox(): void {
  if (!lightbox || lightbox.root.hidden) return
  lightboxSeq++ // 作废尚未完成的弹层渲染，避免关闭后又插入 SVG
  lightbox.root.hidden = true
  lightbox.canvas.innerHTML = ''
  document.body.style.overflow = lightbox.prevBodyOverflow
  if (lightbox.lastFocus && lightbox.lastFocus.isConnected) lightbox.lastFocus.focus()
}

/**
 * 弹层用独立 id 重新渲染一份 SVG（而不是去掉 id 的克隆）：
 * Mermaid 生成的 <style> 规则全部写成 `#<svgId> ...` 作用域选择器，
 * 一旦去掉根节点 id，节点填充/描边/连线样式全部失效，退化成黑块。
 */
async function renderIntoLightbox(state: LightboxState): Promise<void> {
  const ticket = ++lightboxSeq
  const source = state.sourceText.trim()
  const id = `rst-mermaid-modal-${++renderSeq}`
  try {
    if (source) {
      const mermaid = await loadMermaid()
      mermaid.initialize(buildConfig(lastDark))
      const { svg } = await mermaid.render(id, source)
      cleanupTemp(id)
      if (ticket !== lightboxSeq || state.root.hidden) return
      state.canvas.innerHTML = svg
      return
    }
  } catch (error) {
    cleanupTemp(id)
    console.error('[mermaid] 弹层图解渲染失败，回退到保留 id 的克隆', error)
  }
  if (ticket !== lightboxSeq || state.root.hidden) return
  const originSvg = state.originBlock?.querySelector<SVGSVGElement>('svg')
  if (!originSvg) return
  state.canvas.innerHTML = ''
  // 回退克隆必须保留原 id，否则 <style> 里的 #id 选择器失效
  state.canvas.appendChild(originSvg.cloneNode(true))
}

function openLightbox(block: HTMLElement): void {
  const svgEl = block.querySelector<SVGSVGElement>('svg')
  if (!svgEl) return
  const state = ensureLightbox()
  const vb = (svgEl.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
  const renderedW = svgEl.getBoundingClientRect().width || block.clientWidth || 600
  const ratio = vb[2] > 0 && vb[3] > 0 ? vb[3] / vb[2] : svgEl.getBoundingClientRect().height / renderedW || 0.6
  state.naturalW = vb[2] > 0 ? vb[2] : renderedW
  state.naturalH = vb[3] > 0 ? vb[3] : state.naturalW * ratio
  state.sourceSvg = svgEl
  state.originBlock = block
  state.sourceText = block.dataset.mermaidSource ?? block.querySelector('code')?.textContent ?? ''
  state.lastFocus = block
  state.prevBodyOverflow = document.body.style.overflow
  state.canvas.innerHTML = ''

  state.root.hidden = false
  document.body.style.overflow = 'hidden'
  state.root.querySelector<HTMLButtonElement>('button[data-act="close"]')?.focus()
  void renderIntoLightbox(state).then(() => {
    if (state.root.hidden || !state.canvas.querySelector('svg')) return
    const currentSvg = state.canvas.querySelector<SVGSVGElement>('svg')!
    const cvb = (currentSvg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
    if (cvb[2] > 0 && cvb[3] > 0) {
      state.naturalW = cvb[2]
      state.naturalH = cvb[3]
    }
    const internal = state as LightboxState & { applyZoom: (n: number) => void; fitZoom: () => number }
    internal.applyZoom(internal.fitZoom())
  })
}

function bindLightboxTrigger(block: HTMLElement): void {
  if (block.dataset.mermaidZoomBound === '1') return
  block.dataset.mermaidZoomBound = '1'
  block.tabIndex = 0
  block.setAttribute('role', 'button')
  block.setAttribute('aria-label', '放大查看 Mermaid 图解')
  block.title = '点击放大查看'
  block.addEventListener('click', () => openLightbox(block))
  block.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openLightbox(block)
    }
  })
}

/** 扫描当前页面的 mermaid 代码块并渲染成 SVG。没有代码块时什么都不做（也不会加载 mermaid）。 */
export async function renderMermaid(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  closeLightbox()
  const blocks = Array.from(document.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)).filter(
    (block) => block.dataset.mermaidRendered !== '1'
  )
  if (!blocks.length) return
  ensureThemeObserver()
  await renderBlocks(blocks, false)
}
