// 导入上游 zhuguang-ZFG/STM32 的静态资源到 c-kb/docs/public/。
//
// 用法（在 c-kb 根目录）：
//   node tools/import-stm32-assets.mjs <上游仓库根的 docs 目录> [--dry]
//
// 搬的东西：
//   docs/public/{anim,arch,figures,images,scenes}/**   正文引用的图与手绘动画
//   只搬「被正文真正引用到的」文件，避免把 27 MB 里用不上的也拖进来。
import fs from 'node:fs'
import path from 'node:path'

const [, , SRC_DOCS, ...flags] = process.argv
if (!SRC_DOCS) {
  console.error('usage: node tools/import-stm32-assets.mjs <上游 docs 目录> [--dry]')
  process.exit(2)
}
const DRY = flags.includes('--dry')
const KB = process.cwd()
const SRC_PUB = path.join(SRC_DOCS, 'public')
const DEST_PUB = path.join(KB, 'docs', 'public')
const DEST_SCENES = path.join(KB, 'docs', 'stm32', 'scenes')

// ── 1) 收集被引用的静态路径 ─────────────────────────────
// 只要目标长得像静态资源文件就收集。不按「![...](...)」匹配：
// 上游图注里常出现方括号（如 ISER[0]），会让锚定 alt 的正则漏图。
const ASSET_EXT = /\.(svg|png|jpe?g|gif|webp|avif|mp4|webm|pdf|css|js|json)$/i

const wanted = new Set()

function walk(dir, extFilter) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const q = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...walk(q, extFilter))
    else if (!extFilter || extFilter.some((x) => q.toLowerCase().endsWith(x))) out.push(q)
  }
  return out
}

const kbContent = path.join(KB, 'docs', 'stm32')
for (const f of walk(kbContent, ['.md'])) {
  const t = fs.readFileSync(f, 'utf8')
  // markdown 图片 / 链接 + 裸 <img src> / <a href>：凡是站内绝对路径的静态资源都要
  for (const m of t.matchAll(/\]\((\/[^)\s"'<>]+)/g)) {
    if (ASSET_EXT.test(m[1])) wanted.add(m[1])
  }
  for (const m of t.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
    if (ASSET_EXT.test(m[1])) wanted.add(m[1])
  }
  for (const m of t.matchAll(/<!--\s*stick-scene:\s*([a-z0-9-]+)\s*-->/g)) {
    wanted.add(`/scenes/${m[1]}.js`)
  }
}
// 手绘动画运行时与回退图
wanted.add('/scenes/stick.js')

// ── 2) 从 scenes.json 补上回退图 ───────────────────────
const scenesJsonSrc = path.join(SRC_DOCS, '.vitepress', 'data', 'scenes.json')
if (fs.existsSync(scenesJsonSrc)) {
  const scenes = JSON.parse(fs.readFileSync(scenesJsonSrc, 'utf8'))
  for (const v of Object.values(scenes)) if (v.fallback) wanted.add(v.fallback)
}

// ── 3) 复制 ────────────────────────────────────────────
let copied = 0, bytes = 0
const missing = []
for (const rel of wanted) {
  const src = path.join(SRC_PUB, rel.slice(1))
  if (!fs.existsSync(src)) { missing.push(rel); continue }
  const dst = path.join(DEST_PUB, rel.slice(1))
  bytes += fs.statSync(src).size
  if (!DRY) {
    fs.mkdirSync(path.dirname(dst), { recursive: true })
    fs.copyFileSync(src, dst)
  }
  copied++
}

// ── 4) 场景脚本随其余静态资源一起进了 docs/public/scenes/：
//      StickScene 用 import.meta.env.BASE_URL 拼路径，本站 base='/'，所以
//      /scenes/stick.js 正是 public 下的文件，不需要另存一份。 ──

console.log(`静态资源: ${copied} 个，${(bytes / 1024 / 1024).toFixed(1)} MB → ${DRY ? '(演练)' : DEST_PUB}`)
if (missing.length) {
  console.log(`缺失 ${missing.length} 个:`)
  missing.slice(0, 20).forEach((m) => console.log('  ' + m))
}
