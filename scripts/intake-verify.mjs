#!/usr/bin/env node
/**
 * T3.4 知识接入自动验收。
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
 *   11. 公式渲染                 统计 KaTeX 及回退的 MathJax 公式，检查渲染错误
 *
 * 移动端实测走临时 HTTP 静态服务器（见 serveDist 的注释）：file:// 下 VitePress
 * 的绝对资源路径全部失效，样式表一张都加载不上，量出的是假溢出。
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
import { load } from 'cheerio'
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

/**
 * 起一个临时静态服务器托管 dist，用 http:// 访问页面。
 *
 * 为什么不能用 file://：VitePress 构建出的 html 里资源路径是绝对路径
 * （`<link href="/assets/style.xxx.css">`）。file:// 下 `/assets/...` 会被解析成
 * `C:\assets\...`，找不到文件，于是样式表一张都加载不上 —— 页面以「完全无样式」
 * 的裸 HTML 渲染，表格、代码块、公式全都撑破视口，量出几百 px 的假溢出。
 * 2026-12-17 的 305px 假故障就是这么来的。
 */
async function serveDist() {
  const http = await import('node:http')
  const fs = await import('node:fs')
  const path = await import('node:path')

  const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.ico': 'image/x-icon',
    '.pdf': 'application/pdf',
    '.txt': 'text/plain; charset=utf-8'
  }

  const server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])
    if (urlPath.endsWith('/')) urlPath += 'index.html'
    const file = path.join(DIST, urlPath)
    if (!file.startsWith(DIST)) {
      res.writeHead(403).end('forbidden')
      return
    }
    fs.readFile(file, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'content-type': 'text/plain' }).end('not found: ' + urlPath)
        return
      }
      res
        .writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
        .end(buf)
    })
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  return { server, origin: `http://127.0.0.1:${port}` }
}

async function checkMobile() {
  let playwright
  try {
    playwright = await import('playwright')
  } catch (err) {
    // 区分「真的没装」和「装了但解析不到」。全局包在 %APPDATA%\npm\node_modules，
    // Node 默认不搜全局根，靠 C:\Users\Rysta\node_modules\playwright 联接兜住；
    // 联接一旦丢失，报错是 ERR_MODULE_NOT_FOUND，但 playwright 其实装着。
    const isResolveFail = err?.code === 'ERR_MODULE_NOT_FOUND'
    const reason = isResolveFail
      ? 'playwright 已安装但模块解析失败（ERR_MODULE_NOT_FOUND）—— 检查 C:\\Users\\Rysta\\node_modules\\playwright 联接是否还在'
      : `playwright 加载失败: ${err?.message ?? err}`
    results.push({ label: '移动端页面', ok: true, skipped: true, output: `${reason}，跳过动态实测（静态 viewport 已检查）` })
    console.log(`⏭️  移动端页面（${reason}，跳过动态实测）`)
    return true
  }
  const chrome = await playwright.chromium.launch()
  const routes = ['/', '/knowledge/', '/c/notes/ch01.html', '/concepts/ring-buffer.html']
  const problems = []
  const { server, origin } = await serveDist()
  try {
    const page = await chrome.newPage({ viewport: { width: 390, height: 844 } })
    for (const route of routes) {
      const url = origin + (route.endsWith('/') ? route : route)
      await page.goto(url, { waitUntil: 'load' })
      // 等样式表真正生效：VitePress 首屏 hydration 后表格的 display:block 才落定
      await page.waitForTimeout(150)
      // 样式表一张都没加载 = 页面以无样式裸 HTML 渲染，量出来的是假溢出。
      // 直接判失败，别让「测的是没上装的页面」混进验收结论。
      const sheetCount = await page.evaluate(() => document.styleSheets.length)
      if (sheetCount === 0) {
        problems.push(`${route} 样式表未加载（0 个），页面渲染状态不可信`)
        continue
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (overflow > 1) problems.push(`${route} 横向溢出 ${overflow}px`)
    }
  } finally {
    await chrome.close()
    await new Promise((resolve) => server.close(resolve))
  }
  const ok = problems.length === 0
  results.push({ label: '移动端页面', ok, output: problems.join('；') || '390×844 无横向溢出' })
  console.log(`${ok ? '✅' : '❌'} 移动端页面（390×844）${ok ? '无横向溢出' : problems.join('；')}`)
  return ok
}

function checkMath() {
  const problems = []
  let formulas = 0
  for (const file of readdirSync(DIST, { recursive: true })) {
    if (!file.endsWith('.html')) continue
    const html = readFileSync(join(DIST, file), 'utf8')
    formulas += html.match(/<mjx-container\b|<span class="tex-formula"/g)?.length ?? 0
    if (!html.includes('data-mjx-error')) continue
    // SVG 与辅助 MathML 会重复标记同一错误，按外层容器计数。
    const errors = load(html)('mjx-container:has([data-mjx-error])')
    if (errors.length) problems.push(`${file}：${errors.length} 处`)
  }
  if (!formulas) problems.push('未找到任何 KaTeX 或 MathJax 公式')
  const ok = problems.length === 0
  const output = problems.join('；') || `${formulas} 个公式，0 处错误`
  results.push({ label: '公式渲染', ok, output })
  console.log(`[math] ${output}`)
  return ok
}

// 以读者看到的题集目录为准，不复用构建器内部的题目列表。
function checkReadingNavigation() {
  const problems = []
  const homeBytes = statSync(join(DIST, 'index.html')).size
  if (homeBytes > 100_000) problems.push(`首页 ${homeBytes} B，超过 100 KB`)
  const sidebar = path => {
    const doc = load(readFileSync(join(DIST, path), 'utf8'))
    return doc('.VPSidebar a').map((_, a) => decodeURI(a.attribs.href)).get()
  }
  const notes = join(DIST, 'c/notes')
  let maxNotes = 0
  for (const file of readdirSync(notes).filter(name => /^ch\d+\.html$/.test(name))) {
    const count = sidebar(`c/notes/${file}`).length
    maxNotes = Math.max(count, maxNotes)
    if (!count || count > 22) problems.push(`${file} 侧栏 ${count} 项`)
  }
  if (!maxNotes) problems.push('没有找到 C 笔记侧栏')

  const { pta } = JSON.parse(readFileSync(join(ROOT, 'docs/.vitepress/data/site-stats.json'), 'utf8'))
  const seen = new Set()
  let maxQuestions = 0
  for (const set of pta.sets) {
    const base = `/c/pta/${set.name}/`
    const doc = load(readFileSync(join(DIST, base, 'index.html'), 'utf8'))
    const groups = new Map()
    for (const link of doc('main .vp-doc table a[href]').toArray()) {
      const path = decodeURI(new URL(link.attribs.href, `https://site.test${base}`).pathname)
      if (!path.startsWith(base) || !path.endsWith('.html')) continue
      const group = path.slice(0, path.lastIndexOf('/'))
      if (!groups.has(group)) groups.set(group, [])
      groups.get(group).push(path)
    }
    for (const paths of groups.values()) {
      for (const [i, path] of paths.entries()) {
        if (seen.has(path)) problems.push(`目录重复：${path}`)
        seen.add(path)
        if (!existsSync(join(DIST, path))) {
          problems.push(`题解缺失：${path}`)
          continue
        }
        const links = sidebar(path)
        maxQuestions = Math.max(maxQuestions, links.length)
        const expected = paths.slice(Math.max(0, i - 2), i + 3)
        const actual = links.filter(href => href.endsWith('.html'))
        if (links.length > 7 || actual.length !== expected.length || actual.some((href, j) => href !== expected[j])) {
          problems.push(`邻题顺序或数量异常：${path}`)
        }
      }
    }
  }
  if (seen.size !== pta.total) problems.push(`目录 ${seen.size} 题，预期 ${pta.total} 题`)
  const ok = problems.length === 0
  const output = problems.join('；') || `首页 ${homeBytes} B，笔记侧栏最多 ${maxNotes} 项，${seen.size} 道题顺序一致，题解侧栏最多 ${maxQuestions} 项`
  results.push({ label: '首页与阅读导航', ok, output })
  console.log(`[navigation] ${output}`)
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
  ok = checkReadingNavigation() && ok
  ok = checkMath() && ok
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
