// 把上游 zhuguang-ZFG/STM32 的正文导入 c-kb（docs/stm32/）。
//
// 用法（在 c-kb 根目录）：
//   node tools/import-stm32.mjs <上游仓库根的 docs 目录> [--dry]
//
// 做的事：
//   1) 10 个内容目录的 .md → docs/stm32/<同名相对路径>
//   2) cheatsheets/*.md → docs/stm32/cheatsheets/
//   3) 把正文里的相对 .md 链接改写成 /stm32/ 绝对路由
//      （上游是 docs/<卷>/x.md，我们多套一层 /stm32/，../v1-drivers/... 会指错）
//   4) 指向仓库其他目录（labs/、.claude/ 等）的链接改成上游 GitHub 地址
//   5) 修掉会让 markdown-it-attrs 吃掉花括号的那个标题
// 幂等：重复执行结果一致。
import fs from 'node:fs'
import path from 'node:path'

const [, , SRC_DOCS, ...flags] = process.argv
if (!SRC_DOCS) {
  console.error('usage: node tools/import-stm32.mjs <上游 docs 目录> [--dry]')
  process.exit(2)
}
const DRY = flags.includes('--dry')
const KB = process.cwd()
const DEST = path.join(KB, 'docs', 'stm32')
const UPSTREAM_BLOB = 'https://github.com/zhuguang-ZFG/STM32/blob/main/'

const CONTENT_DIRS = [
  'onramp', 'v0-foundations', 'v1-drivers', 'v2-reliability', 'v3-rtos',
  'v4-platforms', 'v5-motion', 'v6-labs-projects', 'v7-delivery', 'appendix'
]

/** 上游 docs/ 里的相对路径 → 站点路由（不含 /stm32 前缀） */
function toRoute(relFromDocs) {
  let r = relFromDocs.replace(/\\/g, '/')
  r = r.replace(/\.md$/, '')
  return r
}

/** 上游 docs/ 里实际存在的 .md（相对 docs/ 的 posix 路径），用来判断链接是否真的能落地 */
const EXISTING = new Set()

/**
 * 把正文里的链接改写掉。
 * @param text       文件内容
 * @param baseRel    「链接的基准目录」相对上游 docs/ 的路径（'' 表示 docs 根）
 * @param srcRel     当前文件相对 docs/ 的路径（用于把「越界链接」换算成上游仓库路径）
 */
function rewriteLinks(text, baseRel, srcRel, stats) {
  return text.replace(/\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (whole, target) => {
    // 外链 / 页内锚点 / 协议链接原样保留
    if (/^(?:https?:|mailto:|tel:|#|data:|\/\/)/.test(target)) return whole
    // 已经是站内绝对路径（图片 /images/ /anim/ /figures/ /arch/）：保留
    if (target.startsWith('/')) return whole

    const hashIdx = target.indexOf('#')
    const hash = hashIdx >= 0 ? target.slice(hashIdx) : ''
    let p = hashIdx >= 0 ? target.slice(0, hashIdx) : target
    if (!p) return whole

    // 相对当前文件所在目录解析
    const resolved = path.posix.normalize(path.posix.join(baseRel, decodeURI(p)))

    // 目标必须确实存在于上游 docs/ 并且是 .md，才当站内路由；否则指回上游仓库原文
    if (!resolved.startsWith('..') && resolved.endsWith('.md') && EXISTING.has(resolved)) {
      stats.internal++
      return `](/stm32/${toRoute(resolved)}${hash})`
    }

    // 越界（../labs、../.claude、CONTENT_GUIDE.md 等）：按「相对仓库根」换算成上游 blob 地址
    stats.external++
    const fromRepoRoot = path.posix.normalize(path.posix.join('docs', path.posix.dirname(srcRel), decodeURI(p)))
    return `](${UPSTREAM_BLOB}${fromRepoRoot}${hash})`
  })
}

/** 修掉 push {r4, lr} 这类标题：花括号会被 markdown-it-attrs 当成属性吃掉 */
function fixAttrsHeadings(text, rel) {
  let n = 0
  const out = text.replace(/^(#{1,6} .*?)\{([^{}#][^{}]*)\}(\s*)$/gm, (m, head, inner, tail) => {
    // 只处理行尾花括号、且不是 {#id} 锚点
    n++
    return `${head.replace(/\{/g, '&#123;').replace(/\}/g, '&#125;')}${tail}`
  })
  // 上面的正则会误伤含 {#id} 的行，这里只对真正非锚点的做计数
  return { text: out, count: n }
}

const stats = { files: 0, internal: 0, external: 0, attrsFixed: [] }

function walk(dir) {
  const out = []
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const q = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...walk(q))
    else if (q.endsWith('.md')) out.push(q)
  }
  return out
}

/** 给章节注入 frontmatter 的 pageClass，好让「书版排版」只作用在 /stm32/ 下 */
function injectPageClass(text) {
  const FM = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/
  const m = text.match(FM)
  if (m) {
    if (/^pageClass:/m.test(m[1])) return text
    return text.replace(FM, `---\n${m[1]}\npageClass: stm32\n---\n`)
  }
  return `---\npageClass: stm32\n---\n\n${text}`
}

// ── 0) 先登记上游 docs/ 里所有真实存在的 .md ─────────────
for (const d of [...CONTENT_DIRS, '']) {
  const srcDir = d ? path.join(SRC_DOCS, d) : SRC_DOCS
  if (!fs.existsSync(srcDir)) continue
  for (const file of walk(srcDir)) {
    EXISTING.add(path.relative(SRC_DOCS, file).replace(/\\/g, '/'))
  }
}
// superpowers/ 是写作过程文档，不导入，所以也不能被当成有效站内目标
for (const f of [...EXISTING]) if (f.startsWith('superpowers/')) EXISTING.delete(f)

// ── 0b) docs/stm32/ 下本站自己加、不来自上游的页面 ─────────
// 这些文件在重跑导入时必须保留（脚本只写 CONTENT_DIRS，不会碰它们），
// 同时要登记进 EXISTING，否则上游正文里指向它们的链接会被误判成
// 「站内目标不存在」而改写成 GitHub 外链。
const LOCAL_ONLY = ['index.md', 'guides/clion-cubemx.md']
for (const rel of LOCAL_ONLY) {
  if (fs.existsSync(path.join(DEST, rel))) EXISTING.add(rel)
}

// ── 1) 内容目录 ──────────────────────────────────────────
const written = []
for (const d of CONTENT_DIRS) {
  const srcDir = path.join(SRC_DOCS, d)
  if (!fs.existsSync(srcDir)) { console.warn('跳过（不存在）:', d); continue }
  for (const file of walk(srcDir)) {
    const relFromDocs = path.relative(SRC_DOCS, file).replace(/\\/g, '/')  // v1-drivers/09-gpio.md
    let text = fs.readFileSync(file, 'utf8')
    const before = text
    text = rewriteLinks(text, path.posix.dirname(relFromDocs) === '.' ? '' : path.posix.dirname(relFromDocs), relFromDocs, stats)
    // 修标题花括号：反斜杠转义，视觉不变且不会被 markdown-it-attrs 当成属性。
    // 行尾的 {#id} 是 VitePress 的显式锚点，必须原样保留。
    text = text.replace(/^(#{1,6} )([^\n]+)$/gm, (m, h, body) => {
      if (!/[{}]/.test(body)) return m
      const anchor = body.match(/\s*\{#[^}]*\}\s*$/)
      const head = anchor ? body.slice(0, anchor.index) : body
      const tail = anchor ? anchor[0] : ''
      if (!/[{}]/.test(head)) return m
      stats.attrsFixed.push(`${relFromDocs}: ${head}${tail}`.trim())
      return `${h}${head.replace(/\{/g, '\\{').replace(/\}/g, '\\}')}${tail}`
    })
    text = injectPageClass(text)
    if (text === before) { /* 无改动 */ }
    const dst = path.join(DEST, relFromDocs)
    if (!DRY) {
      fs.mkdirSync(path.dirname(dst), { recursive: true })
      fs.writeFileSync(dst, text, 'utf8')
    }
    stats.files++
    written.push(relFromDocs)
  }
}

// ── 2) 速查表 ────────────────────────────────────────────
const csSrc = path.join(path.dirname(SRC_DOCS), 'cheatsheets')
if (fs.existsSync(csSrc)) {
  for (const file of walk(csSrc)) {
    const name = path.basename(file)
    let text = fs.readFileSync(file, 'utf8')
    // cheatsheets 在仓库根，链接的基准是「仓库根」
    text = text.replace(/\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (whole, target) => {
      if (/^(?:https?:|mailto:|tel:|#|data:|\/\/|\/)/.test(target)) return whole
      const hashIdx = target.indexOf('#')
      const hash = hashIdx >= 0 ? target.slice(hashIdx) : ''
      const p = hashIdx >= 0 ? target.slice(0, hashIdx) : target
      const resolved = path.posix.normalize(path.posix.join('cheatsheets', decodeURI(p)))
      // docs/README.md 是上游全书目录页，我们换成导入后的书首页
      if (resolved === 'docs/README.md') {
        stats.internal++
        return `](/stm32/${hash})`
      }
      // docs/xxx → /stm32/xxx ; cheatsheets/xxx → /stm32/cheatsheets/xxx
      if (resolved.startsWith('docs/')) {
        stats.internal++
        return `](/stm32/${toRoute(resolved.slice('docs/'.length))}${hash})`
      }
      if (resolved.startsWith('cheatsheets/')) {
        stats.internal++
        return `](/stm32/${toRoute(resolved)}${hash})`
      }
      stats.external++
      return `](${UPSTREAM_BLOB}${resolved}${hash})`
    })
    text = injectPageClass(text)
    const dst = path.join(DEST, 'cheatsheets', name)
    if (!DRY) {
      fs.mkdirSync(path.dirname(dst), { recursive: true })
      fs.writeFileSync(dst, text, 'utf8')
    }
    stats.files++
    written.push('cheatsheets/' + name)
  }
}

console.log(`正文文件: ${stats.files} 篇 → ${DRY ? '(演练，未写盘)' : DEST}`)
console.log(`站内链接改写: ${stats.internal} 处；指向上游仓库: ${stats.external} 处`)
if (stats.attrsFixed.length) {
  console.log(`花括号标题修掉 ${stats.attrsFixed.length} 处:`)
  stats.attrsFixed.forEach((s) => console.log('  ' + s))
}
