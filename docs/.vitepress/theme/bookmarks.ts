/**
 * 书签的数据层。和 resume.ts 一样，全部存在浏览器本地，不上传任何东西。
 *
 * 一条书签对应「某个页面里的某一节」：path 是页面路径，hash 是那节的锚点 id。
 * 键是 path#hash，所以同一节重复收藏会被替换而不是叠加。
 * 首页、书签页本身不产生书签；外部 PDF/HTML 整页跳转时 theme 的 JS 不运行，也就收不进来。
 */
import { documentPath, sectionId } from './page-path'

export type BookmarkEntry = {
  /** 页面路径，例如 /c/notes/ch02 */
  path: string
  /** 小节锚点 id，例如 '2.3-数组'（不含 #） */
  hash: string
  /** 页面标题（h1） */
  page: string
  /** 小节标题（h2 文本，去掉锚点符号） */
  section: string
  /** 栏目名，复用 resumeLabel 的映射 */
  label: string
  /** 收藏时间戳 */
  at: number
}

const STORE = 'rysta:bookmarks:v1'

/** 收藏变化时派发到 window 的事件名；跨标签页的 storage 事件由 onBookmarksChanged 一并接住 */
export const BOOKMARK_EVENT = 'rysta:bookmarks-changed'

/** 上限只是防手滑刷爆 localStorage，正常用不到 */
const LIMIT = 800

export function bookmarkKey(path: string, hash: string): string {
  return `${documentPath(path)}#${sectionId(hash)}`
}

function isEntry(value: unknown): value is BookmarkEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Partial<BookmarkEntry>
  return (
    typeof entry.path === 'string' &&
    typeof entry.hash === 'string' &&
    typeof entry.page === 'string' &&
    typeof entry.section === 'string' &&
    typeof entry.label === 'string' &&
    typeof entry.at === 'number'
  )
}

/** 收藏时间倒序（最近收的在最前），坏数据直接跳过 */
export function readBookmarks(): BookmarkEntry[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const unique = new Map<string, BookmarkEntry>()
    let migrated = false
    for (const entry of parsed.filter(isEntry).sort((a, b) => b.at - a.at)) {
      const path = documentPath(entry.path)
      const hash = sectionId(entry.hash)
      if (!path || !hash) continue
      const key = `${path}#${hash}`
      if (path !== entry.path || hash !== entry.hash || unique.has(key)) migrated = true
      if (!unique.has(key)) unique.set(key, { ...entry, path, hash })
    }
    const list = [...unique.values()].slice(0, LIMIT)
    if (migrated) write(list, false)
    return list
  } catch {
    return []
  }
}

function write(list: BookmarkEntry[], notify = true): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(list.slice(0, LIMIT)))
  } catch {
    // 隐私模式 / 配额满：静默失败，界面上按钮保持原状即可
  }
  if (notify && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(BOOKMARK_EVENT))
}

export function isBookmarked(path: string, hash: string): boolean {
  const key = bookmarkKey(path, hash)
  return readBookmarks().some((entry) => bookmarkKey(entry.path, entry.hash) === key)
}

/** 切换收藏状态，返回切换后是否为「已收藏」 */
export function toggleBookmark(entry: Omit<BookmarkEntry, 'at'> & { at?: number }): boolean {
  const list = readBookmarks()
  const key = bookmarkKey(entry.path, entry.hash)
  const index = list.findIndex((item) => bookmarkKey(item.path, item.hash) === key)
  if (index >= 0) {
    list.splice(index, 1)
    write(list)
    return false
  }
  list.unshift({ ...entry, path: documentPath(entry.path), hash: sectionId(entry.hash), at: entry.at ?? Date.now() })
  write(list)
  return true
}

export function removeBookmark(path: string, hash: string): void {
  const key = bookmarkKey(path, hash)
  write(readBookmarks().filter((item) => bookmarkKey(item.path, item.hash) !== key))
}

export function clearBookmarks(): void {
  write([])
}

/** 订阅收藏变化（含其它标签页），返回退订函数 */
export function onBookmarksChanged(handler: () => void): () => void {
  window.addEventListener(BOOKMARK_EVENT, handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener(BOOKMARK_EVENT, handler)
    window.removeEventListener('storage', handler)
  }
}
