/**
 * 公式点击复制。
 *
 * markdown-it-mathjax3 的公式是 MathJax SVG：字形是 <path>，没有可拖选的文字节点；
 * 旁边给读屏器的 MathML 又带 user-select:none。构建时 config.mts 把 TeX 源码写进
 * mjx-container 的 data-tex，这里负责「点击整块公式 / 回车」复制源码到剪贴板。
 */

const TOAST_CLASS = 'math-copy-toast'

let toast: HTMLDivElement | undefined
let toastTimer: number | undefined

function ensureToast(): HTMLDivElement {
  if (!toast) {
    toast = document.createElement('div')
    toast.className = TOAST_CLASS
    // 常驻的 live region：内容变化时屏幕阅读器会播报
    toast.setAttribute('role', 'status')
    toast.setAttribute('aria-live', 'polite')
    document.body.appendChild(toast)
  }
  return toast
}

function showToast(message: string): void {
  const el = ensureToast()
  el.textContent = message
  el.classList.add('is-visible')
  if (toastTimer !== undefined) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 1800)
}

async function writeClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 非安全上下文或权限被拒时走下面的兜底
    }
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  return ok
}

async function copyFormula(source: string): Promise<void> {
  const ok = await writeClipboard(source)
  showToast(ok ? '已复制公式源码' : '复制失败：浏览器未允许写入剪贴板')
}

function formulaHost(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>('mjx-container[data-tex]')
}

/** 全局挂载一次（enhanceApp 里调用）；跨页导航后监听器继续生效 */
export function installMathCopy(): void {
  ensureToast()

  // 拖选正文经过公式时松手也会派发 click：按下时没有选区、松开时出现选区，就跳过复制
  let pressedWithCollapsedSelection = true
  window.addEventListener(
    'mousedown',
    () => {
      const selection = window.getSelection()
      pressedWithCollapsedSelection = !selection || selection.isCollapsed
    },
    true
  )
  window.addEventListener('click', (event) => {
    const host = formulaHost(event.target)
    if (!host) return
    const selection = window.getSelection()
    if (selection && !selection.isCollapsed && pressedWithCollapsedSelection) return
    void copyFormula(host.dataset.tex ?? '')
  })
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const host = formulaHost(event.target)
    if (!host) return
    event.preventDefault()
    void copyFormula(host.dataset.tex ?? '')
  })
}
