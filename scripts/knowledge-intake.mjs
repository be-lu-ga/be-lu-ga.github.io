#!/usr/bin/env node
/**
 * 新知识接入与关联工作流（T3.4）
 *
 * 把一篇新笔记变成「可审阅的关联方案」：校验路径/命名/元数据，检索既有
 * Topic / Concept / 相似笔记，给出带证据与关系类型的建议，检查重复节点与
 * MOC 覆盖，最后生成一份《知识关联报告》。
 *
 * 边界（对应工程约束）：
 *   - 只读分析默认开启；写盘只有 `--apply` 且目标是 **git 未跟踪的新文件**；
 *   - 永不修改已有笔记、MOC 与索引，MOC 更新只输出建议；
 *   - 解析、路由与反链全部复用 T3.1/T3.2 的模块，不另立 schema。
 *
 * 用法：
 *   node scripts/knowledge-intake.mjs <file.md> [--course c] [--type note] [--top 8]
 *   node scripts/knowledge-intake.mjs <file.md> --propose-concept "环形缓冲区"
 *   node scripts/knowledge-intake.mjs <file.md> --apply --link /knowledge/topics/xxx
 *   node scripts/knowledge-intake.mjs --audit
 */

import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { createMarkdownRenderer } from 'vitepress'
import {
  REPO_ROOT,
  listMarkdownFiles,
  parseFrontmatter,
  toRoute,
  normalizeRoute
} from '../docs/.vitepress/data/metadata.mjs'
import {
  CONTENT_TYPES,
  DESCRIPTION_MIN,
  DESCRIPTION_MAX,
  KNOWLEDGE_DIRS,
  isContentType,
  isDomain,
  validateDescription,
  validateMetadataFields
} from '../docs/.vitepress/data/taxonomy.mjs'
import { PAGE_ROOTS, computeBacklinks, extractLinks, resolveLink } from './backlinks.mjs'

export const INTAKE_SCHEMA = 'T3.4'

const KNOWN_COURSES = {
  c: 'C 语言（计算导论与程序设计）',
  stm32: 'STM32 嵌入式教程',
  'rc-embedded': '机器人队嵌入式培训',
  concepts: '概念层',
  knowledge: '知识层（Topic / MOC）',
  DESIGN: '设计文档'
}

/** 视为「可直接采纳」的相似度；低于 REVIEW 的候选不写进报告。 */
const CONFIDENT = 25
const REVIEW = 12
const DUPLICATE_JACCARD = 0.5
const KNOWLEDGE_TYPES = ['concept', 'topic', 'moc']

const STOP_TOKENS = new Set(
  `a an the and or of to in on for with by from as is are was were be been being this that these those it its at into via vs etc
  的 了 和 与 及 或 在 是 有 为 对 从 到 把 被 就 也 都 而 但 如果 因为 所以 一个 一种 我们 你 我 这 那 什么 怎么 如何 以及 不是 可以 需要 没有 通过 使用 进行 其中 这个 那个 时候 但是 而且 然后 因此 例如 比如 注意 重点 难点 目标 总结 参考 练习 例题 检查 步骤 方法 相关 内容 问题 第一 第二 第三 介绍 概述 说明 情况 时候 什么 这样 那样 已经 还是 只是 就是 一些 这些 那些 自己 之间 以后 以前 常见 误区 延伸 阅读 关联 对比 区别 示例 小结 复习 课后 初步 本章 本节 常见误区 延伸阅读 下一步 相关内容 关键概念 核心概念 学习目标 一句话 什么是 为什么 怎么办 首先 其次 最后 同时 另外 此外 总之 并且 或者 如果 那么 可能 应该 必须 重要 主要 直接 间接`.split(/\s+/)
)

function posix(rel) {
  return rel.split(path.sep).join('/')
}

function stringArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

function extractTitle(body) {
  for (const line of body.split(/\r?\n/)) {
    const match = /^#\s+(.+?)\s*$/.exec(line)
    if (match) return match[1].replace(/\s*\{#[^}]*\}\s*$/, '').trim()
  }
  return ''
}

function extractHeadings(body) {
  const headings = []
  let fenced = false
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    if (fenced) continue
    const match = /^#{2,3}\s+(.+?)\s*$/.exec(line)
    if (match) headings.push(match[1].replace(/\s*\{#[^}]*\}\s*$/, '').trim())
  }
  return headings
}

function plainText(body) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[|>*_~#-]{1,}/g, ' ')
}

function readPage(root, rel) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8')
  const parsed = parseFrontmatter(text)
  const data = parsed.data
  const body = parsed.body ?? ''
  return {
    rel,
    route: toRoute(rel),
    type: String(data.type ?? ''),
    domain: String(data.domain ?? ''),
    title: extractTitle(body) || rel,
    description: typeof data.description === 'string' ? data.description : '',
    tags: stringArray(data.tags),
    aliases: stringArray(data.aliases),
    related: stringArray(data.related),
    status: typeof data.status === 'string' ? data.status : '',
    headings: extractHeadings(body),
    body,
    frontmatter: data,
    parseErrors: parsed.errors ?? []
  }
}

function cjkPairs(run) {
  const chars = [...run]
  if (chars.length < 2) return []
  const grams = []
  for (let i = 0; i + 1 < chars.length; i += 1) grams.push(chars[i] + chars[i + 1])
  const stop = grams.map((gram) => STOP_TOKENS.has(gram))
  const kept = grams.filter((gram, index) => {
    if (stop[index]) return false
    // 夹在两个停用词之间的「跨词」gram（如「常见误区」里的「见误」）一并丢弃。
    return !(index > 0 && index < grams.length - 1 && stop[index - 1] && stop[index + 1])
  })
  if (chars.length <= 6 && !STOP_TOKENS.has(run)) kept.push(run)
  return kept
}

/** 中英混合分词：中文按 2-gram + 短词整体，英文按词；停用词与单字丢弃。 */
export function tokenize(text) {
  const tokens = []
  const source = String(text ?? '')
  for (const match of source.matchAll(/[\u4e00-\u9fff]+/g)) tokens.push(...cjkPairs(match[0]))
  for (const match of source.matchAll(/[A-Za-z][A-Za-z0-9_+#.-]{1,}/g)) {
    const token = match[0].toLowerCase().replace(/[.-]+$/, '')
    if (token.length >= 2) tokens.push(token)
  }
  for (const match of source.matchAll(/\b\d{1,4}\b/g)) tokens.push(match[0])
  return tokens.filter((token) => {
    if (STOP_TOKENS.has(token)) return false
    if (/^[的了是在和与及而但就也都把被对从到为有着过不]/.test(token)) return false
    const chars = [...token]
    if (chars.length >= 3 && chars.every((_, index) => index === chars.length - 1 || STOP_TOKENS.has(chars[index] + chars[index + 1]))) return false
    return true
  })
}

function addWeighted(target, text, weight) {
  for (const token of tokenize(text)) target.set(token, (target.get(token) ?? 0) + weight)
}

/** 页面「签名」词袋：标题、标签、别名、描述、小标题；正文不参与相似度以免被长度淹没。 */
function signatureTokens(page) {
  const weights = new Map()
  addWeighted(weights, page.title, 5)
  addWeighted(weights, page.tags.join(' '), 6)
  addWeighted(weights, page.aliases.join(' '), 5)
  addWeighted(weights, page.description, 3)
  addWeighted(weights, page.headings.join(' '), 2)
  return weights
}

function totalWeight(weights) {
  let total = 0
  for (const value of weights.values()) total += value
  return total
}

function similarity(a, b) {
  let shared = 0
  const evidence = []
  for (const [token, weight] of a) {
    const other = b.get(token)
    if (!other) continue
    const weightSum = weight + other
    shared += weightSum
    evidence.push({ token, weight: weightSum })
  }
  const denominator = totalWeight(a) + totalWeight(b)
  const score = denominator === 0 ? 0 : Math.round(((shared * 200) / denominator) * 10) / 10
  evidence.sort((x, y) => y.weight - x.weight || (x.token < y.token ? -1 : 1))
  return { score, evidence: evidence.slice(0, 8) }
}

function normalizeName(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/[\s_·・:：,，.。()（）《》「」【】\-]/g, '')
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0
  let intersection = 0
  for (const token of a) if (b.has(token)) intersection += 1
  return intersection / (a.size + b.size - intersection)
}

function snippet(body, token, radius = 28) {
  const index = body.indexOf(token)
  if (index < 0) return ''
  return body
    .slice(Math.max(0, index - radius), Math.min(body.length, index + token.length + radius))
    .replace(/\s+/g, ' ')
    .trim()
}

function lineOf(body, token) {
  const index = body.indexOf(token)
  if (index < 0) return 0
  return body.slice(0, index).split(/\r?\n/).length
}

function contextBefore(body, index, size = 320) {
  return body.slice(Math.max(0, index - size), index)
}

async function loadContext(root = REPO_ROOT) {
  const pages = listMarkdownFiles(path.join(root, 'docs'))
    .filter((file) => PAGE_ROOTS.some((prefix) => file.startsWith(prefix)))
    .map((file) => readPage(root, file))
  const backlinks = await computeBacklinks({ root })
  const routes = new Set(pages.map((page) => page.route))

  // IDF：以知识层为语料，压掉「学习 / 概念 / 系统」这类到处都是的词。
  const knowledge = pages.filter((page) => KNOWLEDGE_TYPES.includes(page.type))
  const df = new Map()
  for (const page of knowledge) {
    for (const token of new Set(signatureTokens(page).keys())) df.set(token, (df.get(token) ?? 0) + 1)
  }
  const idfBase = Math.log(knowledge.length + 1) + 1
  const idf = (token) => Math.log((knowledge.length + 1) / ((df.get(token) ?? 0) + 1)) + 1

  const tokens = new Map()
  for (const page of pages) {
    const raw = signatureTokens(page)
    const weighted = new Map()
    for (const [token, weight] of raw) weighted.set(token, weight * Math.min(idf(token), idfBase))
    tokens.set(page.route, weighted)
  }

  return {
    root,
    pages,
    routes,
    backlinks,
    byRoute: new Map(pages.map((page) => [page.route, page])),
    tokens,
    knowledge
  }
}

function courseOf(rel) {
  const parts = rel.split('/')
  const key = parts[0] === 'docs' ? parts[1] : parts[0]
  return { key: key ?? '', label: KNOWN_COURSES[key] ?? key ?? '未知' }
}

function collectLinks(md, page, routes) {
  const links = []
  const broken = []
  for (const link of extractLinks((src) => md.parse(src, {}), page.body)) {
    const resolved = resolveLink(page.rel, link.href, routes)
    if (resolved.kind === 'hit') links.push({ route: resolved.route, anchor: resolved.anchor, text: link.text })
    else if (resolved.kind === 'unresolved' && resolved.reason === 'missing-target') broken.push({ target: resolved.target, text: link.text })
  }
  return { links, broken }
}

function validateNewPage(context, page, declaredType, md) {
  const issues = []
  const warnings = []
  const rel = page.rel

  if (!rel.startsWith('docs/')) issues.push({ level: 'error', code: 'path-outside-docs', message: `文件不在 docs/ 下：${rel}` })
  const course = courseOf(rel)
  if (rel.startsWith('docs/') && !KNOWN_COURSES[course.key]) {
    warnings.push({ level: 'warn', code: 'unknown-course', message: `目录 ${course.key} 不在已知课程表（${Object.keys(KNOWN_COURSES).join(' / ')}）` })
  }
  for (const error of page.parseErrors) issues.push({ level: 'error', code: 'frontmatter', message: error })

  const type = declaredType || page.type
  if (!type) issues.push({ level: 'error', code: 'missing-type', message: '缺少 type（taxonomy 必填）' })
  else if (!isContentType(type)) issues.push({ level: 'error', code: 'bad-type', message: `type=${type} 不在 CONTENT_TYPES` })
  if (!page.domain) issues.push({ level: 'error', code: 'missing-domain', message: '缺少 domain（taxonomy 必填）' })
  else if (!isDomain(page.domain)) issues.push({ level: 'error', code: 'bad-domain', message: `domain=${page.domain} 不在 DOMAINS` })

  // 字段名、枚举、长度、数组上限统一交给 taxonomy，避免两套规则。
  for (const message of validateMetadataFields(page.frontmatter)) {
    issues.push({ level: 'error', code: 'metadata', message })
  }
  if (page.description) {
    const result = validateDescription(page.description)
    if (!result.ok) issues.push({ level: 'error', code: 'description', message: result.error })
  } else {
    warnings.push({ level: 'warn', code: 'no-description', message: `description 缺失（${DESCRIPTION_MIN}–${DESCRIPTION_MAX} 字，单行）` })
  }

  const isKnowledge = KNOWLEDGE_TYPES.includes(type)
  if (isKnowledge) {
    const dir = KNOWLEDGE_DIRS[type]
    if (dir && !rel.startsWith(dir)) {
      issues.push({ level: 'error', code: 'knowledge-dir', message: `${type} 必须放在 ${dir}（当前 ${rel}）` })
    }
    const base = path.basename(rel, '.md')
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(base) && base !== 'index') {
      warnings.push({ level: 'warn', code: 'naming', message: `知识页文件名建议 kebab-case（当前 ${base}）` })
    }
  } else if (rel.startsWith('docs/c/notes/')) {
    const base = path.basename(rel, '.md')
    if (!/^(ch\d{2}|appendix-[a-z]|extras)$/.test(base)) {
      warnings.push({ level: 'warn', code: 'naming', message: `课程笔记建议 chNN / appendix-x / extras 命名（当前 ${base}），否则侧栏排序会落到末尾` })
    }
  }

  if (context.routes.has(page.route)) {
    issues.push({ level: 'error', code: 'route-collision', message: `路由 ${page.route} 与已有页面冲突` })
  }

  if (!page.title) issues.push({ level: 'error', code: 'no-h1', message: '正文缺少 H1 标题' })
  if (page.headings.length < 2) warnings.push({ level: 'warn', code: 'few-headings', message: `H2/H3 只有 ${page.headings.length} 个，结构偏薄` })
  if (plainText(page.body).replace(/\s/g, '').length < 200) {
    warnings.push({ level: 'warn', code: 'thin-content', message: '正文有效内容不足 200 字' })
  }
  if (/TODO|待补|FIXME/.test(page.body)) warnings.push({ level: 'warn', code: 'placeholder', message: '正文含 TODO/待补 占位' })
  const fences = (page.body.match(/^\s*(```|~~~)/gm) ?? []).length
  if (fences % 2 !== 0) issues.push({ level: 'error', code: 'code-fence', message: '代码围栏未闭合' })

  const { links, broken } = collectLinks(md, page, context.routes)
  for (const item of broken) issues.push({ level: 'error', code: 'broken-link', message: `链接目标不存在：${item.target}` })

  return { issues, warnings, course, links, broken }
}

function prerequisiteish(text) {
  return /前置|先修|前提|预备|基础|依赖|需要先|先读|在此之前/.test(text)
}

function classify(page, candidate, evidence, inbound) {
  const names = [candidate.title.replace(/^(?:概念|主题|地图)：/, ''), ...candidate.aliases].filter((name) => name.length >= 2)
  const hit = names.find((name) => page.body.includes(name))
  const inboundSources = (inbound[candidate.route]?.content ?? []).map((edge) => edge.source)
  const alreadyLinked = (page._links ?? []).some((link) => link.route === candidate.route)

  if (hit) {
    const index = page.body.indexOf(hit)
    const line = lineOf(page.body, hit)
    const before = contextBefore(page.body, index)
    const nearestHeading = [...before.matchAll(/^#{2,3}\s+(.+)$/gm)].pop()?.[1] ?? ''
    const sentence = before.slice(-120)
    if (prerequisiteish(nearestHeading) || prerequisiteish(sentence)) {
      return {
        kind: 'prerequisite',
        label: '前置知识（待确认）',
        reason: `正文在「前置/基础」语境提到「${hit}」（L${line}${nearestHeading ? `，节：${nearestHeading.trim()}` : ''}）`,
        evidence: snippet(page.body, hit)
      }
    }
    return {
      kind: 'direct',
      label: '直接知识关系',
      reason: `正文明确提到「${hit}」（L${line}）`,
      evidence: snippet(page.body, hit)
    }
  }
  if (alreadyLinked) return { kind: 'direct', label: '直接知识关系', reason: '新笔记已经链接到该页面', evidence: '' }
  if (inboundSources.includes(page.route)) {
    return { kind: 'direct', label: '直接知识关系', reason: '该页面已链接到本笔记（反向链接）', evidence: '' }
  }
  const sharedTags = page.tags.filter((tag) => candidate.tags.includes(tag))
  if (sharedTags.length) {
    return { kind: 'topical', label: '主题相似', reason: `共享标签：${sharedTags.join('、')}`, evidence: sharedTags.join(' / ') }
  }
  return {
    kind: 'topical',
    label: '主题相似',
    reason: `词汇重合：${evidence.slice(0, 3).map((item) => item.token).join('、')}`,
    evidence: ''
  }
}

function rankCandidates(context, page, options = {}) {
  const top = options.top ?? 8
  const newTokens = context.tokens.get(page.route) ?? signatureTokens(page)
  const inbound = context.backlinks.index
  const scored = []
  for (const candidate of context.knowledge) {
    if (candidate.route === page.route) continue
    const { score, evidence } = similarity(newTokens, context.tokens.get(candidate.route) ?? new Map())
    if (score < REVIEW) continue
    scored.push({ page: candidate, score, evidence, relation: classify(page, candidate, evidence, inbound) })
  }
  scored.sort((a, b) => b.score - a.score || (a.page.route < b.page.route ? -1 : 1))

  const similarNotes = []
  for (const candidate of context.pages) {
    if (candidate.route === page.route || KNOWLEDGE_TYPES.includes(candidate.type)) continue
    const { score, evidence } = similarity(newTokens, context.tokens.get(candidate.route) ?? new Map())
    if (score < REVIEW) continue
    similarNotes.push({ page: candidate, score, evidence })
  }
  similarNotes.sort((a, b) => b.score - a.score || (a.page.route < b.page.route ? -1 : 1))

  // 标题层面没分数、但正文确实提到候选的关键词：给「正文相关」的弱线索，避免漏掉「栈帧」这类实指。
  const bodyTokens = new Set(tokenize(plainText(page.body).slice(0, 4000)))
  const scoredRoutes = new Set(scored.map((item) => item.page.route))
  const weak = []
  for (const candidate of context.knowledge) {
    if (candidate.route === page.route || candidate.type === 'moc' || scoredRoutes.has(candidate.route)) continue
    const signature = context.tokens.get(candidate.route) ?? new Map()
    const hits = []
    for (const [token, value] of signature) {
      if (value < 5 || !bodyTokens.has(token)) continue
      hits.push({ token, weight: value })
    }
    if (hits.length < 2) continue
    const weight = hits.reduce((sum, entry) => sum + entry.weight, 0)
    if (weight < 20) continue
    hits.sort((a, b) => b.weight - a.weight || (a.token < b.token ? -1 : 1))
    weak.push({ page: candidate, weight: Math.round(weight * 10) / 10, evidence: hits.slice(0, 5) })
  }
  weak.sort((a, b) => b.weight - a.weight || (a.page.route < b.page.route ? -1 : 1))

  const mocCoverage = context.knowledge
    .filter((node) => node.type === 'moc')
    .map((moc) => ({ page: moc, linked: (inbound[moc.route]?.content ?? []).length }))

  return {
    topics: scored.filter((item) => item.page.type === 'topic').slice(0, top),
    concepts: scored.filter((item) => item.page.type === 'concept').slice(0, top),
    mocs: scored.filter((item) => item.page.type === 'moc').slice(0, top),
    similarNotes: similarNotes.slice(0, top),
    weak: weak.slice(0, 5),
    mocCoverage
  }
}

/** 返回 node.route → 收录它的 MOC 列表（MOC 正文链到该节点才算收录）。 */
function mocMembership(context) {
  const mocs = context.knowledge.filter((node) => node.type === 'moc')
  const mocRoutes = new Set(mocs.map((moc) => moc.route))
  const map = new Map()
  for (const node of context.knowledge) {
    if (node.type === 'moc') continue
    const sources = (context.backlinks.index[node.route]?.content ?? []).map((edge) => edge.source)
    const linked = sources
      .filter((source) => mocRoutes.has(source))
      .map((source) => context.byRoute.get(source))
      .filter(Boolean)
    if (linked.length) map.set(node.route, linked)
  }
  return map
}

function proposeNode(context, kind, name) {
  const existing = context.knowledge.filter((node) => node.type === kind)
  const normalized = normalizeName(name)
  const exact = existing.find((node) => {
    const title = normalizeName(node.title.replace(/^(?:概念|主题)：/, ''))
    return title === normalized || node.aliases.some((alias) => normalizeName(alias) === normalized)
  })
  if (exact) {
    return {
      kind,
      name,
      verdict: 'duplicate',
      message: `已存在同名${kind === 'concept' ? '概念' : '主题'}：${exact.title}（${exact.route}），应复用而不是新建`,
      candidates: [exact]
    }
  }
  const nameTokens = new Set(tokenize(name))
  const near = []
  for (const node of existing) {
    const nodeTokens = new Set(tokenize(`${node.title} ${node.aliases.join(' ')} ${node.tags.join(' ')}`))
    const score = jaccard(nameTokens, nodeTokens)
    if (score >= 0.34) near.push({ node, score })
  }
  near.sort((a, b) => b.score - a.score)
  if (near.length && near[0].score >= DUPLICATE_JACCARD) {
    return {
      kind,
      name,
      verdict: 'near-duplicate',
      message: `与已有${kind === 'concept' ? '概念' : '主题'}高度重合：${near[0].node.title}（${near[0].node.route}），建议复用`,
      candidates: near.map((item) => item.node)
    }
  }
  return {
    kind,
    name,
    verdict: near.length ? 'extend-existing' : 'new',
    message: near.length
      ? `无同名节点，但与 ${near.map((item) => `${item.node.title}（${Math.round(item.score * 100)}%）`).join('、')} 相邻，优先扩写既有节点`
      : '未发现相近节点，可考虑新建（需人工确认，且必须带来源）',
    candidates: near.map((item) => item.node)
  }
}

function unmatchedHeadings(context, page) {
  const corpus = new Set()
  for (const node of context.knowledge) {
    for (const token of [
      ...tokenize(node.title),
      ...node.tags.flatMap((tag) => tokenize(tag)),
      ...node.aliases.flatMap((alias) => tokenize(alias))
    ]) {
      corpus.add(token)
    }
  }
  const unmatched = []
  for (const heading of page.headings) {
    const tokens = tokenize(heading)
    if (!tokens.length) continue
    if (!tokens.some((token) => corpus.has(token))) unmatched.push(heading)
  }
  const unknownTerms = new Map()
  for (const token of tokenize(plainText(page.body).slice(0, 4000))) {
    if (!corpus.has(token)) unknownTerms.set(token, (unknownTerms.get(token) ?? 0) + 1)
  }
  const frequent = [...unknownTerms.entries()]
    .filter(([token, count]) => count >= 3 && token.length >= 2)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 10)
  return { unmatched, frequent }
}

function fmtPct(value) {
  return Number.isInteger(value) ? `${value}%` : `${value.toFixed(1)}%`
}

function trim(text, max = 60) {
  const value = String(text).replace(/\|/g, '｜').replace(/\s+/g, ' ').trim()
  return value.length > max ? `${value.slice(0, max)}…` : value
}

function quoteIfNeeded(value) {
  const text = String(value)
  if (/^[A-Za-z0-9_\-./]+$/.test(text)) return text
  if (/[:#\[\]{}&*!|>'"%@`]/.test(text) || /^\s|\s$/.test(text)) return `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
  return text
}

function formatFrontmatter(data) {
  const order = ['title', 'type', 'domain', 'description', 'tags', 'status', 'created', 'updated', 'aliases', 'related', 'references', 'source']
  const keys = [
    ...order.filter((key) => data[key] !== undefined),
    ...Object.keys(data).filter((key) => !order.includes(key) && data[key] !== undefined)
  ]
  const lines = ['---']
  for (const key of keys) {
    const value = data[key]
    if (Array.isArray(value)) {
      if (!value.length) continue
      if (key === 'related' || key === 'references') {
        lines.push(`${key}:`)
        for (const item of value) lines.push(`  - ${quoteIfNeeded(item)}`)
      } else {
        lines.push(`${key}: [${value.map((item) => quoteIfNeeded(item)).join(', ')}]`)
      }
    } else if (typeof value === 'string') {
      lines.push(`${key}: ${quoteIfNeeded(value)}`)
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      lines.push(`${key}: ${value}`)
    }
  }
  lines.push('---')
  return `${lines.join('\n')}\n`
}

function renderReport({ page, type, validation, ranked, proposals, unmatched, membership, context, options }) {
  const lines = []
  const date = new Date().toISOString().slice(0, 10)
  const course = validation.course
  const accepted = (options.links ?? []).map((route) => ({ route, page: context.byRoute.get(normalizeRoute(route)) }))
  const candidates = [...ranked.topics, ...ranked.concepts, ...ranked.mocs]
  const strong = candidates.filter((item) => item.score >= CONFIDENT)
  const review = candidates.filter((item) => item.score < CONFIDENT || item.relation.kind === 'topical')

  lines.push(
    formatFrontmatter({
      title: `知识关联报告 · ${page.title}`,
      type: 'doc',
      domain: 'meta',
      description: `${date} 接入 ${page.rel} 的关联建议与检查结果。`,
      status: 'seedling',
      created: date,
      updated: date
    }).trimEnd()
  )
  lines.push('')
  lines.push(`# 知识关联报告 · ${page.title}`)
  lines.push('')
  lines.push(`> 由 \`scripts/knowledge-intake.mjs\` 生成（schema ${INTAKE_SCHEMA}）。关联理由与证据是**机器建议**，须人工确认后才可写入。`)
  lines.push('')

  lines.push('## 1. 新增文件清单')
  lines.push('')
  lines.push('| 文件 | 路由 | 类型 | 课程 | 来源 |')
  lines.push('| --- | --- | --- | --- | --- |')
  lines.push(`| \`${page.rel}\` | \`${page.route}\` | ${type || '（缺少 type）'} | ${course.label} | ${trim(describeSource(page), 40)} |`)
  lines.push('')

  lines.push('## 2. 新笔记所属课程')
  lines.push('')
  lines.push(`- 目录键：\`docs/${course.key}/\` → **${course.label}**`)
  lines.push(`- 声明类型：${type || '（未声明）'}；domain：${page.domain || '—'}；status：${page.status || '（未填，将按 seedling 处理）'}`)
  lines.push(`- 侧栏归属：${sidebarHint(page, type)}`)
  lines.push('')

  lines.push('## 3. 关联的 Topic 和 Concept')
  lines.push('')
  const corpus = { topic: 0, concept: 0, moc: 0 }
  for (const node of context.knowledge) corpus[node.type] = (corpus[node.type] ?? 0) + 1
  lines.push(
    `- 检索范围：Topic ${corpus.topic} · Concept ${corpus.concept} · MOC ${corpus.moc}（共 ${context.knowledge.length} 个知识节点；相似度 ≥ ${REVIEW}% 才进入下表）`
  )
  lines.push('')
  if (!ranked.topics.length && !ranked.concepts.length) {
    lines.push('未检索到相关 Topic / Concept；见第 6 节「未能匹配的知识点」。')
    lines.push('')
  } else {
    for (const [label, list, kind] of [['Topic', ranked.topics, 'topic'], ['Concept', ranked.concepts, 'concept']]) {
      const weakList = ranked.weak.filter((item) => item.page.type === kind)
      lines.push(`### ${label}`)
      lines.push('')
      if (!list.length && !weakList.length) {
        lines.push('（无候选）')
        lines.push('')
        continue
      }
      lines.push('| 节点 | 路由 | 关系 | 相似度 | 理由与依据 |')
      lines.push('| --- | --- | --- | --- | --- |')
      for (const item of list) {
        const evidence = item.relation.evidence ? `；依据「${trim(item.relation.evidence)}」` : ''
        lines.push(
          `| ${item.page.title} | \`${item.page.route}\` | ${item.relation.label} | ${fmtPct(item.score)} | ${item.relation.reason}${evidence} |`
        )
      }
      for (const item of weakList) {
        const tokens = item.evidence.map((entry) => entry.token).join('、')
        lines.push(`| ${item.page.title} | \`${item.page.route}\` | 正文相关（待判断） | — | 正文出现：${tokens} |`)
      }
      lines.push('')
    }
  }

  lines.push('## 4. 新增的内部链接')
  lines.push('')
  lines.push('### 4.1 建议写入 `related`（上限 5）')
  lines.push('')
  const suggestedRelated = [...ranked.topics, ...ranked.concepts]
    .filter((item) => item.score >= CONFIDENT || item.relation.kind === 'direct')
    .slice(0, 5)
  if (!suggestedRelated.length) lines.push('（无高分候选，建议暂不填 related）')
  for (const item of suggestedRelated) {
    lines.push(`- \`${item.page.route}\`（${item.page.title}）— ${item.relation.label}，${fmtPct(item.score)}`)
  }
  lines.push('')
  lines.push('### 4.2 正文链接（「关联」小节）')
  lines.push('')
  const bodyLinks = [...ranked.topics, ...ranked.concepts].filter((item) => item.relation.kind === 'direct').slice(0, 6)
  if (!bodyLinks.length) lines.push('（正文暂不需要新增链接）')
  for (const item of bodyLinks) lines.push(`- [${item.page.title}](${item.page.route}) — ${item.relation.reason}`)
  lines.push('')
  if (accepted.length) {
    lines.push('### 4.3 已确认要写入的链接（`--link`）')
    lines.push('')
    for (const item of accepted) {
      lines.push(item.page ? `- \`${item.route}\` → 已存在（${item.page.title}）` : `- \`${item.route}\` → **不存在，写入时会被拒绝**`)
    }
    lines.push('')
  }

  lines.push('## 5. 更新的 MOC')
  lines.push('')
  const needMoc = [...ranked.topics, ...ranked.concepts]
    .filter((item) => item.score >= CONFIDENT)
    .filter((item) => !(membership.get(item.page.route) ?? []).length)
  if (!needMoc.length) {
    lines.push('现有高分候选均已进入 MOC，**无需更新 MOC**。')
  } else {
    lines.push('以下候选尚未进入任何 MOC；若采纳关联，建议同步挂入（脚本不写 MOC，需人工确认）：')
    lines.push('')
    for (const item of needMoc) {
      const best = bestMocFor(item.page, ranked.mocCoverage, context)
      lines.push(best ? `- \`${item.page.route}\` → 建议加入「${best.title}」（${best.route}）` : `- \`${item.page.route}\` → 未找到合适 MOC，需人工判断`)
    }
    lines.push('')
    lines.push('插入位置建议：在该 MOC「全景概览 / 主题索引」小节末尾追加一行链接，保持现有表格/列表风格，不新增小节层级。')
  }
  lines.push('')

  lines.push('## 6. 未能匹配的知识点')
  lines.push('')
  if (!unmatched.unmatched.length && !unmatched.frequent.length) {
    lines.push('未发现明显未覆盖内容。')
  } else {
    if (unmatched.unmatched.length) {
      lines.push('以下小标题在现有 Topic/Concept 的标题、别名与标签中找不到对应词：')
      lines.push('')
      for (const heading of unmatched.unmatched.slice(0, 15)) lines.push(`- ${heading}`)
      lines.push('')
    }
    if (unmatched.frequent.length) {
      lines.push(`正文高频但知识层未收录的词：${unmatched.frequent.map(([token]) => `\`${token}\``).join('、')}`)
      lines.push('')
    }
    lines.push('处理原则：先确认能否并入既有节点；确属独立、可复用知识点时才新建，并补来源。')
  }
  lines.push('')

  lines.push('## 7. 建议人工审核的关联')
  lines.push('')
  if (!review.length && !proposals.length) lines.push('（无中等置信度候选，直接审核第 3 节高分项即可）')
  for (const item of review) {
    lines.push(`- \`${item.page.route}\`（${item.page.title}）— ${item.relation.label}，${fmtPct(item.score)}：${item.relation.reason}`)
  }
  for (const proposal of proposals) {
    lines.push(`- **是否新建 ${proposal.kind === 'concept' ? 'Concept' : 'Topic'}「${proposal.name}」** → ${proposal.verdict}：${proposal.message}`)
  }
  if (ranked.similarNotes.length) {
    lines.push('')
    lines.push('内容相近的已有笔记（仅供交叉参考，通常不进 `related`）：')
    lines.push('')
    for (const item of ranked.similarNotes.slice(0, 5)) {
      lines.push(`- \`${item.page.route}\`（${item.page.title}）— ${fmtPct(item.score)}：${item.evidence.slice(0, 3).map((entry) => entry.token).join('、')}`)
    }
  }
  lines.push('')

  lines.push('## 8. 自动检查结果')
  lines.push('')
  lines.push('<!-- intake:verify:start -->')
  lines.push('')
  lines.push('| 检查 | 结果 | 说明 |')
  lines.push('| --- | --- | --- |')
  lines.push(`| 元数据（本篇） | ${validation.issues.length ? '❌ 有错误' : '✅ 通过'} | 错误 ${validation.issues.length} · 警告 ${validation.warnings.length} |`)
  lines.push(`| 路由冲突 | ${validation.issues.some((issue) => issue.code === 'route-collision') ? '❌ 冲突' : '✅ 无'} | ${page.route} |`)
  lines.push(`| 内部链接（本篇） | ${validation.broken.length ? '❌ 断链' : '✅ 通过'} | 已解析 ${validation.links.length} 条 · 断链 ${validation.broken.length} 条 |`)
  lines.push('| 重复 Topic / Concept | 待全库体检 | `npm run intake:verify` |')
  lines.push('| VitePress 构建 / 反链 / 锚点 / 移动端 | 待运行 | `npm run intake:verify -- --report <本文件>` |')
  lines.push('')
  lines.push('<!-- intake:verify:end -->')
  lines.push('')
  if (validation.issues.length) {
    lines.push('### 本篇错误')
    lines.push('')
    for (const issue of validation.issues) lines.push(`- ❌ \`${issue.code}\`：${issue.message}`)
    lines.push('')
  }
  if (validation.warnings.length) {
    lines.push('### 本篇警告')
    lines.push('')
    for (const warning of validation.warnings) lines.push(`- ⚠️ \`${warning.code}\`：${warning.message}`)
    lines.push('')
  }

  lines.push('---')
  lines.push('')
  lines.push('## 附：复核清单')
  lines.push('')
  lines.push('1. 第 3 节每条建议是否真有内容依据（打开被引用的行号核对）。')
  lines.push('2. `related` 是否 ≤5，且每条都是「读完这篇应该接着读」的页。')
  lines.push('3. 新建 Topic/Concept 是否已在第 7 节被判定为 duplicate / near-duplicate。')
  lines.push('4. MOC 变更是否只增不删，且没有新增小节层级。')
  lines.push('5. 确认后运行 `npm run intake -- <文件> --apply --link <route>`，再 `npm run intake:verify -- --report <本文件>`。')
  return lines.join('\n')
}

function describeSource(page) {
  const origin = page.frontmatter.source
  if (typeof origin === 'string' && origin) return origin
  if (Array.isArray(page.frontmatter.references) && page.frontmatter.references.length) return `references ×${page.frontmatter.references.length}`
  return '（待补来源）'
}

function sidebarHint(page, type) {
  if (page.rel.startsWith('docs/c/notes/')) return 'C 语言 · 复习笔记（`notesOrder` 按 chNN 自动排序）'
  if (page.rel.startsWith('docs/c/topics/')) return 'C 语言 · 专题（需加入 `config.mts` 的 `TOPIC_PAGES`）'
  if (KNOWLEDGE_TYPES.includes(type)) return '知识层：无独立侧栏，靠 MOC / 知识入口 / related 互链'
  return '（未发现侧栏挂载规则）'
}

function bestMocFor(node, coverage, context) {
  let best = null
  let bestScore = 0
  for (const item of coverage) {
    const moc = item.page
    let score = 0
    for (const other of context.knowledge) {
      if (other.route === node.route || other.type === 'moc') continue
      const sources = (context.backlinks.index[other.route]?.content ?? []).map((edge) => edge.source)
      if (!sources.includes(moc.route)) continue
      score += similarity(context.tokens.get(node.route) ?? new Map(), context.tokens.get(other.route) ?? new Map()).score
    }
    if (score > bestScore) {
      bestScore = score
      best = moc
    }
  }
  return best
}

function scanDuplicates(context) {
  const nodes = context.knowledge.filter((node) => ['concept', 'topic'].includes(node.type))
  const pairs = []
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i]
      const b = nodes[j]
      if (a.type !== b.type) continue
      const namesA = [a.title.replace(/^(?:概念|主题)：/, ''), ...a.aliases].map(normalizeName)
      const namesB = [b.title.replace(/^(?:概念|主题)：/, ''), ...b.aliases].map(normalizeName)
      const aliasHit = namesA.some((name) => namesB.includes(name))
      const tokenScore = jaccard(new Set(tokenize(`${a.title} ${a.tags.join(' ')}`)), new Set(tokenize(`${b.title} ${b.tags.join(' ')}`)))
      if (aliasHit || tokenScore >= DUPLICATE_JACCARD) pairs.push({ a, b, aliasHit, score: Math.round(tokenScore * 100) })
    }
  }
  return pairs
}

function gitTracked(rel) {
  const result = spawnSync('git', ['ls-files', '--error-unmatch', '--', rel], { cwd: REPO_ROOT, encoding: 'utf8' })
  if (result.error) throw new Error('无法执行 git，拒绝写入（需要确认文件是否为未跟踪的新文件）')
  return result.status === 0
}

async function applyIntake({ context, page, type, options, reportPath }) {
  const rel = page.rel
  if (!rel.startsWith('docs/')) throw new Error(`拒绝写入：${rel} 不在 docs/ 下`)
  if (gitTracked(rel)) {
    throw new Error(`拒绝写入：${rel} 已被 git 跟踪。本工具只给「新文件」补元数据；修改既有笔记必须人工执行。`)
  }

  const data = { ...page.frontmatter }
  const effectiveType = type || page.type
  if (effectiveType && !data.type) data.type = effectiveType
  if (!data.domain) data.domain = 'learn'
  if (!data.description) throw new Error('拒绝写入：description 为空，请先人工写一句 8–120 字摘要（工具不替你编内容）')
  if (!data.status) data.status = 'seedling'
  if (!data.created) data.created = new Date().toISOString().slice(0, 10)
  data.updated = new Date().toISOString().slice(0, 10)

  const links = []
  for (const raw of options.links ?? []) {
    const route = normalizeRoute(raw)
    if (!context.routes.has(route)) throw new Error(`拒绝写入：链接目标不存在 ${raw}`)
    if (!links.includes(route)) links.push(route)
  }
  if (links.length) {
    const related = stringArray(data.related)
    for (const route of links) if (!related.includes(route)) related.push(route)
    if (related.length > 5) throw new Error(`拒绝写入：related 会超过 5 条（${related.length}），请先人工取舍`)
    data.related = related
  }

  const marker = '## 关联'
  if (page.body.includes(marker) && !options.replaceLinks) {
    throw new Error('拒绝写入：正文已存在「## 关联」小节；确需重写请加 --replace-links')
  }
  let body = page.body
  if (links.length) {
    const block = ['', '## 关联', '', ...links.map((route) => `- [${context.byRoute.get(route)?.title ?? route}](${route})`), ''].join('\n')
    body = page.body.includes(marker) ? `${page.body.slice(0, page.body.indexOf(marker)).trimEnd()}\n${block}` : `${page.body.trimEnd()}\n${block}`
  }

  fs.writeFileSync(path.join(REPO_ROOT, rel), formatFrontmatter(data) + body, 'utf8')
  return { rel, links, reportPath }
}

function parseArgs(argv) {
  const options = { files: [], top: 8, links: [], apply: false, print: false, json: false, audit: false, replaceLinks: false, reportPath: '' }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--audit') options.audit = true
    else if (arg === '--apply') options.apply = true
    else if (arg === '--print') options.print = true
    else if (arg === '--json') options.json = true
    else if (arg === '--replace-links') options.replaceLinks = true
    else if (arg === '--top') options.top = Number(argv[++i]) || 8
    else if (arg === '--course') options.course = argv[++i]
    else if (arg === '--type') options.type = argv[++i]
    else if (arg === '--report') options.reportPath = argv[++i]
    else if (arg === '--propose-topic') options.proposeTopic = argv[++i]
    else if (arg === '--propose-concept') options.proposeConcept = argv[++i]
    else if (arg === '--link') options.links.push(argv[++i])
    else if (arg.startsWith('-')) throw new Error(`未知参数：${arg}`)
    else options.files.push(arg)
  }
  return options
}

function resolveInput(file) {
  const abs = path.isAbsolute(file) ? file : path.resolve(process.cwd(), file)
  const rel = posix(path.relative(REPO_ROOT, abs))
  if (rel.startsWith('..')) throw new Error(`文件不在本仓库内：${file}`)
  if (!fs.existsSync(abs)) throw new Error(`文件不存在：${file}`)
  return { abs, rel }
}

function runAudit(context) {
  const pairs = scanDuplicates(context)
  const inbound = context.backlinks.index
  const mocRoutes = new Set(context.knowledge.filter((node) => node.type === 'moc').map((node) => node.route))
  const orphans = context.knowledge.filter((node) => {
    if (node.type === 'moc') return false
    const edges = inbound[node.route] ?? { related: [], content: [] }
    return edges.content.length === 0 && edges.related.length === 0
  })
  const notInMoc = context.knowledge.filter((node) => {
    if (node.type === 'moc') return false
    const sources = (inbound[node.route]?.content ?? []).map((edge) => edge.source)
    return !sources.some((source) => mocRoutes.has(source))
  })
  return { pairs, orphans, notInMoc }
}

function printSummary(result) {
  const lines = []
  lines.push(`接入分析：${result.page.rel} → ${result.page.route}`)
  lines.push(`  课程：${result.course.label}`)
  lines.push(`  候选：Topic ${result.ranked.topics.length} · Concept ${result.ranked.concepts.length} · 相似笔记 ${result.ranked.similarNotes.length}`)
  if (result.ranked.topics[0]) lines.push(`  Top Topic：${result.ranked.topics[0].page.route} ${fmtPct(result.ranked.topics[0].score)} ${result.ranked.topics[0].relation.label}`)
  if (result.ranked.concepts[0]) lines.push(`  Top Concept：${result.ranked.concepts[0].page.route} ${fmtPct(result.ranked.concepts[0].score)} ${result.ranked.concepts[0].relation.label}`)
  lines.push(`  元数据：${result.validation.issues.length ? `❌ ${result.validation.issues.length} 个错误` : '✅ 通过'}（警告 ${result.validation.warnings.length}）`)
  if (result.reportPath) lines.push(`  报告：${result.reportPath}`)
  else lines.push('  （--print：未写报告文件）')
  console.log(lines.join('\n'))
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function serializeCandidate(item) {
  return {
    route: item.page.route,
    title: item.page.title,
    type: item.page.type,
    score: item.score,
    relation: item.relation,
    evidence: item.evidence.map((entry) => ({ token: entry.token, weight: entry.weight }))
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const context = await loadContext()

  if (options.audit) {
    const audit = runAudit(context)
    const lines = ['# 知识层体检', '', `- 重复 Topic/Concept 对数：${audit.pairs.length}`]
    for (const pair of audit.pairs) lines.push(`  - ${pair.a.route} ↔ ${pair.b.route}（${pair.aliasHit ? '同名/别名' : `${pair.score}% 词汇重合`}）`)
    lines.push(`- 无入链的 Topic/Concept：${audit.orphans.length}`)
    for (const node of audit.orphans) lines.push(`  - ${node.route}`)
    lines.push(`- 未进入任何 MOC：${audit.notInMoc.length}`)
    for (const node of audit.notInMoc) lines.push(`  - ${node.route}`)
    const text = lines.join('\n')
    console.log(text)
    if (!options.print) {
      const dir = path.join(REPO_ROOT, '_tmp', 'intake')
      ensureDir(dir)
      fs.writeFileSync(path.join(dir, `audit-${new Date().toISOString().slice(0, 10)}.md`), `${text}\n`, 'utf8')
    }
    return
  }

  if (!options.files.length) {
    console.error('用法：node scripts/knowledge-intake.mjs <file.md> [--type note] [--top 8] [--propose-concept 名称] [--apply --link /route]')
    console.error('     node scripts/knowledge-intake.mjs --audit')
    process.exit(2)
  }

  const md = await createMarkdownRenderer(path.join(REPO_ROOT, 'docs'), {})
  const reports = []
  for (const file of options.files) {
    const { rel } = resolveInput(file)
    const page = readPage(REPO_ROOT, rel)
    // 目标文件可能已经落在 docs/ 下：从检索集合里排除自身，避免误报路由冲突、自比对。
    const scoped = {
      ...context,
      pages: context.pages.filter((item) => item.route !== page.route),
      knowledge: context.knowledge.filter((item) => item.route !== page.route),
      routes: new Set([...context.routes].filter((route) => route !== page.route)),
      byRoute: new Map([...context.byRoute].filter(([route]) => route !== page.route))
    }
    const declaredType = options.type || page.type
    const validation = validateNewPage(scoped, page, options.type, md)
    page._links = validation.links
    const ranked = rankCandidates(scoped, page, { top: options.top })
    const membership = mocMembership(scoped)
    const proposals = []
    if (options.proposeConcept) proposals.push(proposeNode(scoped, 'concept', options.proposeConcept))
    if (options.proposeTopic) proposals.push(proposeNode(scoped, 'topic', options.proposeTopic))
    const unmatched = unmatchedHeadings(scoped, page)
    const reportText = renderReport({ page, type: declaredType, validation, ranked, proposals, unmatched, membership, context: scoped, options })

    const base = path.basename(rel, '.md').replace(/[^\w.-]+/g, '-')
    const date = new Date().toISOString().slice(0, 10)
    const reportRel = posix(path.join('reports', 'knowledge-intake', `${date}-${base}.md`))
    const jsonRel = posix(path.join('_tmp', 'intake', `${base}.json`))

    const result = {
      page,
      course: validation.course,
      ranked,
      validation,
      proposals,
      unmatched,
      reportPath: options.print ? '' : reportRel
    }

    if (!options.print) {
      ensureDir(path.join(REPO_ROOT, 'reports', 'knowledge-intake'))
      ensureDir(path.join(REPO_ROOT, '_tmp', 'intake'))
      fs.writeFileSync(path.join(REPO_ROOT, reportRel), `${reportText}\n`, 'utf8')
      const json = {
        schema: INTAKE_SCHEMA,
        generatedAt: date,
        file: rel,
        route: page.route,
        course: validation.course,
        issues: validation.issues,
        warnings: validation.warnings,
        topics: ranked.topics.map(serializeCandidate),
        concepts: ranked.concepts.map(serializeCandidate),
        mocs: ranked.mocs.map(serializeCandidate),
        similarNotes: ranked.similarNotes.map(serializeCandidate),
        proposals: proposals.map((item) => ({
          kind: item.kind,
          name: item.name,
          verdict: item.verdict,
          message: item.message,
          candidates: item.candidates.map((node) => node.route)
        })),
        unmatched: unmatched.unmatched,
        frequentUnmatchedTerms: unmatched.frequent.map(([token, count]) => ({ token, count }))
      }
      fs.writeFileSync(path.join(REPO_ROOT, jsonRel), `${JSON.stringify(json, null, 2)}\n`, 'utf8')
    }

    if (options.apply) {
      if (validation.issues.length) {
        throw new Error(`拒绝写入：还有 ${validation.issues.length} 个错误（元数据/断链），先按报告修复再 --apply`)
      }
      const applied = await applyIntake({ context: scoped, page, type: declaredType, options, reportPath: options.reportPath || reportRel })
      result.applied = applied
      console.log(`✅ 已写入 ${applied.rel}（related +${applied.links.length}）`)
      console.log('   下一步：npm run gen:backlinks && npm run check:backlinks')
    }

    reports.push(result)
    printSummary(result)
  }

  if (options.json) {
    console.log(
      JSON.stringify(
        {
          schema: INTAKE_SCHEMA,
          reports: reports.map((item) => ({
            file: item.page.rel,
            route: item.page.route,
            issues: item.validation.issues.length,
            reportPath: item.reportPath
          }))
        },
        null,
        2
      )
    )
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  main().catch((error) => {
    console.error(`intake 失败：${error.message}`)
    process.exit(1)
  })
}

export { scanDuplicates, renderReport, loadContext, readPage, formatFrontmatter, validateNewPage }