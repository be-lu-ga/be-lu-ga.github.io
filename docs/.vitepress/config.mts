import { defineConfig, type DefaultTheme } from 'vitepress'
import type { RenderRule } from 'markdown-it'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * 站点结构：一门课一个一级目录（docs/<课程>/），首页是入口。
 *   docs/index.md      首页：按课程分类的入口卡片 + 待整理课程
 *   docs/c/index.md    C 语言课程总览
 *   docs/c/notes/      复习笔记（pandoc 转换，npm run notes）
 *   docs/c/pta/        PTA 题解（npm run sync 从 output\pta 同步，派生内容）
 *   docs/public/c/     原版 HTML / 专题页 / 题面图片：静态文件，不进路由表，访问路径 /c/<文件名>
 * 新加一门课：建 docs/<课程>/index.md，在 nav 和 sidebar 各加一项，首页加一张卡片。
 */
const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const cRoot = path.join(docsRoot, 'c')
const notesRoot = path.join(cRoot, 'notes')
const ptaRoot = path.join(cRoot, 'pta')

/** 站内指向静态文件（docs/public 里的 .html / .pdf）的链接：不在路由表里，必须整页跳转 */
const STATIC_FILE = /^\/.*\.(html|pdf)(#|$)/

/** 复习笔记章节顺序：ch01…ch07 → appendix-a/b → 其它（配套图解） */
function notesOrder(file: string): string {
  const stem = path.basename(file, '.md')
  const ch = stem.match(/^ch(\d+)$/)
  if (ch) return `0-${ch[1].padStart(2, '0')}`
  if (/^appendix-[ab]$/.test(stem)) return `1-${stem}`
  return `2-${stem}`
}

/** 扫描 docs/c/notes 自动生成侧栏（标题取首个 H1，去掉 {#id}） */
function buildNotesSidebar(): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(notesRoot)) return []
  return fs.readdirSync(notesRoot)
    .filter(f => f.endsWith('.md'))
    .sort((a, b) => notesOrder(a).localeCompare(notesOrder(b)))
    .map(f => {
      const title = titleOf(path.join(notesRoot, f)).replace(/\s*\{#[^}]*\}$/, '').trim()
      return { text: title, link: '/c/notes/' + path.basename(f, '.md') }
    })
}

/** 题集目录名 → 侧栏显示名；对象键的顺序就是题集顺序，表里没有的题集排在最后 */
const SETS: Record<string, string> = {
  '计算导论与程序设计2026习题集': '计算导论与程序设计 2026 习题集',
  '数据结构实验指导C语言版': '数据结构实验指导（C 语言版）',
  '2026新增作业集': '2026 新增作业集'
}
const SET_ORDER = Object.keys(SETS)
/** 题集在侧栏里的次序：在 SETS 里按键的顺序，不在的排在最后 */
function setRank(dir: string): number {
  const i = SET_ORDER.indexOf(dir)
  return i === -1 ? SET_ORDER.length : i
}

/** 专题页：已转成 Markdown 的，走站内路由（docs/c/topics/） */
const TOPIC_PAGES: { text: string; link: string }[] = [
  { text: '格式说明符', link: '/c/topics/format-spec' },
  { text: '数学函数', link: '/c/topics/math-func' },
  { text: '字符串函数', link: '/c/topics/string-func' }
]

/** 专题页：仍是 docs/public/c 里的独立 HTML，站内路由拦不住，要整页跳转 */
const TOPIC_HTML: Record<string, string> = {
  'c_structured_programming.html': '结构化程序设计',
  'c_bit_mask_led.html': '位运算与 LED'
}

/** 导航 / 侧栏里「专题」一组的条目：Markdown 页在前，独立 HTML 在后 */
const topicItems = () => [
  ...TOPIC_PAGES,
  ...Object.entries(TOPIC_HTML).map(([file, label]) => ({ text: label, link: `/c/${file}`, target: '_self' }))
]

const byName = (a: string, b: string) => a.localeCompare(b, 'zh-Hans-CN', { numeric: true })

function titleOf(file: string): string {
  const m = fs.readFileSync(file, 'utf8').match(/^#\s+(.+)$/m)
  return m ? m[1].trim() : path.basename(file, '.md')
}

function linkOf(file: string): string {
  const rel = path.relative(docsRoot, file).split(path.sep).join('/')
  return rel === 'index.md' ? '/' : '/' + rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
}

/** 扫描 docs/c/pta 自动生成侧栏：题集 → 题型（折叠）→ 题目 */
function buildPtaSidebar(): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(ptaRoot)) return []
  const sidebar: DefaultTheme.SidebarItem[] = []
  const dirs = fs.readdirSync(ptaRoot).filter(d => fs.existsSync(path.join(ptaRoot, d, 'index.md')))
    .sort((a, b) => setRank(a) - setRank(b) || byName(a, b))
  for (const dir of dirs) {
    const setDir = path.join(ptaRoot, dir)
    const groups: DefaultTheme.SidebarItem[] = []
    for (const sub of fs.readdirSync(setDir).sort(byName)) {
      const subDir = path.join(setDir, sub)
      if (!fs.statSync(subDir).isDirectory()) continue
      const files = fs.readdirSync(subDir).filter(f => f.endsWith('.md')).sort(byName)
      if (!files.length) continue
      groups.push({
        text: `${sub}（${files.length}）`,
        collapsed: true,
        items: files.map(f => ({ text: titleOf(path.join(subDir, f)), link: linkOf(path.join(subDir, f)) }))
      })
    }

    sidebar.push({
      text: `${SETS[dir] ?? dir}`,
      collapsed: false,
      items: [{ text: '📋 题集总览', link: linkOf(path.join(setDir, 'index.md')) }, ...groups]
    })
  }
  return sidebar
}

/**
 * 中文友好的分词：CJK 逐字成词，英文/数字按整词，这样「指针数组」能命中含「指针」「数组」的页面。
 */
function tokenize(text: string): string[] {
  const out: string[] = []
  for (const seg of text.split(/[\s\p{P}\p{S}]+/u)) {
    if (!seg) continue
    if (/[\u3400-\u9fff]/.test(seg)) {
      for (const ch of seg) if (/[\u3400-\u9fff]/.test(ch)) out.push(ch)
      for (const w of seg.match(/[A-Za-z0-9_]+/g) ?? []) out.push(w.toLowerCase())
    } else {
      out.push(seg.toLowerCase())
    }
  }
  return out
}

export default defineConfig({
  lang: 'zh-CN',
  title: '个人知识库',
  description: '按课程组织的复习笔记、知识点索引与 PTA 题解',
  // 复习笔记 / 专题页是独立 HTML，题解里可能残留外链，不做死链校验
  ignoreDeadLinks: true,

  // VitePress 不读配置文件里的 build 键，Vite 的构建选项要放在 vite.build 里
  vite: {
    build: {
      target: 'esnext',
      // 不走 esbuild 压缩：Vite 的 vite:esbuild-transpile 会把每个产物 chunk（本地搜索索引约 3.7 MB）
      // 经 %TEMP% 临时文件交给 esbuild，本机上 esbuild 删除该临时文件时报 "remove …: Access is denied" 导致构建失败。
      // 站点只在本机/私有托管使用，产物不压缩即可。
      minify: false
    }
  },

  markdown: {
    // 《C语言复习笔记.html》MathML 经 pandoc 变成 $$…$$，交给 markdown-it-mathjax3 渲染
    math: true,
    // 标题写成 `## 1.1 节名 {#11-节名}` 保留原 HTML 的锚点 id（PTA 题解里的知识点链接都指向它们）。
    // VitePress 自带的 anchor 插件会把 `{#id}` 也写进 aria-label，这里换成同款实现但标题去掉 {#id}。
    anchor: {
      permalink(slug, ...rest: unknown[]) {
        const a = rest[0] as { Token?: unknown } | undefined
        const state = (a?.Token ? rest[0] : rest[1]) as any
        const idx = (a?.Token ? rest[1] : rest[2]) as number
        const inline = state.tokens[idx + 1]
        const title = String(inline?.content ?? '').replace(/\s*\{#[^}]*\}$/, '').trim()
        const linkOpen = new state.Token('link_open', 'a', 1)
        linkOpen.attrs = [
          ['class', 'header-anchor'],
          ['href', `#${slug}`],
          ['aria-label', `Permalink to "${title}"`]
        ]
        const symbol = new state.Token('html_inline', '', 0)
        symbol.content = '&ZeroWidthSpace;'
        const space = new state.Token('text', '', 0)
        space.content = ' '
        inline.children.push(space, linkOpen, symbol, new state.Token('link_close', 'a', -1))
      }
    },
    config(md) {
      // 正文里指向 docs/public 静态页（.html / .pdf）的链接同样要整页跳转（侧栏 / 导航里的在 theme/index.ts 里处理）
      const defaultLink = md.renderer.rules.link_open
        ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (STATIC_FILE.test(token.attrGet('href') ?? '')) token.attrSet('target', '_self')
        return defaultLink(tokens, idx, options, env, self)
      }

      // VitePress 1.6 只给围栏代码块加 v-pre；行内代码里的 `{{`（如 `int a[2][2] = {{1,2}};`）
      // 会被 Vue 当成插值，整页编译失败（404 + "Error parsing JavaScript expression"）。
      // 给行内 <code> 也加 v-pre，让 Vue 原样输出。
      const defaultCode: RenderRule = md.renderer.rules.code_inline
        ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) =>
        defaultCode(tokens, idx, options, env, self).replace(/^<code(?=[\s>])/, '<code v-pre')
    }
  },

  themeConfig: {
    nav: [
      { text: '💻 C 语言', link: '/c/' },
      { text: '📝 复习笔记', link: '/c/notes/ch01' },
      { text: '🧩 PTA 题解', link: '/c/pta/计算导论与程序设计2026习题集/' },
      {
        text: '📚 专题',
        items: [
          { text: '🧭 知识点总目录', link: '/c/知识点总目录.html', target: '_self' },
          ...topicItems()
        ]
      },
      {
        // 转换前的独立 HTML，留作对照；校对完 Markdown 版可以删掉这一项
        text: '📄 原版 HTML',
        items: [{ text: 'C 语言复习笔记（转换前）', link: '/c/C语言复习笔记.html', target: '_self' }]
      }
    ],

    // 每门课一个前缀项；首页（/）不显示侧栏
    sidebar: {
      '/c/': [
        { text: '💻 课程总览', link: '/c/' },
        { text: '📝 复习笔记', collapsed: false, items: buildNotesSidebar() },
        { text: '🧩 PTA 题解', collapsed: true, items: buildPtaSidebar() },
        {
          text: '📚 专题与索引',
          collapsed: true,
          items: [
            { text: '🧭 知识点总目录', link: '/c/知识点总目录.html' },
            ...topicItems(),
            { text: '📄 复习笔记原版 HTML', link: '/c/C语言复习笔记.html' }
          ]
        }
      ]
    },

    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: false,
    darkModeSwitchLabel: '主题',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',

    search: {
      provider: 'local',
      options: {
        miniSearch: { options: { tokenize } },
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清除查询',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },

    footer: {
      message: '基于 VitePress 构建 · 内容来自本地笔记与 PTA 题解'
    }
  }
})
