// 用 VitePress 自己的 markdown-it 实例渲染 md，统计真正渲染出来的构件数量，并列出没加粗成功的 "**"
// 用法（必须在 c-kb 目录下运行，要解析 vitepress 包）:
//   node tools/convert/render-check.mjs docs/notes/ch01.md docs/notes/ch02.md ...
// 每个文件输出一行 JSON（以 "{" 开头），convert-all.ps1 会解析这些行与源 HTML 的构件数做对照。
import { createMarkdownRenderer } from 'vitepress'
import { compileTemplate } from '@vue/compiler-sfc'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// 直接用站点的 markdown 配置（math、任务列表、去掉 {#id} 的 aria-label 等），保证和真实渲染一致
const here = path.dirname(fileURLToPath(import.meta.url))
const cfg = (await import('../../docs/.vitepress/config.mts')).default
const md = await createMarkdownRenderer(process.cwd(), cfg.markdown, '/', {})
const count = (s, re) => (s.match(re) ?? []).length

for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, 'utf8')
  const html = md.render(src)

  const tokens = md.parse(src, {})
  let strongTokens = 0
  const walk = ts => { for (const t of ts) { if (t.type === 'strong_open') strongTokens++; if (t.children) walk(t.children) } }
  walk(tokens)

  // 标题 id 是否沿用：{#id} 写法应得到 <h2 id="…">，且正文里不应残留 "{#"
  const headingIdsWithBrace = count(html, /<h[1-6][^>]*id="\{/g)
  const plain = html.replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code[\s\S]*?<\/code>/g, '')
  // 复现 VitePress 的 md→Vue 步骤（<template><div>html</div></template>）：
  // 裸露在代码之外的 {{ 会被当成插值，整页编译失败
  const exposedMustache = count(plain, /\{\{/g)
  const vue = compileTemplate({ source: `<div>${html}</div>`, filename: file, id: 'x' })
  const result = {
    file,
    h1: count(html, /<h1\b/g),
    h2: count(html, /<h2\b/g),
    h3: count(html, /<h3\b/g),
    h4: count(html, /<h4\b/g),
    tables: count(html, /<table\b/g),
    pre: count(html, /<pre\b/g),
    taskItems: count(html, /class="task-list-item(?: [^"]*)?"/g),
    customBlocks: count(html, /class="[\w-]+ custom-block"/g),
    math: count(html, /<mjx-container|<span class="math|\$\$/g),
    sub: count(html, /<sub>/g),
    sup: count(html, /<sup>/g),
    strongs: count(html, /<strong>/g),
    strongTokens,
    // 字面 ** 与 {#…}/{.…} 残留都只在正文里找（代码里的 **p、a[] = {1, 2} 是正常内容）
    literalDoubleStars: count(plain, /(?<!\*)\*\*(?!\*)/g),
    braceResidue: count(plain, /\{[#.]\S*\}/g),
    headingIdsWithBrace,
    htmlChars: html.length,
    mdChars: src.length,
    exposedMustache,
    vueErrors: vue.errors.length,
    vueError: vue.errors.length ? String(vue.errors[0].message ?? vue.errors[0]).slice(0, 160) : '',
  }
  console.log(JSON.stringify(result))
  for (const l of plain.split('\n').filter(l => /(?<!\*)\*\*(?!\*)/.test(l) || /\{[#.]/.test(l) || /\{\{/.test(l)).slice(0, 8)) console.log('LITERAL:', l.slice(0, 140))
}
