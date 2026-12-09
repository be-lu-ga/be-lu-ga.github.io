// @ts-check
/**
 * 统一元数据解析层（T3.1）。
 *
 * 三种来源 → 同一 `MetadataRecord`：
 *   1. 手写 Markdown：解析 frontmatter（无 yaml 依赖，支持明确子集）；
 *   2. PTA 生成页：按目录规则推断（不改生成物）；
 *   3. STM32：读 `stm32-manifest.json`（不要求 53 个 md 重复填写）。
 *
 * 解析失败一律进 `issues`，绝不静默跳过；`scripts/check-metadata.mjs` 负责把
 * `issues` 归入 12 项检查并决定退出码。Node 20 可运行。
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DOMAINS,
  CONTENT_TYPES,
  REQUIRED_FIELDS,
  isContentType,
  isDomain,
  isStatus,
  validateDescription,
  validateMetadataFields,
  validateRecordShape
} from './taxonomy.mjs'

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
export const DOCS_ROOT = path.join(REPO_ROOT, 'docs')
export const MANIFEST_REL = 'docs/.vitepress/data/stm32-manifest.json'

/**
 * T3.1 的显式例外页：不补元数据，但必须存在且保持同一数量。
 * 任何新增页面都必须被三类来源覆盖，否则检查器报错（防止静默跳过）。
 *
 * @type {import('./taxonomy.mjs').MetadataException[]}
 */
export const EXCEPTIONS = [
  { file: 'docs/stm32/cheatsheets/README.md', reason: '速查表索引 README；T3.2 再归类' },
  { file: 'docs/stm32/cheatsheets/HAL速查表.md', reason: '速查表正文；T3.1 范围外（未在 manifest）' },
  { file: 'docs/stm32/cheatsheets/寄存器速查表.md', reason: '速查表正文；T3.1 范围外（未在 manifest）' },
  { file: 'docs/stm32/cheatsheets/外设总线与引脚速查表.md', reason: '速查表正文；T3.1 范围外（未在 manifest）' },
  { file: 'docs/stm32/cheatsheets/错误码与排查速查表.md', reason: '速查表正文；T3.1 范围外（未在 manifest）' },
  { file: 'docs/stm32/guides/clion-cubemx.md', reason: '本站指南；T3.2 再归类' },
  { file: 'docs/index.md', reason: '首页（layout: home），不是知识内容页' },
  { file: 'docs/DESIGN.md', reason: 'T1 设计系统说明；T3.1 范围外' },
  { file: 'docs/REDESIGN_AUDIT.md', reason: 'T0 审计报告；T3.1 范围外' },
  { file: 'docs/DESIGN/T3-KNOWLEDGE-ARCHITECTURE.md', reason: 'T3 设计报告；T3.1 范围外' },
  { file: 'docs/DESIGN/T3-IMPLEMENTATION-BASELINE.md', reason: 'T3 基线报告；T3.1 范围外' }
]

/**
 * @typedef {import('./taxonomy.mjs').MetadataRecord} MetadataRecord
 * @typedef {{ check: number, file: string, message: string }} Issue
 */

/**
 * 解析 frontmatter（明确子集）：
 * - 首行为 `---`，结束行为 `---`；
 * - `key: value` 标量（单/双引号、行尾注释）；
 * - 行内数组 `[a, b]` 与块数组 `key:\n  - a`；
 * - 支持 CRLF、UTF-8 BOM、中文值与中文冒号；不支持嵌套、多行折叠、锚点/别名。
 *
 * @param {string} source
 * @returns {{ data: Record<string, unknown>, body: string, hasFrontmatter: boolean, errors: string[] }}
 */
export function parseFrontmatter(source) {
  /** @type {string[]} */
  const errors = []
  const text = String(source).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const lines = text.split('\n')
  if (lines.length === 0 || lines[0].trim() !== '---') {
    return { data: {}, body: text, hasFrontmatter: false, errors }
  }
  let end = -1
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      end = i
      break
    }
  }
  if (end === -1) {
    errors.push('frontmatter 未闭合：缺少结束的 `---`')
    return { data: {}, body: text, hasFrontmatter: true, errors }
  }

  /** @type {Record<string, unknown>} */
  const data = {}
  const block = lines.slice(1, end)
  for (let i = 0; i < block.length; i++) {
    const raw = block[i]
    if (!raw.trim() || /^\s*#/.test(raw)) continue
    if (/^\t/.test(raw)) {
      errors.push(`第 ${i + 2} 行：frontmatter 不允许 tab 缩进`)
      continue
    }
    const match = /^([A-Za-z0-9_-]+):(.*)$/.exec(raw)
    if (!match) {
      errors.push(`第 ${i + 2} 行：无法解析 \`${raw.trim().slice(0, 40)}\``)
      continue
    }
    const key = match[1]
    const rest = match[2].trim()
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      errors.push(`第 ${i + 2} 行：重复键 \`${key}\``)
      continue
    }
    if (rest === '') {
      /** @type {string[]} */
      const items = []
      let j = i + 1
      for (; j < block.length; j++) {
        const line = block[j]
        if (!line.trim()) continue
        const item = /^\s+-\s+(.*)$/.exec(line)
        if (!item) break
        items.push(unquote(item[1].trim()))
      }
      if (items.length) {
        data[key] = items
        i = j - 1
      } else {
        data[key] = ''
      }
      continue
    }
    if (rest.startsWith('[')) {
      const closed = rest.lastIndexOf(']')
      if (closed === -1) {
        errors.push(`第 ${i + 2} 行：数组缺少 \`]\`（\`${key}\`）`)
        data[key] = []
        continue
      }
      const inner = rest.slice(1, closed).trim()
      data[key] = inner ? splitInlineList(inner).map((item) => unquote(item.trim())) : []
      const tail = rest.slice(closed + 1).trim()
      if (tail && !tail.startsWith('#')) errors.push(`第 ${i + 2} 行：数组后有多余内容 \`${tail}\``)
      continue
    }
    const scalar = stripComment(rest)
    const quote = scalar[0]
    if (quote === '"' || quote === "'") {
      if (scalar.length < 2 || scalar[scalar.length - 1] !== quote) {
        errors.push(`第 ${i + 2} 行：引号未闭合（\`${key}\`）`)
        continue
      }
      data[key] = scalar.slice(1, -1)
    } else {
      data[key] = scalar
    }
  }
  return { data, body: lines.slice(end + 1).join('\n'), hasFrontmatter: true, errors }
}

/**
 * @param {string} value
 * @returns {string}
 */
function unquote(value) {
  const v = value.trim()
  if (v.length >= 2 && (v[0] === '"' || v[0] === "'") && v[v.length - 1] === v[0]) return v.slice(1, -1)
  return v
}

/**
 * 去行尾注释：仅在引号外、且 `#` 前是空白的第一个 `#` 生效。
 *
 * @param {string} value
 * @returns {string}
 */
function stripComment(value) {
  let quote = ''
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (quote) {
      if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '#' && i > 0 && /\s/.test(value[i - 1])) return value.slice(0, i).trim()
  }
  return value.trim()
}

/**
 * 按逗号拆分行内数组，逗号在引号内不拆。
 *
 * @param {string} inner
 * @returns {string[]}
 */
function splitInlineList(inner) {
  /** @type {string[]} */
  const items = []
  let current = ''
  let quote = ''
  for (const ch of inner) {
    if (quote) {
      current += ch
      if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
      continue
    }
    if (ch === ',') {
      items.push(current)
      current = ''
      continue
    }
    current += ch
  }
  items.push(current)
  return items
}

/**
 * `docs/.../x.md` → 站点路由（与 VitePress 文件路由一致）。
 *
 * ADR-15：目录路由统一使用尾斜杠——`docs/c/index.md` 对应公开地址 `/c/`，
 * 不是 `/c/index`；其它目录的 `index.md` 同理。普通文件页不带尾斜杠。
 *
 * @param {string} relFile 仓库相对 POSIX 路径
 * @returns {string}
 */
export function toRoute(relFile) {
  const rel = relFile.replace(/^docs\//, '').replace(/\.md$/, '')
  if (rel === 'index') return '/'
  if (rel.endsWith('/index')) return '/' + rel.slice(0, -'/index'.length) + '/'
  return '/' + rel
}

/**
 * 路由归一化（ADR-15）：把内部链接统一成站点实际地址。
 * - 去掉查询串与锚点（调用方如需锚点请自行保留）；
 * - `/x/index` → `/x/`，`/index` → `/`；
 * - 补齐开头斜杠；其余保持不变（是否带尾斜杠由页面类型决定）。
 *
 * @param {string} route
 * @returns {string}
 */
export function normalizeRoute(route) {
  if (typeof route !== 'string') return ''
  let path = route.trim()
  if (!path) return ''
  path = path.split('#')[0].split('?')[0]
  if (!path.startsWith('/')) path = '/' + path
  if (path === '/index') return '/'
  if (path.endsWith('/index')) path = path.slice(0, -'/index'.length) + '/'
  return path
}

/**
 * PTA 路径推断：题集目录下的 `index.md` → index，其余 → quiz。
 *
 * @param {string} relFile
 * @returns {{ type: import('./taxonomy.mjs').ContentType, domain: import('./taxonomy.mjs').Domain, set: string } | null}
 */
export function inferPta(relFile) {
  const parts = relFile.split('/')
  // docs / c / pta / <set> / ...
  if (parts.length < 5 || parts[0] !== 'docs' || parts[1] !== 'c' || parts[2] !== 'pta') return null
  const set = parts[3]
  const isIndex = parts.length === 5 && parts[4] === 'index.md'
  return { type: isIndex ? 'index' : 'quiz', domain: 'learn', set }
}

/**
 * 读取 STM32 manifest，并展开成 53 条入口。
 *
 * @param {string} [root]
 * @returns {{ entries: { file: string, id: string, title: string, type: string, domain: string, kind: 'chapter' | 'appendix' }[], errors: string[] }}
 */
export function loadManifestEntries(root = REPO_ROOT) {
  /** @type {string[]} */
  const errors = []
  const manifestPath = path.join(root, MANIFEST_REL)
  if (!fs.existsSync(manifestPath)) {
    return { entries: [], errors: [`manifest 不存在：${MANIFEST_REL}`] }
  }
  /** @type {any} */
  let json
  try {
    json = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  } catch (error) {
    return { entries: [], errors: [`manifest JSON 解析失败：${String(error)}`] }
  }
  /** @type {{ file: string, id: string, title: string, type: string, domain: string, kind: 'chapter' | 'appendix' }[]} */
  const entries = []
  const seen = new Set()
  for (const part of json.parts ?? []) {
    for (const chapter of part.chapters ?? []) {
      const rel = 'docs/stm32/' + String(chapter.file).replace(/\.md$/, '') + '.md'
      if (seen.has(rel)) errors.push(`manifest 重复条目：${rel}`)
      seen.add(rel)
      entries.push({
        file: rel,
        id: String(chapter.id ?? ''),
        title: String(chapter.title ?? ''),
        type: String(chapter.type ?? ''),
        domain: String(chapter.domain ?? ''),
        kind: 'chapter'
      })
    }
  }
  for (const appendix of json.appendices ?? []) {
    const rel = 'docs/stm32/' + String(appendix.file).replace(/\.md$/, '') + '.md'
    if (seen.has(rel)) errors.push(`manifest 重复条目：${rel}`)
    seen.add(rel)
    entries.push({
      file: rel,
      id: String(appendix.id ?? ''),
      title: String(appendix.title ?? ''),
      type: String(appendix.type ?? ''),
      domain: String(appendix.domain ?? ''),
      kind: 'appendix'
    })
  }
  return { entries, errors }
}

/**
 * 递归列出 docs 下所有 md（跳过 .vitepress、public）。
 *
 * @param {string} docsRoot
 * @returns {string[]} 仓库相对 POSIX 路径
 */
export function listMarkdownFiles(docsRoot = DOCS_ROOT) {
  /** @type {string[]} */
  const out = []
  const base = path.dirname(docsRoot)
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.vitepress' || entry.name === 'public') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.md')) out.push(path.relative(base, full).replace(/\\/g, '/'))
    }
  }
  walk(docsRoot)
  return out.sort()
}

/**
 * 解析全部页面，返回统一记录与按 14 项检查归类的问题（ADR-15 起为 14 项）。
 *
 * @param {{ root?: string }} [options]
 * @returns {{
 *   records: MetadataRecord[],
 *   issues: Issue[],
 *   stats: { mdFiles: number, classified: number, exceptions: number, bySource: Record<string, number>, manifestEntries: number, ptaQuiz: number, ptaIndex: number },
 *   manifestErrors: string[]
 * }}
 */
export function resolveRecords(options = {}) {
  const root = options.root ?? REPO_ROOT
  const docsRoot = path.join(root, 'docs')
  /** @type {Issue[]} */
  const issues = []
  /** @type {MetadataRecord[]} */
  const records = []
  /** @param {number} check @param {string} file @param {string} message */
  const add = (check, file, message) => issues.push({ check, file, message })

  const manifest = loadManifestEntries(root)
  for (const message of manifest.errors) add(8, MANIFEST_REL, message)
  /** @type {Map<string, { file: string, id: string, title: string, type: string, domain: string, kind: string }>} */
  const manifestByFile = new Map()
  for (const entry of manifest.entries) {
    manifestByFile.set(entry.file, entry)
    if (!isContentType(entry.type)) {
      add(2, entry.file, `manifest type 非法：\`${entry.type}\`（允许：${CONTENT_TYPES.join('/')}）`)
    }
    if (!isDomain(entry.domain)) {
      add(3, entry.file, `manifest domain 非法：\`${entry.domain}\`（允许：${DOMAINS.join('/')}）`)
    }
    const abs = path.join(root, entry.file)
    if (!fs.existsSync(abs)) add(8, entry.file, 'manifest 指向的文件不存在')
  }

  const files = listMarkdownFiles(docsRoot)
  const exceptionMap = new Map(EXCEPTIONS.map((item) => [item.file, item]))
  const seenFiles = new Set(files)
  for (const exception of EXCEPTIONS) {
    if (!seenFiles.has(exception.file)) add(12, exception.file, '例外清单中的文件已不存在（清单过期）')
  }

  /** @type {Map<string, number>} */
  const bySource = { frontmatter: 0, pta: 0, stm32: 0, exception: 0 }
  let ptaQuiz = 0
  let ptaIndex = 0

  for (const relFile of files) {
    const abs = path.join(root, relFile)
    const text = fs.readFileSync(abs, 'utf8')
    const parsed = parseFrontmatter(text)
    for (const error of parsed.errors) add(1, relFile, error)
    const data = parsed.data

    const metaErrors = validateMetadataFields(data)
    for (const error of metaErrors) {
      const check = /type/.test(error) ? 2 : /domain/.test(error) ? 3 : /status/.test(error) ? 4 : /description/.test(error) ? 6 : 12
      add(check, relFile, error)
    }

    const pta = inferPta(relFile)
    const manifestEntry = manifestByFile.get(relFile)
    const isException = exceptionMap.has(relFile)
    const route = toRoute(relFile)

    /** @type {MetadataRecord} */
    let record
    if (pta && !manifestEntry) {
      record = {
        route,
        file: relFile,
        source: 'pta',
        type: pta.type,
        domain: pta.domain,
        title: typeof data.title === 'string' ? data.title : undefined
      }
      if (pta.type === 'quiz') ptaQuiz++
      else ptaIndex++
      if (data.type && data.type !== record.type) add(9, relFile, `frontmatter type=${String(data.type)} 与 PTA 推断 ${record.type} 不一致`)
      if (data.domain && data.domain !== record.domain) add(9, relFile, `frontmatter domain 与 PTA 推断不一致`)
    } else if (manifestEntry) {
      // ADR-13：manifest.status 是来源专有字段（当前 53 条 planned），表示导入/规划状态，
      // 不属于知识成熟度；此处刻意不读取、不映射、不复制到 Record.status。
      // 导入状态完整性由 check-metadata.mjs 第 13 项独立直读原始 JSON 校验。
      record = {
        route,
        file: relFile,
        source: 'stm32',
        type: /** @type {any} */ (manifestEntry.type),
        domain: /** @type {any} */ (manifestEntry.domain),
        title: typeof data.title === 'string' ? data.title : manifestEntry.title,
        description: typeof data.description === 'string' ? data.description : undefined
      }
      if (data.type && data.type !== record.type) add(9, relFile, `frontmatter type 与 manifest 不一致`)
      if (data.domain && data.domain !== record.domain) add(9, relFile, `frontmatter domain 与 manifest 不一致`)
      if (record.route !== '/stm32/' + relFile.replace('docs/stm32/', '').replace(/\.md$/, '')) {
        add(9, relFile, 'manifest 路由与文件路径不一致')
      }
    } else if (isException) {
      record = { route, file: relFile, source: 'exception', type: /** @type {any} */ (undefined), domain: /** @type {any} */ (undefined) }
      if ('type' in data || 'domain' in data) {
        add(12, relFile, '例外页不应声明 type/domain（清单与实现冲突）')
      }
    } else if (parsed.hasFrontmatter && isContentType(data.type) && isDomain(data.domain)) {
      record = {
        route,
        file: relFile,
        source: 'frontmatter',
        type: data.type,
        domain: data.domain,
        status: isStatus(data.status) ? data.status : undefined,
        title: typeof data.title === 'string' ? data.title : undefined,
        description: typeof data.description === 'string' ? data.description : undefined,
        raw: data
      }
      if ('description' in data) {
        const desc = validateDescription(data.description)
        if (!desc.ok && desc.error) add(6, relFile, desc.error)
      }
    } else {
      add(12, relFile, '未归类页面：没有 frontmatter type/domain，也不在 PTA / manifest / 例外清单中')
      continue
    }

    if (record.source !== 'exception') {
      for (const field of REQUIRED_FIELDS) {
        if (!record[field]) add(5, relFile, `缺少必填字段 \`${field}\``)
      }
      const shapeErrors = validateRecordShape(record)
      for (const error of shapeErrors) add(10, relFile, error)
    }

    bySource[record.source]++
    records.push(record)
  }

  /** @type {Map<string, MetadataRecord[]>} */
  const byRoute = new Map()
  /** @type {Map<string, MetadataRecord[]>} */
  const byFile = new Map()
  for (const record of records) {
    byRoute.set(record.route, [...(byRoute.get(record.route) ?? []), record])
    byFile.set(record.file, [...(byFile.get(record.file) ?? []), record])
  }
  for (const [route, list] of byRoute) {
    if (list.length > 1) add(11, route, `重复路由：${list.map((r) => r.file).join('、')}`)
  }
  for (const [file, list] of byFile) {
    if (list.length > 1) add(11, file, '同一文件产生多条记录')
  }

  const classified = records.filter((r) => r.source !== 'exception').length
  return {
    records,
    issues,
    stats: {
      mdFiles: files.length,
      classified,
      exceptions: records.length - classified,
      bySource,
      manifestEntries: manifest.entries.length,
      ptaQuiz,
      ptaIndex
    },
    manifestErrors: manifest.errors
  }
}

/**
 * 把路由集合与基线对比（URL 回归）。
 *
 * @param {string[]} current
 * @param {string[]} baseline
 * @returns {{ added: string[], removed: string[] }}
 */
export function diffRoutes(current, baseline) {
  const now = new Set(current)
  const before = new Set(baseline)
  return {
    added: [...now].filter((route) => !before.has(route)).sort(),
    removed: [...before].filter((route) => !now.has(route)).sort()
  }
}
