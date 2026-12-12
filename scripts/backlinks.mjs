// @ts-check
/**
 * T3.2-B2-3 反链核心：把 Markdown 正文链接与 frontmatter `related` 变成
 * 「目标页面 ← 来源页面」的可确定性数据（`docs/.vitepress/data/backlinks.json`）。
 *
 * 设计要点：
 *   - 正文链接用 VitePress 的 `createMarkdownRenderer` 做**语义**解析（代码块/行内代码
 *     天然不会被识别成链接），不做全文件正则；
 *   - 路由复用 `metadata.mjs` 的 `toRoute` / `normalizeRoute`（ADR-15：目录页尾斜杠）；
 *   - 正文链接与 related 分开记录，绝不合并；
 *   - 输出按码点排序，无时间戳/随机 ID/机器路径，同一输入两次生成字节级一致。
 *
 * 本模块只负责「计算与序列化」，不写文件；写入/检查分别在 gen/check 脚本中完成。
 */

import fs from 'node:fs'
import path from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import {
  REPO_ROOT,
  listMarkdownFiles,
  parseFrontmatter,
  toRoute
} from '../docs/.vitepress/data/metadata.mjs'

export const SCHEMA_VERSION = 1

/** 参与反链图的知识页面根（repo 相对 POSIX 前缀）。 */
export const PAGE_ROOTS = ['docs/c/', 'docs/concepts/', 'docs/knowledge/', 'docs/learn/', 'docs/projects/', 'docs/rc-embedded/', 'docs/research/', 'docs/stm32/']

/** 以下划线开头的文件是写作模板/草稿，不对外展示，也不参与页面图与反链。 */
const PRIVATE_FILE = /(^|\/)_[^/]*\.md$/

/** 正文里出现这些扩展名视为静态资源，不是页面。 */
const ASSET_EXT = /\.(?:png|jpe?g|gif|webp|svg|ico|pdf|zip|html?|css|js|mjs|json|txt|csv|xlsx?|docx?|pptx?)$/i

/** 外部链接：带协议（http:、mailto: 等）或协议相对 `//`。 */
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i

/**
 * @typedef {{ file: string, route: string }} Page
 * @typedef {{ kind: 'link', href: string, text: string }} RawLink
 * @typedef {{ kind: 'hit', route: string, anchor?: string } | { kind: 'skip', reason: 'external' | 'anchor' | 'asset' } | { kind: 'unresolved', target: string, reason: 'bad-percent' | 'missing-target' | 'out-of-scope' }} Resolved
 * @typedef {{ source: string, count: number, anchors: string[], texts: string[] }} ContentEdge
 * @typedef {{ source: string, type: 'content' | 'related', target: string }} Edge
 */

/**
 * 列出参与反链的页面（按仓库相对路径排序）。
 *
 * @param {string} [root]
 * @returns {Page[]}
 */
export function loadPages(root = REPO_ROOT) {
  const docs = path.join(root, 'docs')
  return listMarkdownFiles(docs)
    .filter((file) => !PRIVATE_FILE.test(file))
    .filter((file) => PAGE_ROOTS.some((prefix) => file.startsWith(prefix)))
    .map((file) => ({ file, route: toRoute(file) }))
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0))
}

/**
 * 用 VitePress 的 Markdown 渲染器解析正文，抽取链接（含行内/块级 `<a href>`）。
 * 代码块与行内代码不会产生 `link_open`，因此天然被排除；图片不计入反链。
 *
 * @param {(src: string) => import('markdown-it').Token[]} parse
 * @param {string} body
 * @returns {RawLink[]}
 */
export function extractLinks(parse, body) {
  /** @type {RawLink[]} */
  const links = []
  const push = (href, text = '') => {
    const trimmed = String(href ?? '').trim()
    if (trimmed) links.push({ kind: 'link', href: trimmed, text: String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 80) })
  }

  for (const token of parse(body)) {
    if (token.type === 'inline' && token.children) {
      /** @type {string[]} */
      let buffer = []
      let inLink = false
      /** @type {string} */
      let href = ''
      for (const child of token.children) {
        if (child.type === 'link_open') {
          inLink = true
          buffer = []
          href = child.attrGet('href') ?? ''
          continue
        }
        if (child.type === 'link_close') {
          push(href, buffer.join(''))
          inLink = false
          continue
        }
        if (inLink) {
          if (child.type === 'text' || child.type === 'code_inline' || child.type === 'softbreak') buffer.push(child.content ?? '')
          continue
        }
        if (child.type === 'html_inline') extractHtmlAnchors(child.content, push)
      }
    } else if (token.type === 'html_block') {
      extractHtmlAnchors(token.content, push)
    }
  }
  return links
}

/**
 * @param {string} html
 * @param {(href: string, text?: string) => void} push
 */
function extractHtmlAnchors(html, push) {
  for (const match of String(html).matchAll(/<a\b[^>]*?\bhref\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
    push(match[2] ?? match[3] ?? '')
  }
}

/**
 * 把一条链接解析成站点路由；无法解析/站外/资源/纯锚点会给出明确结论。
 *
 * @param {string} sourceFile 仓库相对 POSIX 路径（`docs/...md`）
 * @param {string} href
 * @param {Set<string>} routes
 * @returns {Resolved}
 */
export function resolveLink(sourceFile, href, routes) {
  const raw = String(href ?? '').trim()
  if (!raw) return { kind: 'skip', reason: 'anchor' }
  if (EXTERNAL.test(raw)) return { kind: 'skip', reason: 'external' }
  if (raw.startsWith('#')) return { kind: 'skip', reason: 'anchor' }

  const hashIndex = raw.indexOf('#')
  const anchor = hashIndex === -1 ? '' : raw.slice(hashIndex + 1)
  const withoutHash = hashIndex === -1 ? raw : raw.slice(0, hashIndex)
  const pathPart = withoutHash.split('?')[0]
  if (!pathPart) return { kind: 'skip', reason: 'anchor' }

  /** @type {string} */
  let decoded
  try {
    decoded = decodeURIComponent(pathPart)
  } catch {
    return { kind: 'unresolved', target: pathPart, reason: 'bad-percent' }
  }
  if (ASSET_EXT.test(decoded)) return { kind: 'skip', reason: 'asset' }

  const docsRel = sourceFile.replace(/^docs\//, '')
  const baseDir = path.posix.dirname(docsRel)
  /** @type {string} */
  let abs
  if (decoded.startsWith('/')) {
    abs = decoded
  } else {
    abs = '/' + path.posix.normalize(path.posix.join(baseDir, decoded))
  }
  abs = abs.replace(/\.md$/i, '')
  if (abs === '/index') abs = '/'
  else if (abs.endsWith('/index')) abs = abs.slice(0, -'/index'.length) + '/'
  else if (abs.length > 1) abs = abs.replace(/\/+$/, '')

  const candidates = abs.endsWith('/') ? [abs] : [abs, abs + '/']
  for (const candidate of candidates) {
    if (routes.has(candidate)) return { kind: 'hit', route: candidate, anchor: anchor || undefined }
  }
  if (abs.endsWith('/') && routes.has(abs.replace(/\/$/, ''))) return { kind: 'hit', route: abs.replace(/\/$/, ''), anchor: anchor || undefined }
  return { kind: 'unresolved', target: abs || raw, reason: 'missing-target' }
}

/**
 * 计算全站反链（正文 + related 分开）。
 *
 * @param {{ root?: string, pages?: Page[] }} [options]
 * @returns {Promise<{
 *   schemaVersion: number,
 *   scope: { roots: string[], excluded: string[] },
 *   stats: { pages: number, contentEdges: number, relatedEdges: number, targets: number, unresolved: number },
 *   index: Record<string, { related: string[], content: ContentEdge[] }>,
 *   unresolved: { source: string, target: string, reason: string }[]
 * }>}
 */
export async function computeBacklinks(options = {}) {
  const root = options.root ?? REPO_ROOT
  const pages = options.pages ?? loadPages(root)
  const routes = new Set(pages.map((page) => page.route))
  const md = await createMarkdownRenderer(path.join(root, 'docs'), {})

  /** @type {Map<string, { related: Set<string>, content: Map<string, { count: number, anchors: Set<string>, texts: Set<string> }> }>} */
  const index = new Map()
  /** @type {{ source: string, target: string, reason: string }[]} */
  const unresolved = []

  /** @param {string} route */
  const slot = (route) => {
    let entry = index.get(route)
    if (!entry) {
      entry = { related: new Set(), content: new Map() }
      index.set(route, entry)
    }
    return entry
  }

  for (const page of pages) {
    const text = fs.readFileSync(path.join(root, page.file), 'utf8')
    const parsed = parseFrontmatter(text)
    const body = parsed.body

    for (const link of extractLinks((src) => md.parse(src, {}), body)) {
      const resolved = resolveLink(page.file, link.href, routes)
      if (resolved.kind === 'skip') continue
      if (resolved.kind === 'unresolved') {
        unresolved.push({ source: page.route, target: resolved.target, reason: resolved.reason })
        continue
      }
      if (resolved.route === page.route) continue
      const entry = slot(resolved.route)
      const edge = entry.content.get(page.route) ?? { count: 0, anchors: new Set(), texts: new Set() }
      edge.count += 1
      if (resolved.anchor) edge.anchors.add(resolved.anchor)
      if (link.text) edge.texts.add(link.text)
      entry.content.set(page.route, edge)
    }

    const related = parsed.data.related
    if (Array.isArray(related)) {
      for (const value of related) {
        if (typeof value !== 'string' || !value.trim()) continue
        const resolved = resolveLink(page.file, value, routes)
        if (resolved.kind === 'skip') continue
        if (resolved.kind === 'unresolved') {
          unresolved.push({ source: page.route, target: resolved.target, reason: resolved.reason === 'missing-target' ? 'related-missing' : resolved.reason })
          continue
        }
        if (resolved.route === page.route) continue
        slot(resolved.route).related.add(page.route)
      }
    }
  }

  /** @type {Record<string, { related: string[], content: ContentEdge[] }>} */
  const sortedIndex = {}
  let contentEdges = 0
  let relatedEdges = 0
  for (const route of [...index.keys()].sort()) {
    const entry = index.get(route)
    if (!entry) continue
    const content = [...entry.content.entries()]
      .map(([source, edge]) => ({
        source,
        count: edge.count,
        anchors: [...edge.anchors].sort(),
        texts: [...edge.texts].sort()
      }))
      .sort((a, b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : 0))
    const related = [...entry.related].sort()
    contentEdges += content.length
    relatedEdges += related.length
    sortedIndex[route] = { related, content }
  }

  const dedup = new Map()
  for (const item of unresolved) {
    const key = `${item.source}\u0000${item.target}\u0000${item.reason}`
    if (!dedup.has(key)) dedup.set(key, item)
  }
  const sortedUnresolved = [...dedup.values()].sort(
    (a, b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : a.reason < b.reason ? -1 : a.reason > b.reason ? 1 : a.target < b.target ? -1 : a.target > b.target ? 1 : 0)
  )

  return {
    schemaVersion: SCHEMA_VERSION,
    scope: { roots: [...PAGE_ROOTS], excluded: ['docs/DESIGN/**', 'docs/index.md', 'docs/DESIGN.md', 'docs/REDESIGN_AUDIT.md', 'docs/.vitepress/**', 'docs/public/**'] },
    stats: { pages: pages.length, contentEdges, relatedEdges, targets: Object.keys(sortedIndex).length, unresolved: sortedUnresolved.length },
    index: sortedIndex,
    unresolved: sortedUnresolved
  }
}

/**
 * 稳定序列化：2 空格缩进、LF、末尾换行；对象键顺序由 computeBacklinks 固定。
 *
 * @param {Awaited<ReturnType<typeof computeBacklinks>>} data
 * @returns {string}
 */
export function serializeBacklinks(data) {
  return JSON.stringify(data, null, 2) + '\n'
}

/**
 * 校验 backlinks.json 的结构与统计一致性；返回错误列表（空数组 = 通过）。
 *
 * @param {unknown} data
 * @returns {string[]}
 */
export function validateBacklinks(data) {
  /** @type {string[]} */
  const errors = []
  if (!data || typeof data !== 'object') return ['顶层不是对象']
  const obj = /** @type {any} */ (data)
  if (obj.schemaVersion !== SCHEMA_VERSION) errors.push(`schemaVersion 应为 ${SCHEMA_VERSION}`)
  if (!obj.scope || !Array.isArray(obj.scope.roots)) errors.push('缺少 scope.roots')
  if (!obj.stats || typeof obj.stats !== 'object') errors.push('缺少 stats')
  if (!obj.index || typeof obj.index !== 'object') errors.push('缺少 index')
  if (!Array.isArray(obj.unresolved)) errors.push('缺少 unresolved 数组')
  if (errors.length) return errors

  let contentEdges = 0
  let relatedEdges = 0
  for (const [route, entry] of Object.entries(obj.index)) {
    if (!route.startsWith('/')) errors.push(`目标路由未规范化：${route}`)
    if (!entry || !Array.isArray(entry.related) || !Array.isArray(entry.content)) {
      errors.push(`目标条目结构错误：${route}`)
      continue
    }
    if (entry.related.length !== new Set(entry.related).size) errors.push(`related 重复：${route}`)
    for (const source of entry.related) if (typeof source !== 'string' || !source.startsWith('/')) errors.push(`related 来源未规范化：${route} ← ${String(source)}`)
    for (const edge of entry.content) {
      if (!edge || typeof edge.source !== 'string' || !edge.source.startsWith('/')) errors.push(`content 来源未规范化：${route}`)
      if (!Number.isInteger(edge.count) || edge.count < 1) errors.push(`content.count 非法：${route}`)
      if (!Array.isArray(edge.anchors) || !Array.isArray(edge.texts)) errors.push(`content 详情结构错误：${route}`)
    }
    contentEdges += entry.content.length
    relatedEdges += entry.related.length
  }
  if (obj.stats.contentEdges !== contentEdges) errors.push(`stats.contentEdges 不一致：${obj.stats.contentEdges} ≠ ${contentEdges}`)
  if (obj.stats.relatedEdges !== relatedEdges) errors.push(`stats.relatedEdges 不一致：${obj.stats.relatedEdges} ≠ ${relatedEdges}`)
  if (obj.stats.targets !== Object.keys(obj.index).length) errors.push('stats.targets 不一致')
  if (obj.stats.unresolved !== obj.unresolved.length) errors.push('stats.unresolved 不一致')
  return errors
}

/** 检查 JSON 文本里是否混入机器路径（构建/提交时不应出现）。 */
export function findAbsolutePaths(text) {
  return String(text)
    .split('\n')
    .filter((line) => /[A-Za-z]:\\\\|[A-Za-z]:\\\\(?:Users|Documents)|\/Users\/|\/home\//.test(line))
}
