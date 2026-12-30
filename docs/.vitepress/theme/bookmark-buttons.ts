/**
 * 把「收藏本节」按钮挂到正文每个 h2 上。
 *
 * 为什么用 DOM 注入而不是改 markdown 渲染器：站点里的正文来自多个栏目
 * （C 笔记、STM32、机器人队课件…）且有不少由脚本生成，改渲染器要动全站管线；
 * 按钮纯属交互层，挂在主题里跟着路由走最省事，也不影响静态构建产物。
 *
 * 状态来源只有一份：localStorage（见 bookmarks.ts）。按钮点一下切换、
 * 立刻回读一次，所以同页多个按钮、其它标签页改动、从书签页删掉之后再回来，
 * 显示都一致。
 */
import { isBookmarked, toggleBookmark } from './bookmarks'
import { documentPath } from './page-path'
import { resumeLabel } from './resume'

const BTN = 'bm-toggle'
const CLEAN = /[\u200b-\u200d\ufeff]/g

const ICON =
  '<svg viewBox="0 0 16 18" width="13" height="14" aria-hidden="true" focusable="false">' +
  '<path d="M3.5 1.5h9a1 1 0 0 1 1 1v14.1l-5.5-3.7-5.5 3.7V2.5a1 1 0 0 1 1-1Z" ' +
  'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'

/** 标题里带 VitePress 的锚点「#」和零宽字符，取纯文本 */
function cleanTitle(el: Element | null): string {
  if (!el) return ''
  const clone = el.cloneNode(true) as HTMLElement
  clone.querySelectorAll('a.header-anchor, .bm-toggle').forEach((node) => node.remove())
  return (clone.textContent ?? '').replace(CLEAN, '').replace(/#+$/, '').replace(/\s+/g, ' ').trim()
}

function currentPath(): string {
  return documentPath(location.pathname)
}

function pageTitle(): string {
  const h1 = document.querySelector<HTMLElement>('.vp-doc h1')
  return (
    cleanTitle(h1) ||
    document.title.split(' | ')[0]?.trim() ||
    document.title ||
    currentPath()
  )
}

/** 只传文章和小节；终端打开可编辑的今日任务，确认后才保存。 */
export function mountStudyLinks(path: string, title: string): void {
  const source = new URL('https://rysta.pages.dev')
  source.pathname = path
  document.querySelectorAll<HTMLElement>('.vp-doc :is(h1,h2,h3)[id]').forEach((heading) => {
    if (!heading.id || heading.querySelector('.r-study-link')) return
    const section = cleanTitle(heading)
    if (!section) return
    source.hash = heading.id
    const text = heading.tagName === 'H1' ? section : `${title.slice(0, 60)} · ${section}`
    const params = new URLSearchParams({ source: source.href, title: text.slice(0, 100) })
    const link = document.createElement('a')
    link.className = 'r-study-link'
    link.href = `https://rysta-terminal.pages.dev/#study?${params}`
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.title = '在 Rysta 的数字终端新建今日任务（新标签页）'
    link.setAttribute('aria-label', `加入今日：${section}（新标签页）`)
    heading.appendChild(link)
  })
}

function paint(btn: HTMLButtonElement, hash: string, section: string): void {
  const on = isBookmarked(currentPath(), hash)
  btn.setAttribute('aria-pressed', on ? 'true' : 'false')
  const label = `${on ? '取消收藏本节' : '收藏本节'}：${section}`
  btn.setAttribute('aria-label', label)
  btn.title = on ? '已收藏，点击取消' : '收藏这一节（存本机浏览器）'
}

function buildButton(hash: string, section: string): HTMLButtonElement {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = BTN
  btn.dataset.hash = hash
  btn.dataset.section = section
  btn.innerHTML = ICON
  paint(btn, hash, section)
  btn.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopPropagation()
    const path = currentPath()
    toggleBookmark({
      path,
      hash,
      page: pageTitle(),
      section,
      label: resumeLabel(path)
    })
    syncBookmarkButtons()
    btn.classList.remove('is-pulse')
    // 强制回流一次，连续收藏不同小节时动画能重放
    void btn.offsetWidth
    btn.classList.add('is-pulse')
    window.setTimeout(() => btn.classList.remove('is-pulse'), 420)
  })
  return btn
}

/** 给当前页每个带 id 的 h2 补按钮；已经有的跳过（SPA 回退/重复调用安全） */
export function mountBookmarkButtons(): void {
  const scope = document.querySelector('.vp-doc')
  if (!scope) return
  scope.querySelectorAll<HTMLHeadingElement>('h2[id]').forEach((heading) => {
    if (!heading.id || heading.querySelector(`.${BTN}`)) return
    const section = cleanTitle(heading)
    if (!section) return
    heading.appendChild(buildButton(heading.id, section))
  })
}

/** 依据 localStorage 重画当前页所有按钮（收藏/取消收藏、跨标签页改动后调用） */
export function syncBookmarkButtons(): void {
  document.querySelectorAll<HTMLButtonElement>(`.${BTN}`).forEach((btn) => {
    const hash = btn.dataset.hash ?? ''
    const section = btn.dataset.section ?? ''
    if (hash) paint(btn, hash, section)
  })
}
