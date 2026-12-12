#!/usr/bin/env node
// @ts-check
/**
 * T3.1 元数据检查器：13 项检查（含 ADR-13 导入状态）+ 正反自测。
 * ADR-15 起新增第 14 项：路由归一化与 related 可解析性。
 *
 * 用法：
 *   node scripts/check-metadata.mjs            # 跑 14 项检查，失败退出 1
 *   node scripts/check-metadata.mjs --json     # 额外输出机器可读摘要
 *   node scripts/check-metadata.mjs --self-test # 正反测试（不依赖仓库外的夹具）
 *
 * 退出码：0 通过；1 检查失败；2 自测失败。
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  resolveRecords,
  EXCEPTIONS,
  REPO_ROOT,
  toRoute,
  normalizeRoute,
  inferPta,
  parseFrontmatter,
  listMarkdownFiles,
  diffRoutes
} from '../docs/.vitepress/data/metadata.mjs'
import {
  DOMAINS,
  CONTENT_TYPES,
  STATUSES,
  KNOWLEDGE_PAGE_TYPES,
  KNOWLEDGE_DIRS,
  TYPE_LABELS,
  isContentType,
  isDomain,
  isStatus,
  validateDescription,
  validateMetadataFields,
  validateRecordShape
} from '../docs/.vitepress/data/taxonomy.mjs'

/** @type {Record<number, string>} */
const CHECK_NAMES = {
  1: 'frontmatter 格式合法性',
  2: 'type 枚举',
  3: 'domain 枚举',
  4: 'status 枚举',
  5: '必填字段完整性',
  6: 'description 合法性',
  7: 'PTA 路径推断',
  8: 'manifest 覆盖完整性',
  9: 'manifest 与解析结果一致',
  10: '统一记录结构',
  11: '重复记录',
  12: '未知或不支持的元数据',
  13: 'STM32 manifest 导入状态（ADR-13）',
  14: '路由归一化与 related 可解析（ADR-15）'
}

const EXPECTED = {
  manifestEntries: 53,
  manifestChapters: 47,
  manifestAppendices: 6,
  ptaIndex: 3,
  ptaQuiz: 343,
  exceptions: 11,
  importStatusCount: 53,
  importStatuses: ['planned']
}

/**
 * ADR-13：manifest.status 是来源专有的导入/规划状态，与知识成熟度（第 4 项）分离。
 * 这里显式声明允许集合，未知值/缺失值都必须报错，不静默忽略。
 */
const IMPORT_STATUS = {
  file: 'docs/.vitepress/data/stm32-manifest.json',
  allowed: EXPECTED.importStatuses,
  expectedCount: EXPECTED.importStatusCount
}

function printHeader(text) {
  console.log('\n=== ' + text + ' ===')
}

/** @param {{ records: any[], issues: any[], stats: any }} result */
function summarize(result) {
  /** @type {Map<number, number>} */
  const counts = new Map()
  for (const issue of result.issues) counts.set(issue.check, (counts.get(issue.check) ?? 0) + 1)
  return counts
}

/** @param {any} result */
function report(result) {
  const counts = summarize(result)
  printHeader('元数据检查结果')
  console.log(
    `扫描 ${result.stats.mdFiles} 个 md：${result.stats.classified} 条内容记录 + ${result.stats.exceptions} 条例外` +
      `（frontmatter ${result.stats.bySource.frontmatter} / pta ${result.stats.bySource.pta} / stm32 ${result.stats.bySource.stm32}）`
  )
  const rows = []
  for (let check = 1; check <= 14; check++) {
    const errors = result.issues.filter((issue) => issue.check === check)
    rows.push({ 检查: `${check}. ${CHECK_NAMES[check]}`, 问题: errors.length })
  }
  console.table(rows)

  const failures = result.issues
  if (failures.length === 0) {
    console.log('\n全部 14 项检查通过。')
  } else {
    console.log(`\n发现 ${failures.length} 个问题：`)
    for (const issue of failures.slice(0, 80)) {
      console.log(`  [${issue.check}] ${issue.file}: ${issue.message}`)
    }
    if (failures.length > 80) console.log(`  … 另有 ${failures.length - 80} 条，见 --json 输出`)
  }
  return counts
}

/**
 * ADR-13：校验 manifest 导入状态条目（纯函数，第 13 项与自测共用）。
 * 规则：条目数必须等于已确认数量；每条必须有非空 status；status 必须在允许集合内。
 *
 * @param {{ file: string, status?: unknown }[]} entries
 * @param {{ allowed?: readonly string[], expectedCount?: number, sourceFile?: string }} [options]
 * @returns {{ check: number, file: string, message: string }[]}
 */
function validateImportStatusEntries(entries, options = {}) {
  const allowed = options.allowed ?? IMPORT_STATUS.allowed
  const expectedCount = options.expectedCount ?? IMPORT_STATUS.expectedCount
  const sourceFile = options.sourceFile ?? IMPORT_STATUS.file
  const issues = []
  if (!Array.isArray(entries) || entries.length !== expectedCount) {
    issues.push({
      check: 13,
      file: sourceFile,
      message: `导入状态条目应为 ${expectedCount} 条，实际 ${Array.isArray(entries) ? entries.length : '非数组'}`
    })
  }
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (typeof entry.status !== 'string' || entry.status.trim() === '') {
      issues.push({ check: 13, file: sourceFile, message: `${entry.file} 缺少导入状态 status（ADR-13 要求缺失即报错）` })
      continue
    }
    if (!allowed.includes(entry.status)) {
      issues.push({
        check: 13,
        file: sourceFile,
        message: `${entry.file} 的导入状态 ${entry.status} 不在允许集合 ${allowed.join(' / ')} 内（ADR-13）`
      })
    }
  }
  return issues
}

/**
 * ADR-13 / ADR-14：独立直读 manifest 原始 JSON，只取导入状态相关字段，
 * 不经 metadata.mjs 的解析层，作为第 13 项的独立计算路径。
 *
 * @param {string} root
 * @returns {{ entries: { file: string, status?: unknown }[], readError: string | null }}
 */
function readManifestImportStatuses(root) {
  const abs = path.resolve(root, IMPORT_STATUS.file)
  /** @type {{ file: string, status?: unknown }[]} */
  const entries = []
  try {
    const raw = JSON.parse(fs.readFileSync(abs, 'utf8'))
    for (const part of raw.parts ?? []) {
      for (const chapter of part.chapters ?? []) entries.push({ file: chapter.file, status: chapter.status })
    }
    for (const appendix of raw.appendices ?? []) entries.push({ file: appendix.file, status: appendix.status })
    return { entries, readError: null }
  } catch (error) {
    return { entries, readError: `读取 ${IMPORT_STATUS.file} 失败：${error instanceof Error ? error.message : String(error)}` }
  }
}

/**
 * ADR-15：路由比较键——忽略尾斜杠差异（`/stm32` 与 `/stm32/` 指向同一目录页）。
 * 展示与生成仍使用带尾斜杠的规范形式。
 *
 * @param {string} route
 * @returns {string}
 */
function routeKey(route) {
  const normalized = normalizeRoute(String(route))
  if (normalized === '/') return '/'
  return normalized.replace(/\/$/, '')
}

/**
 * ADR-15：路由归一化检查（第 14 项）。
 * 1) 每条记录的路由必须等于 `toRoute(file)`；
 * 2) 目录 `index.md` 的路由必须以 `/` 结尾，普通文件页不得以 `/` 结尾；
 * 3) 不得再出现 `/index` 别名；
 * 4) `concept / topic / moc` 必须落在 ADR-15 的目录里；
 * 5) 所有 `related` 必须是站内绝对路由，且能解析到已存在页面（允许尾斜杠差异与锚点）。
 *
 * @param {any} result
 * @param {string} root
 * @returns {{ check: number, file: string, message: string }[]}
 */
function checkRouteNormalization(result, root) {
  const issues = [
    /** @type {{ check: number, file: string, message: string }[]} */
  ]
  /** @type {Set<string>} */
  const keys = new Set(result.records.map((record) => routeKey(record.route)))

  for (const record of result.records) {
    const expected = toRoute(record.file)
    if (record.route !== expected) {
      issues.push({ check: 14, file: record.file, message: `路由 ${record.route} 与文件推导 ${expected} 不一致（ADR-15）` })
    }
    const isIndex = record.file.endsWith('/index.md')
    if (isIndex && !record.route.endsWith('/')) {
      issues.push({ check: 14, file: record.file, message: `目录 index 页路由必须以 / 结尾：${record.route}（ADR-15）` })
    }
    if (!isIndex && record.route.length > 1 && record.route.endsWith('/')) {
      issues.push({ check: 14, file: record.file, message: `普通文件页路由不应以 / 结尾：${record.route}（ADR-15）` })
    }
    if (/\/index$/.test(record.route)) {
      issues.push({ check: 14, file: record.file, message: `路由不得使用 /index 别名：${record.route}（ADR-15）` })
    }
    if (KNOWLEDGE_PAGE_TYPES.includes(record.type) && !record.file.startsWith(KNOWLEDGE_DIRS[record.type])) {
      issues.push({
        check: 14,
        file: record.file,
        message: `${record.type} 页面必须位于 ${KNOWLEDGE_DIRS[record.type]}（ADR-15）`
      })
    }
  }

  const docsRoot = path.join(root, 'docs')
  for (const file of listMarkdownFiles(docsRoot)) {
    const parsed = parseFrontmatter(fs.readFileSync(path.join(root, file), 'utf8'))
    const related = parsed.data?.related
    if (!Array.isArray(related)) continue
    for (const link of related) {
      if (typeof link !== 'string' || link.trim() === '') {
        issues.push({ check: 14, file, message: 'related 里有空链接（ADR-15）' })
        continue
      }
      if (!link.startsWith('/')) {
        issues.push({ check: 14, file, message: `related 必须是站内绝对路由：${link}（ADR-15）` })
        continue
      }
      if (/\/index(#|$)/.test(link)) {
        issues.push({ check: 14, file, message: `related 不得使用 /index 别名：${link}（ADR-15）` })
      }
      if (!keys.has(routeKey(link))) {
        issues.push({ check: 14, file, message: `related 指向不存在的路由：${link}（ADR-15）` })
      }
    }
  }

  return issues
}

/**
 * 13 项检查中依赖全局统计/交叉验证的部分（结构性问题由 resolveRecords 产出）。
 *
 * @param {any} result
 * @param {any[]} issues 追加的全局问题
 */
function globalChecks(result, issues) {
  const { stats } = result
  // 7. PTA 推断
  if (stats.ptaIndex !== EXPECTED.ptaIndex) {
    issues.push({ check: 7, file: 'docs/c/pta', message: `题集总览应为 ${EXPECTED.ptaIndex}，实际 ${stats.ptaIndex}` })
  }
  if (stats.ptaQuiz !== EXPECTED.ptaQuiz) {
    issues.push({ check: 7, file: 'docs/c/pta', message: `题解应为 ${EXPECTED.ptaQuiz}，实际 ${stats.ptaQuiz}` })
  }
  // 8. manifest 覆盖
  if (stats.manifestEntries !== EXPECTED.manifestEntries) {
    issues.push({ check: 8, file: 'docs/.vitepress/data/stm32-manifest.json', message: `manifest 条目应为 ${EXPECTED.manifestEntries}，实际 ${stats.manifestEntries}` })
  }
  // 12. 例外清单稳定（数量与文件存在性已在解析层检查）
  if (stats.exceptions !== EXPECTED.exceptions) {
    issues.push({ check: 12, file: 'docs', message: `例外页数量应为 ${EXPECTED.exceptions}，实际 ${stats.exceptions}（清单过期或新页面未归类）` })
  }
}

/**
 * 正反自测：不依赖仓库外的夹具，覆盖解析器、枚举、推断与 diff。
 *
 * @returns {string[]} 失败项
 */
function selfTest() {
  /** @type {string[]} */
  const failures = []
  /** @param {string} name @param {boolean} ok @param {string} [detail] */
  const expect = (name, ok, detail = '') => {
    if (!ok) failures.push(`${name}${detail ? '：' + detail : ''}`)
  }

  // 解析器：正向
  const good = parseFrontmatter('---\ntitle: 测试\ntype: note\ndomain: learn\ntags: [a, "b, c"]\ndescription: "一句中文描述"\n---\n\n# 正文\n')
  expect('解析：正向无错误', good.errors.length === 0, good.errors.join('；'))
  expect('解析：标量', good.data.type === 'note')
  expect('解析：行内数组引号', Array.isArray(good.data.tags) && good.data.tags.length === 2 && good.data.tags[1] === 'b, c')
  expect('解析：CRLF+BOM', parseFrontmatter('\uFEFF---\r\ntype: note\r\ndomain: learn\r\n---\r\n').errors.length === 0)
  const blockList = parseFrontmatter('---\nrelated:\n  - /a\n  - /b\n---\n')
  expect('解析：块数组', Array.isArray(blockList.data.related) && blockList.data.related.length === 2)
  const comment = parseFrontmatter('---\ntype: note # 体裁\n---\n')
  expect('解析：行尾注释', comment.data.type === 'note')

  // 解析器：反向
  expect('解析：未闭合 frontmatter', parseFrontmatter('---\ntype: note\n').errors.length > 0)
  expect('解析：重复键', parseFrontmatter('---\ntype: note\ntype: quiz\n---\n').errors.some((e) => e.includes('重复键')))
  expect('解析：引号未闭合', parseFrontmatter('---\ntitle: "abc\n---\n').errors.some((e) => e.includes('引号未闭合')))
  expect('解析：tab 缩进', parseFrontmatter('---\n\ttype: note\n---\n').errors.length > 0)
  expect('解析：非法行', parseFrontmatter('---\n没有冒号\n---\n').errors.length > 0)

  // 枚举与字段
  expect('枚举：合法 type', isContentType('note') && !isContentType('Note'))
  expect('枚举：合法 domain', isDomain('learn') && !isDomain('Learn'))
  expect('枚举：合法 status', isStatus('growing') && !isStatus('stable'))
  expect('字段：未知键', validateMetadataFields({ type: 'note', domain: 'learn', foo: 'x' }).some((e) => e.includes('未知')))
  expect('字段：禁止键', validateMetadataFields({ type: 'note', domain: 'learn', category: 'x' }).some((e) => e.includes('禁止')))
  expect('字段：visibility 拦截', validateMetadataFields({ visibility: 'private' }).some((e) => e.includes('visibility')))
  expect('字段：坏枚举', validateMetadataFields({ type: 'notes', domain: 'learn' }).some((e) => e.includes('type 非法')))
  expect('字段：坏日期', validateMetadataFields({ type: 'note', domain: 'learn', created: '2026/01/01' }).some((e) => e.includes('YYYY-MM-DD')))
  expect(
    '字段：论文书目字段合法',
    validateMetadataFields({ type: 'paper-note', domain: 'research', authors: ['He K.'], venue: 'CVPR', year: '2016' }).length === 0
  )
  expect('字段：year 非法', validateMetadataFields({ type: 'paper-note', domain: 'research', year: '16' }).some((e) => e.includes('year')))
  expect('字段：authors 非数组', validateMetadataFields({ type: 'paper-note', domain: 'research', authors: 'He K.' }).some((e) => e.includes('authors')))
  expect('description：过短', !validateDescription('短').ok)
  expect('description：过长', !validateDescription('长'.repeat(121)).ok)
  expect('description：含标签', !validateDescription('含 <b> 标签的摘要').ok)
  expect('description：合法', validateDescription('从地址模型出发，讲清指针与数组的关系。').ok)

  // PTA 推断
  expect('PTA：题集总览', inferPta('docs/c/pta/2026新增作业集/index.md')?.type === 'index')
  expect('PTA：题解', inferPta('docs/c/pta/数据结构实验指导C语言版/编程题/练习3-3-简单计算器.md')?.type === 'quiz')
  expect('PTA：非 PTA 路径', inferPta('docs/c/notes/ch01.md') === null)

  // 路由
  expect('路由：首页', toRoute('docs/index.md') === '/')
  expect('路由：嵌套', toRoute('docs/c/notes/ch01.md') === '/c/notes/ch01')
  expect('路由：目录 index 尾斜杠', toRoute('docs/c/index.md') === '/c/' && toRoute('docs/rc-embedded/index.md') === '/rc-embedded/')
  expect('路由：/index 别名归一', normalizeRoute('/c/index') === '/c/' && normalizeRoute('/stm32/index') === '/stm32/' && normalizeRoute('/index') === '/')
  expect('路由：去查询与锚点', normalizeRoute('/stm32/#x?y=1') === '/stm32/')
  expect('路由：目录尾斜杠等价', routeKey('/stm32') === routeKey('/stm32/') && routeKey('/c/index') === routeKey('/c/'))
  expect('路由：文件页保持无尾斜杠', toRoute('docs/rc-embedded/examples/perfect-serial.md') === '/rc-embedded/examples/perfect-serial')

  // ADR-15：知识类型枚举与目录
  expect('枚举：新类型合法', ['concept', 'topic', 'moc'].every((t) => isContentType(t)) && CONTENT_TYPES.length === 14)
  expect('枚举：新类型近似串非法', !isContentType('conceptx') && !isContentType('Concept'))
  expect('枚举：新类型进入 TYPE_LABELS', ['concept', 'topic', 'moc'].every((t) => Boolean(TYPE_LABELS[t])))
  expect('目录：知识页目录约定', KNOWLEDGE_DIRS.concept === 'docs/concepts/' && KNOWLEDGE_DIRS.topic === 'docs/knowledge/topics/' && KNOWLEDGE_DIRS.moc === 'docs/knowledge/maps/')
  expect(
    '字段：新类型缺 domain 报错',
    validateRecordShape({ route: '/concepts/x', file: 'docs/concepts/x.md', source: 'frontmatter', type: 'concept' }).some((e) => e.includes('domain'))
  )
  expect(
    '字段：新类型非法 domain 报错',
    validateMetadataFields({ type: 'topic', domain: 'Learn' }).some((e) => e.includes('domain 非法'))
  )

  // URL diff
  const diff = diffRoutes(['/a', '/b'], ['/a', '/c'])
  expect('URL diff', diff.added.length === 1 && diff.added[0] === '/b' && diff.removed[0] === '/c')

  // 第 13 项：manifest 导入状态（ADR-13）
  const validImportStatuses = Array.from({ length: 53 }, (_, index) => ({ file: `part/${index}.md`, status: 'planned' }))
  expect('导入状态：53 条 planned 通过', validateImportStatusEntries(validImportStatuses).length === 0)
  expect(
    '导入状态：未知值报错',
    validateImportStatusEntries(validImportStatuses.map((entry, index) => (index === 0 ? { ...entry, status: 'stable' } : entry))).some((issue) =>
      issue.message.includes('不在允许集合')
    )
  )
  expect(
    '导入状态：缺失报错',
    validateImportStatusEntries(validImportStatuses.map((entry, index) => (index === 0 ? { file: entry.file } : entry))).some((issue) =>
      issue.message.includes('缺少导入状态')
    )
  )
  expect(
    '导入状态：空字符串报错',
    validateImportStatusEntries(validImportStatuses.map((entry, index) => (index === 0 ? { ...entry, status: '  ' } : entry))).some((issue) =>
      issue.message.includes('缺少导入状态')
    )
  )
  expect(
    '导入状态：条目数不符报错',
    validateImportStatusEntries(validImportStatuses.slice(0, 52)).some((issue) => issue.message.includes('应为 53 条'))
  )
  expect(
    '导入状态：planned 不进入成熟度枚举',
    !isStatus('planned') && validateImportStatusEntries(validImportStatuses).length === 0
  )

  return failures
}

/** @param {{ check: number, file: string, message: string }[]} issues */
function selfTestResult(issues) {
  printHeader('正反自测')
  if (issues.length === 0) {
    console.log('自测通过：解析器 / 枚举 / description / PTA 推断 / 路由归一化 / URL diff / manifest 导入状态（ADR-13）/ 知识类型目录（ADR-15）的 45+ 个断言全部成立。')
    return 0
  }
  console.log(`自测失败 ${issues.length} 项：`)
  for (const item of issues) console.log('  - ' + (typeof item === 'string' ? item : item.message))
  return 2
}

function run() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) {
    const failures = selfTest().map((message, index) => ({ check: index + 1, file: 'self-test', message }))
    const code = selfTestResult(failures)
    if (code !== 0) process.exit(code)
  }

  const result = resolveRecords({ root: REPO_ROOT })
  /** @type {any[]} */
  const globalIssues = []
  // ADR-13：导入状态独立校验（直读 manifest 原始 JSON，与第 4 项知识成熟度分开报告）
  const importStatus = readManifestImportStatuses(REPO_ROOT)
  /** @type {{ check: number, file: string, message: string }[]} */
  const importStatusIssues = importStatus.readError
    ? [{ check: 13, file: IMPORT_STATUS.file, message: importStatus.readError }]
    : validateImportStatusEntries(importStatus.entries)
  globalIssues.push(...importStatusIssues)
  // ADR-15：路由归一化 + related 可解析（第 14 项，独立计算路径）
  globalIssues.push(...checkRouteNormalization(result, REPO_ROOT))
  globalChecks(result, globalIssues)
  result.issues.push(...globalIssues)

  const counts = report(result)
  printHeader('STM32 导入状态（ADR-13，独立于知识成熟度）')
  console.log(
    `直读 ${IMPORT_STATUS.file}：${importStatus.entries.length} 条；允许值 ${IMPORT_STATUS.allowed.join(' / ')}；问题 ${importStatusIssues.length} 条`
  )
  console.log('说明：第 4 项校验知识成熟度（taxonomy seedling/growing/evergreen），第 13 项校验导入状态，两者不互相映射。')
  let total = 0
  for (const n of counts.values()) total += n
  total += globalIssues.length

  if (args.includes('--json')) {
    const outDir = path.join(REPO_ROOT, '_tmp', 't3')
    fs.mkdirSync(outDir, { recursive: true })
    const summary = {
      schema: 'T3.2',
      generatedAt: new Date().toISOString(),
      stats: result.stats,
      expected: EXPECTED,
      importStatus: {
        source: IMPORT_STATUS.file,
        count: importStatus.entries.length,
        allowed: IMPORT_STATUS.allowed,
        issues: importStatusIssues.length
      },
      counts: Object.fromEntries([...counts.entries()].sort((a, b) => a[0] - b[0])),
      issues: result.issues
    }
    fs.writeFileSync(path.join(outDir, 'metadata-report.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8')
    console.log('\njson 摘要写入 _tmp/t3/metadata-report.json')
  }

  if (total > 0) process.exit(1)
  console.log('check:metadata 通过。')
}

run()
