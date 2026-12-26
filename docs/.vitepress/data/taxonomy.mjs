// @ts-check
/**
 * Rysta 知识元数据的唯一权威定义（T3.1）。
 *
 * 单一来源：`config.mts`（构建期）与 `scripts/*.mjs`（CI/本地检查）都从这里 import。
 * 不建 `.ts` / `.mjs` 双版本；不依赖 yaml、tsx、ts-node；Node 20 可直接运行。
 *
 * 决策依据：`docs/DESIGN/T3-ARCHITECTURE-DECISIONS.md`（ADR-02/03/04/11）。
 */

/** @typedef {'learn' | 'research' | 'build' | 'journal' | 'meta'} Domain */
/** @typedef {'note' | 'quiz' | 'cheatsheet' | 'guide' | 'index' | 'paper-note' | 'research-note' | 'lab-log' | 'project' | 'journal' | 'doc' | 'concept' | 'topic' | 'moc'} ContentType */
/** @typedef {'seedling' | 'growing' | 'evergreen'} Status */
/** @typedef {'private'} Visibility */
/** @typedef {'frontmatter' | 'pta' | 'stm32' | 'exception'} MetadataSource */

/** 元数据 schema 版本：字段语义变化时递增，检查器会打印。 */
export const SCHEMA_VERSION = 'T3.2'

/** @type {readonly Domain[]} */
export const DOMAINS = Object.freeze(['learn', 'research', 'build', 'journal', 'meta'])

/** @type {readonly ContentType[]} */
export const CONTENT_TYPES = Object.freeze([
  'note',
  'quiz',
  'cheatsheet',
  'guide',
  'index',
  'paper-note',
  'research-note',
  'lab-log',
  'project',
  'journal',
  'doc',
  // ADR-15（任务书称 ADR-13）：知识架构页类型；只加语义，不改变既有类型的含义。
  'concept',
  'topic',
  'moc'
])

/**
 * 知识架构页类型（ADR-15）：有固定目录与路由前缀，不可散落在课程目录里。
 * 目录决策：Concept → `docs/concepts/`；Topic → `docs/knowledge/topics/`；MOC → `docs/knowledge/maps/`。
 */
export const KNOWLEDGE_PAGE_TYPES = Object.freeze(['concept', 'topic', 'moc'])

/** @type {Readonly<Record<'concept' | 'topic' | 'moc', string>>} */
export const KNOWLEDGE_ROUTE_PREFIX = Object.freeze({
  concept: '/concepts/',
  topic: '/knowledge/topics/',
  moc: '/knowledge/maps/'
})

/** 知识架构页的目录约定（仓库相对路径，含 `docs/` 前缀）。 */
export const KNOWLEDGE_DIRS = Object.freeze({
  concept: 'docs/concepts/',
  topic: 'docs/knowledge/topics/',
  moc: 'docs/knowledge/maps/'
})

/** @type {readonly Status[]} */
export const STATUSES = Object.freeze(['seedling', 'growing', 'evergreen'])

/** @type {readonly Visibility[]} */
export const VISIBILITIES = Object.freeze(['private'])

/** 内容页面前提字段（例外页豁免）。 */
export const REQUIRED_FIELDS = Object.freeze(['type', 'domain'])

/** 知识元数据字段：检查器认识的键，其余视为未知。 */
export const KNOWLEDGE_FIELDS = Object.freeze([
  'type',
  'domain',
  'description',
  'tags',
  'created',
  'updated',
  'status',
  'visibility',
  'aliases',
  'related',
  'references',
  'source',
  // ADR-16：论文页的书目字段。只对 `paper-note` 有意义，其他类型留空即可。
  'authors',
  'venue',
  'year'
])

/** VitePress / 现有主题保留键：不属于知识元数据，不改语义。 */
export const RESERVED_FIELDS = Object.freeze([
  'title',
  'pageClass',
  'layout',
  'hero',
  'outline',
  'aside',
  'prev',
  'next',
  'platforms'
])

/** 明确禁止的冗余键（与目录/侧栏重复）。 */
export const FORBIDDEN_FIELDS = Object.freeze(['category', 'order', 'weight', 'slug', 'summary'])

/** description 长度约束（去首尾空白后的字符数）。 */
export const DESCRIPTION_MIN = 8
export const DESCRIPTION_MAX = 120

/** @type {Readonly<Record<Domain, string>>} */
export const DOMAIN_LABELS = Object.freeze({
  learn: '系统学习',
  research: '研究与调研',
  build: '工程与实验',
  journal: '复盘与想法',
  meta: '元信息'
})

/** @type {Readonly<Record<ContentType, string>>} */
export const TYPE_LABELS = Object.freeze({
  note: '课程章节 / 系统讲解',
  quiz: '题目与题解',
  cheatsheet: '速查表',
  guide: '操作指南',
  index: '导航 / 总览',
  'paper-note': '论文阅读记录',
  'research-note': '调研 / 概念考证',
  'lab-log': '实验记录',
  project: '项目文档',
  journal: '复盘 / 想法',
  doc: '设计 / 审计 / 决策文档',
  concept: '概念页（定义 / 机制 / 边界）',
  topic: '主题页（跨课程知识组织）',
  moc: 'Map of Content（主题导航）'
})

/** @type {Readonly<Record<Status, string>>} */
export const STATUS_LABELS = Object.freeze({
  seedling: '初建，结论待验证',
  growing: '正在补充与修订',
  evergreen: '相对稳定，可长期引用'
})

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/**
 * 统一元数据记录：三类来源最终都转成这个结构，供 T3.2/T3.3 使用。
 *
 * @typedef {object} MetadataRecord
 * @property {string} route        站点路由，如 `/c/notes/ch06`
 * @property {string} file         仓库相对 POSIX 路径，如 `docs/c/notes/ch06.md`
 * @property {MetadataSource} source
 * @property {ContentType} type
 * @property {Domain} domain
 * @property {Status} [status]
 * @property {string} [title]
 * @property {string} [description]
 * @property {Record<string, unknown>} [raw] 原始 frontmatter（仅 frontmatter 来源）
 */

/**
 * 例外页：明确不参与 T3.1 元数据校验的页面（清单必须与实现一致，防止新页面被静默跳过）。
 *
 * @typedef {object} MetadataException
 * @property {string} file
 * @property {string} reason
 */

/**
 * @param {unknown} value
 * @returns {value is Domain}
 */
export function isDomain(value) {
  return typeof value === 'string' && /** @type {readonly string[]} */ (DOMAINS).includes(value)
}

/**
 * @param {unknown} value
 * @returns {value is ContentType}
 */
export function isContentType(value) {
  return typeof value === 'string' && /** @type {readonly string[]} */ (CONTENT_TYPES).includes(value)
}

/**
 * @param {unknown} value
 * @returns {value is Status}
 */
export function isStatus(value) {
  return typeof value === 'string' && /** @type {readonly string[]} */ (STATUSES).includes(value)
}

/**
 * @param {unknown} value
 * @returns {value is Visibility}
 */
export function isVisibility(value) {
  return typeof value === 'string' && /** @type {readonly string[]} */ (VISIBILITIES).includes(value)
}

/**
 * 校验 description：字符串、单行、去空白后 8–120 字、不含 HTML 尖括号。
 *
 * @param {unknown} value
 * @returns {{ ok: boolean, error?: string }}
 */
export function validateDescription(value) {
  if (typeof value !== 'string') return { ok: false, error: 'description 必须是字符串' }
  if (/[\r\n]/.test(value)) return { ok: false, error: 'description 必须是单行' }
  const text = value.trim()
  if (text.length < DESCRIPTION_MIN) return { ok: false, error: `description 至少 ${DESCRIPTION_MIN} 字` }
  if (text.length > DESCRIPTION_MAX) return { ok: false, error: `description 最多 ${DESCRIPTION_MAX} 字` }
  if (/[<>]/.test(text)) return { ok: false, error: 'description 不允许包含 HTML 标签' }
  return { ok: true }
}

/**
 * 校验一条 frontmatter 里的知识元数据（不检查页面来源与必填范围）。
 *
 * @param {Record<string, unknown>} data
 * @returns {string[]} 错误列表（空数组表示通过）
 */
export function validateMetadataFields(data) {
  /** @type {string[]} */
  const errors = []

  for (const key of Object.keys(data)) {
    if (RESERVED_FIELDS.includes(key)) continue
    if (KNOWLEDGE_FIELDS.includes(key)) continue
    if (FORBIDDEN_FIELDS.includes(key)) errors.push(`禁止字段 \`${key}\`（与目录/侧栏重复）`)
    else errors.push(`未知元数据字段 \`${key}\``)
  }

  if ('type' in data && !isContentType(data.type)) {
    errors.push(`type 非法：\`${String(data.type)}\`（允许：${CONTENT_TYPES.join('/')}）`)
  }
  if ('domain' in data && !isDomain(data.domain)) {
    errors.push(`domain 非法：\`${String(data.domain)}\`（允许：${DOMAINS.join('/')}）`)
  }
  if ('status' in data && !isStatus(data.status)) {
    errors.push(`status 非法：\`${String(data.status)}\`（允许：${STATUSES.join('/')}）`)
  }
  if ('visibility' in data) {
    errors.push('公开仓库不允许出现 `visibility`（ADR-08；私人内容只在私有仓库）')
  }
  if ('description' in data) {
    const result = validateDescription(data.description)
    if (!result.ok && result.error) errors.push(result.error)
  }
  for (const key of ['created', 'updated']) {
    if (key in data && (typeof data[key] !== 'string' || !DATE_RE.test(String(data[key])))) {
      errors.push(`\`${key}\` 必须是 YYYY-MM-DD`)
    }
  }
  for (const key of ['tags', 'aliases', 'related', 'references', 'authors']) {
    if (key in data) {
      const value = data[key]
      if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) {
        errors.push(`\`${key}\` 必须是非空字符串数组`)
      }
    }
  }
  if (Array.isArray(data.tags) && data.tags.length > 5) errors.push('`tags` 最多 5 个')
  if (Array.isArray(data.aliases) && data.aliases.length > 3) errors.push('`aliases` 最多 3 个')
  if (Array.isArray(data.related) && data.related.length > 5) errors.push('`related` 最多 5 条')
  if (Array.isArray(data.references) && data.references.length > 8) errors.push('`references` 最多 8 条')
  if (Array.isArray(data.authors) && data.authors.length > 12) errors.push('`authors` 最多 12 位')

  // ADR-16：论文书目字段。解析器把所有标量保留为字符串，因此 year 按 4 位数字校验。
  if ('venue' in data) {
    if (typeof data.venue !== 'string' || !data.venue.trim()) errors.push('`venue` 必须是非空字符串')
    else if (/[\r\n]/.test(data.venue)) errors.push('`venue` 必须是单行')
  }
  if ('year' in data) {
    if (!/^\d{4}$/.test(String(data.year))) errors.push('`year` 必须是四位年份（如 2017）')
  }

  return errors
}

/**
 * 校验统一记录的结构（不校验枚举归属，枚举由 validateMetadataFields 覆盖）。
 *
 * @param {MetadataRecord} record
 * @returns {string[]}
 */
export function validateRecordShape(record) {
  /** @type {string[]} */
  const errors = []
  if (typeof record.route !== 'string' || !record.route.startsWith('/')) errors.push('route 必须以 / 开头')
  if (typeof record.file !== 'string' || !record.file.endsWith('.md')) errors.push('file 必须是 .md 路径')
  if (!['frontmatter', 'pta', 'stm32', 'exception'].includes(record.source)) errors.push('source 非法')
  if (record.source !== 'exception') {
    if (!isContentType(record.type)) errors.push('type 缺失或非法')
    if (!isDomain(record.domain)) errors.push('domain 缺失或非法')
    if ('status' in record && record.status !== undefined && !isStatus(record.status)) errors.push('status 非法')
  }
  if ('description' in record && record.description !== undefined) {
    const result = validateDescription(record.description)
    if (!result.ok && result.error) errors.push(result.error)
  }
  return errors
}
