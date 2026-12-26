// @ts-check
/**
 * 页面上下文注入（T4）：构建期给每个页面补三样东西，客户端只负责渲染。
 *
 *  1. `pageClass` 追加栏目类（sec-learn / sec-research / sec-build / sec-knowledge / sec-home），
 *     tokens.css 里的栏目色靠它生效。默认主题的 Layout 根节点绑 `frontmatter.pageClass`，
 *     所以在构建期改 pageClass 比在客户端给组件传 class 稳（不受属性透传与作用域样式影响）。
 *  2. `backlinks`：把 511 KB 的 backlinks.json 切成「每页一小份」注入 pageData，
 *     客户端组件直接读 `useData().page.value.backlinks`，不必把整张索引送进浏览器。
 *  3. `docMeta`：type / domain 的中文标签，给正文上方的眉标用。
 *
 * 数据来源都在 `.vitepress/data/`（backlinks.json 由 scripts/kb-backlinks.mjs 派生，
 * 路由与标题的对应关系这里从 markdown 现场读一遍并缓存）。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { listMarkdownFiles, normalizeRoute, parseFrontmatter, toRoute } from './data/metadata.mjs'

const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'data')
const DOCS_ROOT = path.resolve(DATA_DIR, '..', '..')

/** 栏目定义：前缀（长的在前，先匹配先命中）。 */
const SECTIONS = [
  { prefix: '/knowledge/maps/', cls: 'sec-knowledge', en: 'KNOWLEDGE · MAP', zh: '知识网络', sub: '知识地图', href: '/knowledge/' },
  { prefix: '/knowledge/topics/', cls: 'sec-knowledge', en: 'KNOWLEDGE · TOPIC', zh: '知识网络', sub: '跨课程专题', href: '/knowledge/' },
  { prefix: '/knowledge/', cls: 'sec-knowledge', en: 'KNOWLEDGE', zh: '知识网络', sub: '知识入口', href: '/knowledge/' },
  { prefix: '/concepts/', cls: 'sec-knowledge', en: 'KNOWLEDGE · CONCEPT', zh: '知识网络', sub: '概念卡', href: '/knowledge/' },
  { prefix: '/research/ai-core/', cls: 'sec-research', en: 'RESEARCH', zh: '研究', sub: 'AI 核心', href: '/research/' },
  { prefix: '/research/architecture/', cls: 'sec-research', en: 'RESEARCH', zh: '研究', sub: '体系结构', href: '/research/' },
  { prefix: '/research/tinyml/', cls: 'sec-research', en: 'RESEARCH', zh: '研究', sub: 'TinyML', href: '/research/' },
  { prefix: '/research/', cls: 'sec-research', en: 'RESEARCH', zh: '研究', sub: '研究总览', href: '/research/' },
  { prefix: '/projects/', cls: 'sec-build', en: 'BUILD', zh: '项目', sub: '开源项目导读', href: '/projects/' },
  { prefix: '/learn/linear-algebra/', cls: 'sec-learn', en: 'LEARN', zh: '学习', sub: '线性代数', href: '/learn/' },
  { prefix: '/learn/mathematical-analysis/', cls: 'sec-learn', en: 'LEARN', zh: '学习', sub: '数学分析', href: '/learn/' },
  { prefix: '/learn/english/', cls: 'sec-learn', en: 'LEARN', zh: '学习', sub: '英语资料', href: '/learn/' },
  { prefix: '/learn/', cls: 'sec-learn', en: 'LEARN', zh: '学习', sub: '学习总览', href: '/learn/' },
  { prefix: '/c/notes/', cls: 'sec-learn', en: 'LEARN', zh: '计算导论', sub: 'C 语言复习笔记', href: '/c/' },
  { prefix: '/c/pta/', cls: 'sec-learn', en: 'LEARN', zh: '计算导论', sub: 'PTA 题解', href: '/c/' },
  { prefix: '/c/', cls: 'sec-learn', en: 'LEARN', zh: '计算导论', sub: 'C 语言', href: '/learn/' },
  { prefix: '/stm32/', cls: 'sec-learn', en: 'LEARN · EMBEDDED', zh: '嵌入式', sub: 'STM32', href: '/learn/' },
  { prefix: '/rc-embedded/', cls: 'sec-learn', en: 'LEARN · ROBOTICS', zh: '机器人队', sub: '嵌入式培训', href: '/learn/' }
]

/** @param {string} route */
export function sectionFor(route) {
  return SECTIONS.find((s) => route.startsWith(s.prefix))
}

/** 内容类型的中文名（taxonomy.mjs 的英文枚举 → 页面眉标） */
const TYPE_LABELS = {
  note: '笔记',
  quiz: '题解',
  cheatsheet: '速查',
  guide: '指南',
  index: '索引',
  'paper-note': '论文精读',
  'research-note': '研究笔记',
  'lab-log': '实验记录',
  project: '项目档案',
  journal: '日志',
  doc: '文档',
  concept: '概念',
  topic: '专题',
  moc: '知识地图'
}

const DOMAIN_LABELS = {
  learn: '学习',
  research: '研究',
  build: '构建',
  journal: '日志',
  meta: '站点'
}

/** @param {unknown} value */
export function typeLabel(value) {
  return typeof value === 'string' ? (TYPE_LABELS[value] ?? value) : ''
}

/** @param {unknown} value */
export function domainLabel(value) {
  return typeof value === 'string' ? (DOMAIN_LABELS[value] ?? value) : ''
}

/**
 * @typedef {{ route: string, title: string, updated: string }} Update
 * @type {{ titles: Map<string, string>, recent: Update[] } | null}
 */
let catalogCache = null

/**
 * 路由 → 标题。backlinks.json 只记路由，不记标题，所以这里扫一遍 markdown：
 * 优先 frontmatter.title，其次正文第一个一级标题，最后退回文件名。
 * 顺手取正文的 updated，避免同步文件或重新构建时把所有页面误报为更新。
 */
function catalog() {
  if (catalogCache) return catalogCache
  const titles = new Map()
  /** @type {Update[]} */
  const recent = []
  for (const relFile of listMarkdownFiles(DOCS_ROOT)) {
    const source = fs.readFileSync(path.join(DOCS_ROOT, '..', relFile), 'utf8')
    const { data, body } = parseFrontmatter(source)
    const heading = /^#\s+(.+)$/m.exec(body)?.[1]?.trim()
    const title =
      (typeof data.title === 'string' && data.title) ||
      heading ||
      path.basename(relFile).replace(/\.md$/, '')
    const route = normalizeRoute(toRoute(relFile))
    titles.set(route, title)
    if (sectionFor(route) && !route.endsWith('/') && !route.includes('/_') && data.type !== 'index' &&
        typeof data.updated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.updated)) {
      recent.push({ route, title, updated: data.updated })
    }
  }
  recent.sort((a, b) => b.updated.localeCompare(a.updated))
  catalogCache = { titles, recent: recent.slice(0, 3) }
  return catalogCache
}

/** @type {{ index: Record<string, { related?: string[]; content?: { source: string; count: number }[] }> } | null} */
let backlinkIndex = null

function backlinks() {
  if (backlinkIndex) return backlinkIndex
  const file = path.join(DATA_DIR, 'backlinks.json')
  backlinkIndex = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { index: {} }
  return backlinkIndex
}

/** 单页最多列几条，避免长列表淹没正文 */
const MAX_BACKLINKS = 10
const MAX_RELATED = 8

/**
 * @typedef {object} PageData
 * @property {string} relativePath
 * @property {Record<string, any>} frontmatter
 * @property {Record<string, number | string>} [stats]
 * @property {Update[]} [recent]
 * @property {any} [docMeta]
 * @property {{ total: number, content: { route: string, title: string, count: number }[], related: { route: string, title: string }[] }} [backlinks]
 */

/**
 * @param {PageData} pageData
 * @param {Record<string, number | string>} [stats] 站点计数（config.mts 的 STAT_TOKENS）。
 *   首页是 Vue 组件、正文不经 Markdown，__KBSTAT: 占位符没有替换入口，
 *   所以首页直接把整份计数随 pageData 下发，组件自己取。
 */
export function injectPageContext(pageData, stats) {
  const route = normalizeRoute(toRoute(pageData.relativePath))
  const frontmatter = (pageData.frontmatter ??= {})

  // 1) 栏目类：首页单独一档
  const section = sectionFor(route)
  const sectionClass = route === '/' ? 'sec-home' : section?.cls
  if (sectionClass) {
    const existing = typeof frontmatter.pageClass === 'string' ? frontmatter.pageClass : ''
    const classes = existing.split(/\s+/).filter(Boolean)
    if (!classes.includes(sectionClass)) classes.push(sectionClass)
    frontmatter.pageClass = classes.join(' ')
  }

  // 首页是 Vue 组件、正文不经 Markdown，__KBSTAT: 占位符没有替换入口：
  // 直接把整份计数随 pageData 下发，组件自己按 key 取，其它页面不背这份数据。
  if (route === '/') {
    if (stats) pageData.stats = stats
    pageData.recent = catalog().recent
  }

  // 2) 眉标数据：只在有值的页面给，前端据此决定是否渲染
  const docMeta = {
    section: section ? {
      en: section.en, zh: section.zh, sub: section.sub,
      href: section.href === route ? undefined : section.href,
      subHref: section.prefix !== route && section.prefix !== section.href && catalog().titles.has(section.prefix)
        ? section.prefix : undefined
    } : null,
    type: typeLabel(frontmatter.type),
    domain: domainLabel(frontmatter.domain),
    status: typeof frontmatter.status === 'string' ? frontmatter.status : ''
  }
  if (docMeta.section || docMeta.type || docMeta.domain) pageData.docMeta = docMeta

  // 3) 反向链接：只送这一页相关的一小份
  const entry = backlinks().index[route]
  if (!entry) return
  const titleOf = (r) => catalog().titles.get(normalizeRoute(r)) ?? r
  const incoming = (entry.content ?? []).slice(0, MAX_BACKLINKS)
  const related = (entry.related ?? []).slice(0, MAX_RELATED)
  if (incoming.length === 0 && related.length === 0) return
  pageData.backlinks = {
    total: (entry.content ?? []).length,
    content: incoming.map((e) => ({ route: e.source, title: titleOf(e.source), count: e.count })),
    related: related.map((r) => ({ route: r, title: titleOf(r) }))
  }
}
