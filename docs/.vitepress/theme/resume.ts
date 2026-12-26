/**
 * 「接着上次读」的数据层。全部存在浏览器本地，不上传任何东西。
 *
 * 记录最近 3 个正文页：路径、标题、栏目、滚动进度、访问时间。
 * 首页的 ResumeCard 读它渲染卡片；点击卡片写入 sessionStorage 目标，
 * index.ts 在路由落地后把页面滚回上次位置。
 *
 * 不记录首页、书签、栏目索引和静态资源。
 */
import { documentPath, documentRoute } from './page-path'

export type ResumeEntry = {
  path: string
  title: string
  label: string
  /** 0-1，滚到自己能滚的哪一截 */
  percent: number
  scrollY: number
  /** 上次停在正文的哪一节（旧记录里没有这个字段） */
  section?: { index: number; title: string; id?: string; offset?: number }
  updatedAt: number
}

const STORE = 'rysta:resume:v1'
const TARGET = 'rysta:resume-target'
const LIMIT = 3

const LABELS: Record<string, string> = {
  c: 'C 笔记',
  stm32: 'STM32 教程',
  'rc-embedded': '机器人队培训',
  learn: 'Learn',
  projects: 'Build',
  research: 'Research',
  knowledge: '知识网络',
  pta: 'PTA 题解'
}

export function resumeLabel(path: string): string {
  if (path.startsWith('/c/pta/')) return LABELS.pta
  const segment = path.split('/').filter(Boolean)[0] ?? ''
  const label = LABELS[segment] ?? segment
  return label || '知识库'
}

export function isResumeCandidate(path: string): boolean {
  const page = documentRoute(path)
  return page !== null && !page.endsWith('/') &&
    page !== '/404' && page !== '/c/notes/extras' && page !== '/stm32/cheatsheets/README'
}

function isEntry(value: unknown): value is ResumeEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Partial<ResumeEntry>
  return (
    typeof entry.path === 'string' &&
    typeof entry.title === 'string' &&
    typeof entry.label === 'string' &&
    typeof entry.percent === 'number' &&
    typeof entry.scrollY === 'number' &&
    (entry.section === undefined || typeof entry.section === 'object') &&
    typeof entry.updatedAt === 'number'
  )
}

export function readResume(): ResumeEntry[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const unique = new Map<string, ResumeEntry>()
    let migrated = false
    for (const entry of parsed.filter(isEntry).sort((a, b) => b.updatedAt - a.updatedAt)) {
      const path = documentPath(entry.path)
      if (!isResumeCandidate(path) || unique.has(path)) {
        migrated = true
        continue
      }
      if (entry.path !== path) migrated = true
      unique.set(path, { ...entry, path })
    }
    const list = [...unique.values()].slice(0, LIMIT)
    if (migrated) write(list)
    return list
  } catch {
    return []
  }
}

function write(list: ResumeEntry[]): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(list.slice(0, LIMIT)))
  } catch {
    /* 隐私模式下 localStorage 可能直接抛错：静默降级成「没有记录」 */
  }
}

/** 进入某页时登记一次：标题与栏目取最新，滚动进度沿用上次值 */
export function rememberPage(path: string, title: string, label: string): ResumeEntry {
  path = documentPath(path)
  const list = readResume()
  const existing = list.find((entry) => entry.path === path)
  const next: ResumeEntry = {
    path,
    title: title || existing?.title || label,
    label,
    percent: existing?.percent ?? 0,
    scrollY: existing?.scrollY ?? 0,
    ...(existing?.section ? { section: existing.section } : {}),
    updatedAt: Date.now()
  }
  write([next, ...list.filter((entry) => entry.path !== path)])
  return next
}

/** 滚动时更新进度；找不到记录就跳过（例如用户直接刷新到一个未登记的页） */
export function saveScroll(
  path: string,
  percent: number,
  scrollY: number,
  section?: ResumeEntry['section']
): void {
  const list = readResume()
  const page = documentPath(path)
  const target = list.find((entry) => entry.path === page)
  if (!target) return
  target.percent = Math.min(1, Math.max(0, percent))
  target.scrollY = Math.max(0, Math.round(scrollY))
  target.section = section
  target.updatedAt = Date.now()
  write(list)
}

export function setResumeTarget(path: string): void {
  try {
    sessionStorage.setItem(TARGET, documentPath(path))
  } catch {
    /* 同上，降级成不恢复位置 */
  }
}

export function takeResumeTarget(): string | null {
  try {
    const path = sessionStorage.getItem(TARGET)
    if (path) sessionStorage.removeItem(TARGET)
    return path ? documentPath(path) : null
  } catch {
    return null
  }
}
