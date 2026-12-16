#!/usr/bin/env node
/**
 * T3.4 知识接入自动验收（一条命令跑完 6 项）。
 *
 *   1. VitePress 构建            npm run build:docs
 *   2. 元数据                    npm run check:metadata
 *   3. 反向链接数据              npm run check:backlinks（字节比对）
 *   4. 链接与锚点                node scripts/check-links.mjs
 *   5. 重复 Topic/Concept        knowledge-intake 的 audit（--audit 同源逻辑）
 *   6. 本地搜索索引              dist 里的 localSearchIndex 完整性
 *   7. 代码围栏语言标记          与 kb-codelang.mjs 同源判定，还有待改的围栏就失败
 *   8. 移动端 viewport 标记      build 出的 html 都要带 viewport meta
 *   9. 仓库卫生                  content/pta 源头在不在；单文件 > 10 MB 警告、> 90 MB 失败
 *   10. 移动端实测（可选）       --mobile 且装了 playwright 时用 390×844 实测横向溢出
 *
 * 用法：
 *   node scripts/intake-verify.mjs            # 全量（含构建，约 1 分钟）
 *   node scripts/intake-verify.mjs --no-build # 复用最近一次 dist
 *   node scripts/intake-verify.mjs --mobile   # 额外做移动端视口实测
 */

import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadContext, scanDuplicates } from './knowledge-intake.mjs'
import { checkCodeFences } from './kb-codelang.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'docs/.vitepress/dist')
const args = new Set(process.argv.slice(2))
const results = []

/** 代码围栏语言标记：与 kb-codelang.mjs 同一套判定，只读比对，不写盘 */
function checkCodeFencesGate() {
  const startedAt = Date.now()
  const { totals, changed, pending } = checkCodeFences()
  const ok = pending === 0
  results.push({
    label: '代码围栏语言标记',
    ok,
    ms: Date.now() - startedAt,
    output: ok
      ? ''
      : `${changed
          .map((item) => `${item.file}：补 c=${item.c} text=${item.text} 间距=${item.spacing}`)
          .join('\n')}\n请运行 node scripts/kb-codelang.mjs --write 修正`
  })
  if (ok) {
    console.log(`✅ 代码围栏语言标记（${totals.kept} 个围栏已有语言，0 待修）`)
  } else {
    console.log(`❌ 代码围栏语言标记（${pending} 处待修）`)
    for (const item of changed) {
      console.log(`   ${item.file}：补 c=${item.c} text=${item.text} 间距=${item.spacing}`)
    }
  }
  return ok
}

function run(label, command, commandArgs) {
  const startedAt = Date.now()
  const result = spawnSync(command, commandArgs, {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 15 * 60 * 1000
  })
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()
  const ok = result.status === 0
  results.push({ label, ok, ms: Date.now() - startedAt, output: ok ? '' : output.split('\n').slice(-12).join('\n') })
  console.log(`${ok ? '✅' : '❌'} ${label}${ok ? '' : '（失败）'}`)
  if (!ok) console.log(output.split('\n').slice(-12).map((line) => `   ${line}`).join('\n'))
  return ok
}

function checkSearchIndex() {
  const assets = join(DIST, 'assets/chunks')
  if (!existsSync(assets)) {
    results.push({ label: '搜索索引', ok: false, output: 'dist/assets/chunks 不存在，先构建' })
    console.log('❌ 搜索索引')
    return false
  }
  const chunk = readdirSync(assets).find((name) => name.startsWith('@localSearchIndex'))
  if (!chunk) {
    results.push({ label: '搜索索引', ok: false, output: '未找到 localSearchIndex 产物' })
    console.log('❌ 搜索索引')
    return false
  }
  const source = readFileSync(join(assets, chunk), 'utf8')
  const match = source.match(/=\s*"((?:[^"\\]|\\.)*)"/)
  if (!match) {
    results.push({ label: '搜索索引', ok: false, output: '无法解析索引 JSON' })
    console.log('❌ 搜索索引')
    return false
  }
  const index = JSON.parse(JSON.parse(`"${match[1]}"`))
  const routesList = Object.values(index.documentIds ?? {})
  const problems = []
  if (!index.documentCount || index.documentCount < 100) problems.push(`documentCount=${index.documentCount} 过低`)
  const bad = routesList.filter((route) => typeof route !== 'string' || !route.startsWith('/') || route.includes('.md'))
  if (bad.length) problems.push(`${bad.length} 条索引目标不是站内路由（如 ${bad[0]}）`)
  const routes = new Set(routesList.map((route) => String(route).split('#')[0]))
  const backlinksPath = join(ROOT, 'docs/.vitepress/data/backlinks.json')
  if (existsSync(backlinksPath)) {
    const backlinks = JSON.parse(readFileSync(backlinksPath, 'utf8'))
    const pages = Object.keys(backlinks.pages ?? {})
    const missing = pages.filter((route) => !routes.has(route) && !routes.has(`${route.replace(/\/$/, '')}.html`))
    if (missing.length) problems.push(`${missing.length} 个页面没有索引条目（如 ${missing[0]}）`)
  }
  if (problems.length) {
    results.push({ label: '搜索索引', ok: false, output: problems.join('；') })
    console.log(`❌ 搜索索引（${problems.join('；')}）`)
    return false
  }
  results.push({ label: '搜索索引', ok: true, output: `${routesList.length} 条` })
  console.log(`✅ 搜索索引（${routesList.length} 条 / ${routes.size} 个路由）`)
  return true
}

async function checkDuplicates() {
  const context = await loadContext()
  const pairs = scanDuplicates(context)
  const topics = context.knowledge.filter((node) => node.type === 'topic')
  const concepts = context.knowledge.filter((node) => node.type === 'concept')
  const ok = pairs.length === 0
  results.push({
    label: '重复 Topic/Concept',
    ok,
    output: ok ? `Topic ${topics.length} · Concept ${concepts.length}` : pairs.map((pair) => `${pair.a.route} ↔ ${pair.b.route}`).join('；')
  })
  console.log(`${ok ? '✅' : '❌'} 重复 Topic/Concept（Topic ${topics.length} · Concept ${concepts.length} · 重复 ${pairs.length}）`)
  return ok
}

async function checkMobile() {
  let playwright
  try {
    playwright = await import('playwright')
  } catch {
    results.push({ label: '移动端页面', ok: true, skipped: true, output: '未安装 playwright，跳过动态实测（静态 viewport 已检查）' })
    console.log('⏭️  移动端页面（未安装 playwright，跳过动态实测）')
    return true
  }
  const chrome = await playwright.chromium.launch()
  const routes = ['/', '/knowledge/', '/c/notes/ch01.html', '/concepts/ring-buffer.html']
  const problems = []
  try {
    const page = await chrome.newPage({ viewport: { width: 390, height: 844 } })
    for (const route of routes) {
      await page.goto(`file://${join(DIST, route.endsWith('.html') ? route : `${route.replace(/^\//, '')}index.html`)}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (overflow > 1) problems.push(`${route} 横向溢出 ${overflow}px`)
    }
  } finally {
    await chrome.close()
  }
  const ok = problems.length === 0
  results.push({ label: '移动端页面', ok, output: problems.join('；') || '390×844 无横向溢出' })
  console.log(`${ok ? '✅' : '❌'} 移动端页面（390×844）${ok ? '无横向溢出' : problems.join('；')}`)
  return ok
}

function checkViewportMeta() {
  const pages = ['index.html', 'knowledge/index.html', 'c/notes/ch01.html', 'concepts/ring-buffer.html']
  const missing = pages.filter((page) => {
    const file = join(DIST, page)
    return !existsSync(file) || !/name="viewport"/.test(readFileSync(file, 'utf8'))
  })
  results.push({ label: '移动端 viewport 标记', ok: missing.length === 0, output: missing.join('、') })
  console.log(`${missing.length ? '❌' : '✅'} 移动端 viewport 标记`)
  return missing.length === 0
}

/**
 * 仓库卫生：题解内容源头 + 单个文件体积。
 * content/pta 是 docs/c/pta 的内容源头，丢了它等于站点内容的唯一正本丢了（派生目录随时可重建）。
 * 体积两道线：> 10 MB 提示（GitHub 建议单文件别太大），> 90 MB 直接失败（GitHub 硬上限 100 MB，留余量）。
 */
function checkRepoHygiene() {
  const problems = []
  const notes = []
  const ptaRoot = join(ROOT, 'content/pta')
  let ptaMd = 0
  if (!existsSync(ptaRoot)) {
    problems.push('content/pta 不存在（题解内容源头缺失）')
  } else {
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else if (entry.name.endsWith('.md')) ptaMd += 1
      }
    }
    walk(ptaRoot)
    if (ptaMd < 100) problems.push(`content/pta 只有 ${ptaMd} 篇 md，明显少于应有的 352 篇`)
  }

  const SKIP = new Set(['.git', 'node_modules', 'dist', 'cache', '.playwright-cli'])
  const heavy = []
  const walkSize = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP.has(entry.name)) continue
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walkSize(full)
      else if (entry.isFile()) {
        const mb = statSync(full).size / 1024 / 1024
        if (mb > 10) heavy.push({ file: full.slice(ROOT.length).replace(/\\/g, '/'), mb: Math.round(mb * 100) / 100 })
      }
    }
  }
  walkSize(ROOT)
  heavy.sort((a, b) => b.mb - a.mb)
  for (const item of heavy) {
    if (item.mb > 90) problems.push(`${item.file} 有 ${item.mb} MB，超过 GitHub 单文件上限`)
    else notes.push(`${item.file} ${item.mb} MB`)
  }

  const ok = problems.length === 0
  const output = problems.length
    ? problems.join('；')
    : `${ptaMd} 篇题解源头就位${notes.length ? `；大文件 ${notes.length} 个（提示，不阻断）：${notes.join('、')}` : ''}`
  results.push({ label: '仓库卫生', ok, output })
  console.log(`${ok ? '✅' : '❌'} 仓库卫生 — ${output}`)
  return ok
}

async function main() {
  console.log(`[verify] 验收开始 · ${new Date().toLocaleString('zh-CN', { hour12: false })}`)
  const skipBuild = args.has('--no-build')
  let ok = true
  if (!skipBuild) {
    ok = run('站点数据生成', process.execPath, ['scripts/kb-stats.mjs']) && ok
    ok = run('VitePress 构建', process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'build', 'docs']) && ok
  }
  ok = run('站点数据一致', process.execPath, ['scripts/kb-stats.mjs', '--check']) && ok
  ok = run('元数据', process.execPath, ['scripts/check-metadata.mjs']) && ok
  ok = run('反向链接数据', process.execPath, ['scripts/check-backlinks.mjs']) && ok
  ok = run('链接与锚点', process.execPath, ['scripts/check-links.mjs']) && ok
  ok = (await checkDuplicates()) && ok
  ok = checkSearchIndex() && ok
  ok = checkCodeFencesGate() && ok
  ok = checkViewportMeta() && ok
  ok = checkRepoHygiene() && ok
  ok = (await checkMobile()) && ok

  const report = { ok, checkedAt: new Date().toISOString(), results }
  const out = join(ROOT, '_tmp/intake/verify.json')
  try {
    writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`)
  } catch {
    /* 报告写不进去不影响验收结论 */
  }
  console.log(`[verify] ${ok ? '全部通过' : '存在失败项'} · 报告 ${out}`)
  if (!ok) process.exitCode = 1
}

main()
