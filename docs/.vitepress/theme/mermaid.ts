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
  const bg = readToken(root, '--r-bg-surface', dark ? '#242422' : '#fbf8f2')
  const muted = readToken(root, '--r-bg-muted', dark ? '#2e2e2c' : '#ece5d8')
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
      fontSize: '14px',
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
      // 宽图（如三次翻转、KMP 前缀函数）按容器宽度等比缩小，不出现横向滚动
      useMaxWidth: true,
      padding: 12,
      nodeSpacing: 34,
      rankSpacing: 44
    },
    state: { useMaxWidth: true },
    sequence: { useMaxWidth: true }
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
      void renderBlocks(blocks, true)
    }, 120)
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
}

/** 扫描当前页面的 mermaid 代码块并渲染成 SVG。没有代码块时什么都不做（也不会加载 mermaid）。 */
export async function renderMermaid(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const blocks = Array.from(document.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)).filter(
    (block) => block.dataset.mermaidRendered !== '1'
  )
  if (!blocks.length) return
  ensureThemeObserver()
  await renderBlocks(blocks, false)
}
