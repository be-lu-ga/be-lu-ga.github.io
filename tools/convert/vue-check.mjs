// 把指定目录/文件下的 Markdown 用站点自己的渲染器渲染成 HTML，再交给 Vue 模板编译器编译一遍
// （VitePress 构建时正是这么做的），找出会让构建失败的页面，并给出文件名和错误信息。
//
//   node tools/convert/vue-check.mjs docs/pta [docs/notes …]
//
// 退出码：0 = 全部可编译；1 = 有页面失败（逐个列出）；2 = 用法/环境错误
import { createMarkdownRenderer } from 'vitepress'
import { compileTemplate } from '@vue/compiler-sfc'
import fs from 'node:fs'
import path from 'node:path'

const targets = process.argv.slice(2)
if (!targets.length) {
  console.error('usage: node tools/convert/vue-check.mjs <dir|file.md> …   (run from the c-kb root)')
  process.exit(2)
}

const cfg = (await import('../../docs/.vitepress/config.mts')).default
// 第四参是 shiki 的 logger：VitePress 在遇到未加载的代码语言时会调 logger.warn，
// 传 {} 会直接 TypeError。这里给个空实现，语言回退的警告不重要。
const quiet = { info() {}, warn() {}, error() {}, debug() {} }
const md = await createMarkdownRenderer(process.cwd(), cfg.markdown, '/', quiet)

function* walk(p) {
  const st = fs.statSync(p)
  if (st.isFile()) { yield p; return }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const q = path.join(p, e.name)
    if (e.isDirectory()) yield* walk(q)
    else if (q.endsWith('.md')) yield q
  }
}

let total = 0
const failures = []
for (const t of targets) {
  if (!fs.existsSync(t)) { console.error(`not found: ${t}`); process.exit(2) }
  for (const file of walk(t)) {
    total++
    // 必须把 relativePath 交给渲染器：主题里的插件按它判断「这页属于哪个课程」
    // （例如 stm32-markdown 只对 docs/stm32/ 生效）。不传的话等于测了个空跑。
    const relativePath = path.relative(path.join(process.cwd(), 'docs'), file).split(path.sep).join('/')
    const html = md.render(fs.readFileSync(file, 'utf8'), { relativePath })
    const vue = compileTemplate({ source: `<div>${html}</div>`, filename: file, id: 'x' })
    if (vue.errors.length) {
      const first = vue.errors[0]
      const loc = first.loc?.start ? ` (${first.loc.start.line}:${first.loc.start.column})` : ''
      failures.push(`${file}${loc}  ${String(first.message ?? first).slice(0, 120)}`)
    }
  }
}
for (const f of failures) console.log(`VUE FAIL  ${f}`)
console.log(`vue-check: ${total - failures.length}/${total} page(s) compile`)
process.exit(failures.length ? 1 : 0)
