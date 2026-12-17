#!/usr/bin/env node
/**
 * 站点数据（kb-stats）：把首页与课程总览里那些手写数字，换成可校验的派生数据。
 *
 * 为什么要它：
 *   原来「343 道题 / 47 章 / 35 篇精读」全是手写常量，内容一增一减就对不上；
 *   更麻烦的是题解的验证状态（✅ 已通过 / 未提交）只写在同步那一刻的题面里，
 *   没有任何地方把它聚合成可引用的数字。这里统一从正文与 frontmatter 派生。
 *
 * 产出：
 *   docs/.vitepress/data/site-stats.json   供 config.mts 的 transformHtml 替换 __KBSTAT:<key>__
 * 用法：
 *   node scripts/kb-stats.mjs           写入数据文件
 *   node scripts/kb-stats.mjs --check   只比对，不一致则退出码 1（进 intake:verify 当门禁）
 */

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { basename, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DOCS = join(ROOT, 'docs')
const DATA = join(DOCS, '.vitepress/data/site-stats.json')
const SKIP_DIRS = new Set(['dist', 'cache', 'node_modules'])
const INTERNAL_TOP = new Set(['DESIGN'])

/** 递归列出 md（跳过构建产物与缓存） */
function listMd(dir) {
  const out = []
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      out.push(...listMd(join(dir, entry.name)))
    } else if (entry.name.endsWith('.md')) {
      out.push(join(dir, entry.name))
    }
  }
  return out
}

function countMd(dir, { skipIndex = true, skipUnderscore = true } = {}) {
  return listMd(dir).filter((file) => {
    const name = basename(file)
    if (skipIndex && name === 'index.md') return false
    if (skipIndex && name.toLowerCase() === 'readme.md') return false
    if (skipUnderscore && name.startsWith('_')) return false
    return true
  }).length
}

/**
 * 数某个文件里带编号的一级小节（## 01 …），用来代替手写的「25 节速查」。
 * 只数 `## 数字`：文末「补充速查（不在原稿 25 节内）」这类附录标题不算一节。
 */
function countSections(file) {
  if (!existsSync(file)) return 0
  return (readFileSync(file, 'utf8').match(/^## \d/gm) ?? []).length
}

/** 读第一个 frontmatter 块里的 status */
function statusOf(file) {
  const text = readFileSync(file, 'utf8')
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!block) return null
  const line = block[1].match(/^status\s*:\s*(.+)$/m)
  return line ? line[1].trim().replace(/^["']|["']$/g, '') : null
}

/** 读 frontmatter 的 updated（没有就返回 null，不拿 mtime 顶替，免得每次同步都变） */
function updatedOf(file) {
  const text = readFileSync(file, 'utf8')
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!block) return null
  const line = block[1].match(/^updated\s*:\s*(.+)$/m)
  if (!line) return null
  const value = line[1].trim().replace(/^["']|["']$/g, '')
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

/** PTA 题解的验证状态：题面里的「我的状态」是同步快照，这里只做归并，不改题面 */
function readPta() {
  const ptaRoot = join(DOCS, 'c/pta')
  const files = listMd(ptaRoot).filter((file) => basename(file) !== 'index.md')
  const sets = new Map()
  let ac = 0
  let unsubmitted = 0
  let unknown = 0
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    const line = text.match(/我的状态\**\s*[：:]\s*([^\r\n]+)/)
    const raw = line ? line[1].trim() : ''
    const set = relative(ptaRoot, file).split(sep)[0]
    if (!sets.has(set)) sets.set(set, { name: set, total: 0, ac: 0, unsubmitted: 0, unknown: 0 })
    const row = sets.get(set)
    row.total += 1
    if (/已通过/.test(raw)) {
      row.ac += 1
      ac += 1
    } else if (/未提交/.test(raw)) {
      row.unsubmitted += 1
      unsubmitted += 1
    } else {
      row.unknown += 1
      unknown += 1
    }
  }
  return {
    total: files.length,
    ac,
    unsubmitted,
    unknown,
    // 快照取自「最近一次提交 docs/c/pta」的日期，避免用 mtime 让每次同步都把门禁弄红
    snapshot: gitDate('docs/c/pta'),
    sets: [...sets.values()].sort((a, b) => b.total - a.total)
  }
}

function gitDate(path) {
  const result = spawnSync('git', ['log', '-1', '--format=%cs', '--', path], { cwd: ROOT, encoding: 'utf8' })
  const out = (result.stdout ?? '').trim()
  return result.status === 0 && out ? out : 'unknown'
}

function readManifest(rel) {
  const file = join(DOCS, rel)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
}

/** 路由归一：/c/index 与 /c/ 视为同一页，末尾斜杠不参与比较 */
function normRoute(page) {
  const trimmed = page.replace(/\/index$/, '/').replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

/** backlinks.index 是「目标路由 → 谁链到它」，这里摊成「路由 → 入链总次数」 */
function inboundIndex(backlinks) {
  const map = new Map()
  for (const [page, entry] of Object.entries(backlinks?.index ?? {})) {
    const total = ['content', 'related'].reduce(
      (sum, kind) => sum + (entry?.[kind] ?? []).reduce((n, item) => n + (item.count ?? 0), 0),
      0
    )
    map.set(normRoute(page), total)
  }
  return map
}

function routeOf(file) {
  return normRoute('/' + relative(DOCS, file).split(sep).join('/').replace(/\.md$/, ''))
}

/**
 * 成熟度派生规则（只做排序信号，不写回 frontmatter）：
 * - 近 90 天更新过、且被 3 处以上引用 → evergreen
 * - 有入链，或近 180 天更新过 → growing
 * - 其余 → seedling
 * 这样「带 status 的 32 页」不再是唯一进度条，其余 519 页也有了可执行的补写顺序。
 */
function deriveStatus({ updated, inbound }) {
  const days = updated ? (Date.now() - new Date(updated).getTime()) / 86400000 : Number.POSITIVE_INFINITY
  if (days <= 90 && inbound >= 3) return 'evergreen'
  if (inbound >= 1 || days <= 180) return 'growing'
  return 'seedling'
}

function build() {
  const stm32 = readManifest('.vitepress/data/stm32-manifest.json')
  const stm32Chapters = (stm32?.parts ?? []).reduce((sum, part) => sum + (part.chapters?.length ?? 0), 0)
  const stm32Appendices = stm32?.appendices?.length ?? 0
  const scenes = readManifest('.vitepress/data/scenes.json')

  const maturityFiles = listMd(DOCS)
  const backlinks = readManifest('.vitepress/data/backlinks.json')
  const inbound = inboundIndex(backlinks)
  const counts = {
    pages: maturityFiles.length,
    withStatus: 0,
    seedling: 0,
    growing: 0,
    evergreen: 0,
    missing: 0,
    // 派生值只用来排「该补 status 的页面」队列，页面上展示的仍是作者声明的 status
    derived: { seedling: 0, growing: 0, evergreen: 0 },
    queue: []
  }
  for (const file of maturityFiles) {
    const declared = statusOf(file)
    if (declared) {
      counts.withStatus += 1
      if (declared in counts) counts[declared] += 1
      continue
    }
    counts.missing += 1
    const page = routeOf(file)
    const links = inbound.get(page) ?? 0
    const derived = deriveStatus({ updated: updatedOf(file), inbound: links })
    counts.derived[derived] += 1
    if (derived !== 'seedling' || links >= 3) counts.queue.push({ page, inbound: links, derived })
  }
  counts.queue.sort((a, b) => b.inbound - a.inbound)
  counts.queue = counts.queue.slice(0, 20)

  const publicImages = (dir) => {
    const abs = join(DOCS, 'public', dir)
    if (!existsSync(abs)) return 0
    const exts = ['.png', '.jpg', '.jpeg', '.webp', '.svg']
    return readdirSync(abs).filter((name) => exts.some((ext) => name.toLowerCase().endsWith(ext))).length
  }
  const publicPdf = (dir) => {
    const abs = join(DOCS, 'public', dir)
    if (!existsSync(abs)) return 0
    return readdirSync(abs).filter((name) => name.toLowerCase().endsWith('.pdf')).length
  }

  return {
    pta: readPta(),
    notes: { chapters: listMd(join(DOCS, 'c/notes')).filter((file) => /^ch\d+\.md$/.test(basename(file))).length },
    stm32: {
      chapters: stm32Chapters,
      parts: stm32?.parts?.length ?? 0,
      appendices: stm32Appendices,
      cheatsheets: countMd(join(DOCS, 'stm32/cheatsheets')),
      figures: existsSync(join(DOCS, 'public/figures'))
        ? readdirSync(join(DOCS, 'public/figures'), { recursive: true }).filter((name) => String(name).match(/\.(png|jpe?g|svg|webp)$/i)).length
        : 0,
      animations: scenes ? Object.keys(scenes).length : 0,
      quizzes: existsSync(join(DOCS, '.vitepress/data/quizzes'))
        ? readdirSync(join(DOCS, '.vitepress/data/quizzes')).filter((name) => name.endsWith('.json')).length
        : 0
    },
    english: {
      articles: countMd(join(DOCS, 'learn/english')),
      readings: countMd(join(DOCS, 'learn/english/vocabulary/reading'))
    },
    research: { notes: countMd(join(DOCS, 'research')) },
    projects: { archives: countMd(join(DOCS, 'projects')) },
    math: { pdfs: publicPdf('learn/mathematical-analysis') },
    linearAlgebra: {
      chapters: countMd(join(DOCS, 'learn/linear-algebra/chapters')),
      topics: countMd(join(DOCS, 'learn/linear-algebra/topics')),
      cheatsheetSections: countSections(join(DOCS, 'learn/linear-algebra/cheatsheet.md')),
      pdfs: publicPdf('learn/linear-algebra')
    },
    circuit: {
      chapters: countMd(join(DOCS, 'learn/circuit-programming/chapters')),
      figures: publicImages('learn/circuit-programming/figures'),
      sourcePages: 113
    },
    c: { topics: countMd(join(DOCS, 'c/topics')) },
    rc: { lectures: countMd(join(DOCS, 'rc-embedded/lectures')), examples: countMd(join(DOCS, 'rc-embedded/examples')) },
    knowledge: {
      topics: countMd(join(DOCS, 'knowledge/topics')),
      maps: countMd(join(DOCS, 'knowledge/maps')),
      concepts: countMd(join(DOCS, 'concepts'))
    },
    maturity: counts,
    site: { pages: listMd(DOCS).length, publicPages: countMd(join(DOCS, 'public'), { skipIndex: false }) }
  }
}

/** 只把标量摊平，数组（如 pta.sets）留给其它脚本读 */
function flatten(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) flatten(value, path, out)
    else if (typeof value === 'number' || typeof value === 'string') out[path] = value
  }
  return out
}

/** 正文里的 __KBSTAT:<key>__ 必须都能解析，否则页面会漏出占位符 */
function auditTokens(stats) {
  const flat = flatten(stats)
  const problems = []
  for (const file of listMd(DOCS)) {
    const text = readFileSync(file, 'utf8')
    for (const match of text.matchAll(/__KBSTAT:([A-Za-z0-9_.]+)__/g)) {
      if (!(match[1] in flat)) problems.push(`${relative(ROOT, file)}: 未知数据键 ${match[1]}`)
    }
  }
  return problems
}

const stats = build()
const serialized = `${JSON.stringify(stats, null, 2)}\n`
const tokenProblems = auditTokens(stats)
const checkOnly = process.argv.includes('--check')

/** 结构相等：按解析后的对象比，不按字节比 —— Windows 检出会把文件换成 CRLF，字节比较会误报 */
function sameJson(a, b) {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const keys = Object.keys(a)
  if (keys.length !== Object.keys(b).length) return false
  return keys.every((key) => sameJson(a[key], b[key]))
}

if (checkOnly) {
  const raw = existsSync(DATA) ? readFileSync(DATA, 'utf8') : ''
  let current = null
  try {
    current = raw.trim() ? JSON.parse(raw) : null
  } catch {
    current = null
  }
  const consistent = sameJson(current, stats)
  if (!consistent || tokenProblems.length) {
    if (!consistent) {
      console.log('[kb-stats] docs/.vitepress/data/site-stats.json 与正文派生结果不一致，请运行 npm run gen:stats')
      const before = flatten(current ?? {})
      for (const [key, value] of Object.entries(flatten(stats))) {
        const oldValue = before[key]
        if (!sameJson(oldValue, value)) console.log(`   ${key}: ${oldValue} → ${value}`)
      }
    }
    for (const problem of tokenProblems) console.log(`[kb-stats] ${problem}`)
    process.exitCode = 1
  } else {
    console.log(`[kb-stats] 数据一致（${Object.keys(flatten(stats)).length} 个字段）`)
  }
} else {
  writeFileSync(DATA, serialized)
  const pta = stats.pta
  console.log(`[kb-stats] 写入 ${relative(ROOT, DATA)}`)
  console.log(`   PTA ${pta.total} 题：已通过 ${pta.ac} · 未提交 ${pta.unsubmitted}· 快照 ${pta.snapshot}`)
  const m = stats.maturity
  console.log(`   成熟度：声明 ${m.withStatus}/${m.pages} 页 · 派生 growing ${m.derived.growing} / evergreen ${m.derived.evergreen} · 待补队列 ${m.queue.length}`)
  for (const problem of tokenProblems) console.log(`[kb-stats] ${problem}`)
  if (tokenProblems.length) process.exitCode = 1
}
