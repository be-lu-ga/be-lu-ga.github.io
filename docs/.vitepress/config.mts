import { defineConfig, type DefaultTheme, type MarkdownRenderer } from 'vitepress'
import type { RenderRule } from 'markdown-it'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stm32Markdown } from './plugins/stm32-markdown.mts'
import { injectPageContext } from './page-context.mts'
import { listMarkdownFiles, toRoute } from './data/metadata.mjs'
import { warmDark, warmLight } from './shiki-warm.mts'
import katex from 'katex'
import { articleSyntax } from './theme/article.js'

/**
 * 站点结构：一门课一个一级目录（docs/<课程>/），首页与 /learn/ 入口页是入口。
 *   docs/index.md      首页：按课程分类的入口卡片
 *   docs/learn/index.md 学习入口：三条主线的三选一页
 *   docs/c/index.md    C 语言课程总览
 *   docs/c/notes/      复习笔记（pandoc 转换，npm run notes）
 *   docs/c/pta/        PTA 题解（npm run sync 从 content\pta 同步，派生内容）
 *   docs/public/c/     原版 HTML / 专题页 / 题面图片：静态文件，不进路由表，访问路径 /c/<文件名>
 *   docs/stm32/        STM32 教程（从 github.com/zhuguang-ZFG/STM32 导入，CC BY 4.0，
 *                      脚本 tools/import-stm32.mjs；派生内容，勿手改，改脚本后重跑）
 * 新加一门课：建 docs/<课程>/index.md，在 sidebar 加一项、首页加一张卡片，并在 /learn/ 入口页加一张卡。
 */
const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const cRoot = path.join(docsRoot, 'c')
const notesRoot = path.join(cRoot, 'notes')
const ptaRoot = path.join(cRoot, 'pta')
const stm32Root = path.join(docsRoot, 'stm32')

// ── 构建期预建输出目录（绕开 vitepress 并发 mkdir 的偶发 ENOENT）────────────────
// vitepress 逐页渲染时用 buildConcurrency（默认 64）并发写 HTML，每页先 ensureDir(dirname)。
// 2026-12-21 复现：某次构建在写 dist/c/pta/数据结构实验指导C语言版/编程题 时 ensureDir 抛
// ENOENT，整次构建直接失败（Node 24 + Defender 实时扫描下的偶发空目录，串行 mkdir 压力测试不复现）。
// dist 在客户端 bundle 阶段会被整体清空，所以只能等 bundle 结束、逐页渲染开始前，把页面目录
// 一次性串行建好；之后 ensureDir 只剩 stat，不再 mkdir，这个偶发点就从链路里消失了。
// srcExclude 里的文件不是页面，别为它们建空目录。
const PAGE_DIR_EXCLUDE = [
  /^DESIGN[\\/]/,
  /^DESIGN\.md$/,
  /^REDESIGN_AUDIT\.md$/,
  /^research[\\/]_template\.md$/
]

function precreatePageDirs(): number {
  const distRoot = path.join(docsRoot, '.vitepress', 'dist')
  let made = 0
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      // node_modules 不是内容；public 是静态资源目录，不进路由表
      if (entry.name === 'node_modules' || entry.name === 'public') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        // .vitepress / .git 之类隐藏目录都不是页面来源
        if (!entry.name.startsWith('.')) walk(full)
      } else if (entry.name.endsWith('.md')) {
        const rel = path.relative(docsRoot, full)
        if (PAGE_DIR_EXCLUDE.some((re) => re.test(rel))) continue
        const target = path.dirname(path.join(distRoot, rel))
        if (!fs.existsSync(target)) {
          fs.mkdirSync(target, { recursive: true })
          made += 1
        }
      }
    }
  }
  walk(docsRoot)
  return made
}

/**
 * 只在写站点的那次 vite build（outDir = .vitepress/dist）的 closeBundle 里预建目录：
 * SSR 那次 build 的 outDir 是临时目录，提前建了也会被客户端 build 的 emptyOutDir 清掉。
 */
function precreatePageDirsPlugin() {
  let currentOutDir = ''
  return {
    name: 'rst-precreate-page-dirs',
    apply: 'build' as const,
    configResolved(config: { build: { outDir: string } }) {
      currentOutDir = path.resolve(config.build.outDir)
    },
    closeBundle() {
      const distRoot = path.resolve(path.join(docsRoot, '.vitepress', 'dist'))
      if (currentOutDir.toLowerCase() !== distRoot.toLowerCase()) return
      const made = precreatePageDirs()
      console.log(`[precreate-dirs] 预建页面目录 ${made} 个（dist 已就绪，渲染阶段只做写文件）`)
    }
  }
}

/** STM32 教程的卷册结构（来自导入时带过来的 manifest，不手写章节清单） */
const stm32Manifest = JSON.parse(
  fs.readFileSync(path.join(docsRoot, '.vitepress', 'data', 'stm32-manifest.json'), 'utf8')
) as {
  title: string
  subtitle?: string
  // T3.1：章节/附录另带知识元数据 type/domain（见 docs/DESIGN/T3-ARCHITECTURE-DECISIONS.md）
  parts: {
    id: string
    title: string
    chapters: { title: string; file: string; type?: string; domain?: string }[]
  }[]
  appendices?: { title: string; file: string; type?: string; domain?: string }[]
}

/** 章节文件（v1-drivers/09-gpio.md）→ 站点路由（/stm32/v1-drivers/09-gpio） */
const stm32Link = (file: string) => '/stm32/' + file.replace(/\.md$/, '')

/** 手绘动画场景表：<!-- stick-scene: id --> → <StickScene scene="id" /> */
const stm32Scenes = JSON.parse(
  fs.readFileSync(path.join(docsRoot, '.vitepress', 'data', 'scenes.json'), 'utf8')
) as Record<string, { label: string; caption: string; fallback: string }>

/**
 * 站点数据：scripts/kb-stats.mjs 每次 build 前派生（npm run gen:stats），
 * 正文用 __KBSTAT:<key>__ 占位，构建时替换成真数字。
 * 这样「343 道题」「35 篇精读」这类常量不再手写，题解或资料增减后首页自己跟上。
 */
const siteStats = JSON.parse(
  fs.readFileSync(path.join(docsRoot, '.vitepress', 'data', 'site-stats.json'), 'utf8')
) as Record<string, unknown>

/** 摊平成 "pta.total" → "348"；数组和对象不参与替换 */
function flattenStats(node: unknown, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return out
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    const name = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object') flattenStats(value, name, out)
    else if (value !== null && value !== undefined) out[name] = String(value)
  }
  return out
}

const STAT_TOKENS = flattenStats(siteStats)

/** STM32 教程侧栏：本站指南 → 卷 → 章 + 速查表 + 附录 */
function buildStm32Sidebar(): DefaultTheme.SidebarItem[] {
  const groups: DefaultTheme.SidebarItem[] = [
    { text: '📖 教程总览', link: '/stm32/' }
  ]
  // 本站自己写的工具链指南（不来自上游），放最前面：换 IDE 的人第一件事就是找它
  const guidesDir = path.join(stm32Root, 'guides')
  if (fs.existsSync(guidesDir)) {
    const items = fs
      .readdirSync(guidesDir)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => byName(a, b))
      .map((f) => ({ text: titleOf(path.join(guidesDir, f)), link: '/stm32/guides/' + f.replace(/\.md$/, '') }))
    if (items.length) groups.push({ text: '🛠 本站操作指南', collapsed: false, items })
  }
  for (const part of stm32Manifest.parts) {
    if (!part.chapters.length) continue
    groups.push({
      text: part.title,
      collapsed: false,
      items: part.chapters.map((ch) => ({ text: ch.title, link: stm32Link(ch.file) }))
    })
  }
  const csDir = path.join(stm32Root, 'cheatsheets')
  if (fs.existsSync(csDir)) {
    const items = fs
      .readdirSync(csDir)
      .filter((f) => f.endsWith('.md') && f !== 'README.md')
      .sort((a, b) => byName(a, b))
      .map((f) => ({ text: titleOf(path.join(csDir, f)), link: '/stm32/cheatsheets/' + f.replace(/\.md$/, '') }))
    if (items.length) groups.push({ text: '📋 速查表', collapsed: true, items })
  }
  const apx = stm32Manifest.appendices ?? []
  if (apx.length) {
    groups.push({
      text: '附录',
      collapsed: true,
      items: apx.map((a) => ({ text: a.title, link: stm32Link(a.file) }))
    })
  }
  return groups
}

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
  '2026新增作业集': '2026 新增作业集',
  '2026-t2-第二次机考': '2026-t2 第二次机考'
}
const SET_ORDER = Object.keys(SETS)
/** 题集在侧栏里的次序：在 SETS 里按键的顺序，不在的排在最后 */
function setRank(dir: string): number {
  const i = SET_ORDER.indexOf(dir)
  return i === -1 ? SET_ORDER.length : i
}

/** 专题页：已转成 Markdown，走站内路由（docs/c/topics/） */
const TOPIC_PAGES: { text: string; link: string }[] = [
  { text: '格式说明符', link: '/c/topics/format-spec' },
  { text: '数学函数（详解）', link: '/c/topics/math-func' },
  { text: '字符串函数（详解）', link: '/c/topics/string-func' },
  { text: '头文件 · 函数 · 关键字', link: '/c/topics/c-headers-functions-keywords' }
]

/** 机器人队培训（2026 秋）：课件 6 讲，按推荐阅读顺序 */
const RC_LECTURES: { text: string; link: string }[] = [
  { text: '1 · 嵌入式开发导论', link: '/rc-embedded/lectures/01-intro' },
  { text: '2 · 开发环境搭建（专题）', link: '/rc-embedded/lectures/02-environment' },
  { text: '3 · STM32 基础外设开发', link: '/rc-embedded/lectures/03-peripherals' },
  { text: '4 · 嵌入式设备通信', link: '/rc-embedded/lectures/04-communication' },
  { text: '5 · 嵌入式软件设计模式', link: '/rc-embedded/lectures/05-design-patterns' },
  { text: '6 · 大作业：摇摇棒', link: '/rc-embedded/lectures/06-assignment' }
]

/** 机器人队培训：14 个例程按学习阶段分组 */
const RC_EXAMPLE_GROUPS: { text: string; collapsed: boolean; items: { text: string; link: string }[] }[] = [
  {
    text: '基础工程与 GPIO',
    collapsed: false,
    items: [
      { text: 'cmake_template · 工程模板点灯', link: '/rc-embedded/examples/cmake-template' },
      { text: 'input · 按键控制 LED', link: '/rc-embedded/examples/input' },
      { text: 'toggle_switch · 延时消抖', link: '/rc-embedded/examples/toggle-switch' },
      { text: 'exti · 外部中断按键（反面教材）', link: '/rc-embedded/examples/exti' },
      { text: 'perfect_switch · 实战按键模块 ★', link: '/rc-embedded/examples/perfect-switch' },
      { text: 'challenge · 三灯同闪挑战', link: '/rc-embedded/examples/challenge' }
    ]
  },
  {
    text: '定时器与 PWM',
    collapsed: false,
    items: [
      { text: 'simple_timer · 定时器闪灯', link: '/rc-embedded/examples/simple-timer' },
      { text: 'pwm · 呼吸灯', link: '/rc-embedded/examples/pwm' },
      { text: 'input_capture · 超声波测距', link: '/rc-embedded/examples/input-capture' },
      { text: 'race_condition · 竞态演示', link: '/rc-embedded/examples/race-condition' }
    ]
  },
  {
    text: '串口通信',
    collapsed: false,
    items: [
      { text: 'simple_serial · 阻塞收发', link: '/rc-embedded/examples/simple-serial' },
      { text: 'serial_it · 中断收发', link: '/rc-embedded/examples/serial-it' },
      { text: 'serial_idle · 空闲中断变长接收', link: '/rc-embedded/examples/serial-idle' }
    ]
  },
  {
    text: '实战模块',
    collapsed: false,
    items: [{ text: 'perfect_serial · 实战串口驱动 ★', link: '/rc-embedded/examples/perfect-serial' }]
  }
]

const byName = (a: string, b: string) => a.localeCompare(b, 'zh-Hans-CN', { numeric: true })

function titleOf(file: string): string {
  const m = fs.readFileSync(file, 'utf8').match(/^#\s+(.+)$/m)
  return m ? m[1].trim() : path.basename(file, '.md')
}

type PtaQuestion = { text: string; link: string }
type PtaGroup = { name: string; anchor: string; questions: PtaQuestion[] }
type PtaSet = { label: string; route: string; groups: PtaGroup[] }

/** 题号不一定按文件名排序。沿用总览表的顺序和 VitePress 实际生成的小节锚点。 */
function buildPtaCatalog(md: MarkdownRenderer): PtaSet[] {
  if (!fs.existsSync(ptaRoot)) return []
  const dirs = fs.readdirSync(ptaRoot)
    .filter(d => fs.existsSync(path.join(ptaRoot, d, 'index.md')))
    .sort((a, b) => setRank(a) - setRank(b) || byName(a, b))

  return dirs.map((dir) => {
    const setDir = path.join(ptaRoot, dir)
    const route = `/c/pta/${dir}/`
    const groups = new Map<string, PtaGroup>()
    const tokens = md.parse(fs.readFileSync(path.join(setDir, 'index.md'), 'utf8'), {})
    let anchor = ''
    for (const token of tokens) {
      if (token.type === 'heading_open' && token.tag === 'h2') anchor = token.attrGet('id') ?? ''
      for (const child of token.children ?? []) {
        if (child.type !== 'link_open') continue
        const href = decodeURI(child.attrGet('href') ?? '').replace(/^\.\//, '')
        if (!/^[^/]+\/[^/]+\.md$/.test(href) || href.startsWith('../')) continue
        const name = href.split('/')[0]
        if (!groups.has(name)) groups.set(name, { name, anchor, questions: [] })
        const text = titleOf(path.join(setDir, href))
        groups.get(name)!.questions.push({ text, link: route + href.slice(0, -3) })
      }
    }
    return { label: SETS[dir] ?? dir, route, groups: [...groups.values()] }
  })
}

/** 普通 C 页面只保留课程、笔记、PTA 总览和专题入口。 */
function buildCBaseSidebar(): DefaultTheme.SidebarItem[] {
  return [
    { text: '💻 课程总览', link: '/c/' },
    { text: '📝 复习笔记', collapsed: false, items: buildNotesSidebar() },
    { text: 'PTA 题解', link: '/c/pta/' },
    { text: '📚 专题', collapsed: true, items: [...TOPIC_PAGES] }
  ]
}

function buildPtaOverviewSidebar(sets: PtaSet[]): DefaultTheme.SidebarItem[] {
  return [
    { text: '← C 课程总览', link: '/c/' },
    {
      text: 'PTA 题集',
      collapsed: false,
      items: sets.map((set) => ({ text: set.label, link: set.route }))
    }
  ]
}

function buildPtaSetSidebar(set: PtaSet): DefaultTheme.SidebarItem[] {
  return [
    { text: '← PTA 题集总览', link: '/c/pta/' },
    { text: set.label, link: set.route },
    {
      text: '按题型进入',
      collapsed: false,
      items: set.groups.map((group) => ({
        text: `${group.name}（${group.questions.length}）`,
        link: `${set.route}#${group.anchor}`
      }))
    }
  ]
}

function buildPtaQuestionSidebar(set: PtaSet, group: PtaGroup, index: number): DefaultTheme.SidebarItem[] {
  const start = Math.max(0, index - 2)
  const end = Math.min(group.questions.length, index + 3)
  return [
    { text: '← PTA 题集总览', link: '/c/pta/' },
    { text: set.label, link: `${set.route}#${group.anchor}`, docFooterText: set.label },
    {
      text: `${group.name} · ${index + 1}/${group.questions.length}`,
      collapsed: false,
      items: group.questions.slice(start, end)
    }
  ]
}

// 只保留在构建端。写入 themeConfig 会把所有邻题重复内联到全站每一页。
const ptaSidebars = new Map<string, DefaultTheme.SidebarItem[]>()
let ptaCatalog: PtaSet[] = []
function preparePtaNavigation(md: MarkdownRenderer) {
  ptaCatalog = buildPtaCatalog(md)
  ptaSidebars.clear()
  ptaSidebars.set('/c/pta/', buildPtaOverviewSidebar(ptaCatalog))
  for (const set of ptaCatalog) {
    ptaSidebars.set(set.route, buildPtaSetSidebar(set))
    for (const group of set.groups) {
      for (const [index, question] of group.questions.entries()) {
        ptaSidebars.set(question.link, buildPtaQuestionSidebar(set, group, index))
      }
    }
  }
}

/**
 * 中文友好的分词：CJK 逐字成词，英文/数字按整词，这样「指针数组」能命中含「指针」「数组」的页面。
 */
function tokenize(text: string, field?: string): string[] {
  const out: string[] = []
  // 查询与主标题保留完整题号。正文样例、目录和小节路径不额外加权。
  if (!field || field === 'title') {
    const number = text.trimStart().match(/^\d{1,2}-\d+(?=\s|$)/)?.[0]
    if (number) {
      out.push(number)
      // 标题仍能按单个数字检索；查询不再把 7 和 1 单独计入目录、样例的得分。
      if (!field) text = text.trimStart().slice(number.length)
    }
  }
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
  title: 'Rysta · Quiet Research Workspace',
  description: '个人知识库：C 语言复习笔记、PTA 题解与 STM32 嵌入式教程',
  // 内部设计与审计文档留在仓库里，但不进站点构建，也不进本地搜索索引；
  // research/_template.md 只是写作模板，同理排除（反链侧也会跳过下划线文件）。
  srcExclude: ['DESIGN/**', 'DESIGN.md', 'REDESIGN_AUDIT.md', 'research/_template.md'],
  // 页面标题沿用 VitePress 默认模板（页面名 | 站点名）；首页自动只用站点名，不再叠加
  // 复习笔记 / 专题页是独立 HTML，题解里可能残留外链，不做死链校验
  ignoreDeadLinks: true,

  // T4：栏目类、眉标数据、每页反向链接都在构建期注入（见 page-context.mts）。
  // 反向链接不再整张索引下发浏览器，单页只带自己那一小份。
  transformPageData(pageData) {
    injectPageContext(pageData as unknown as Parameters<typeof injectPageContext>[0], STAT_TOKENS)
    if (pageData.relativePath.startsWith('c/pta/')) {
      const route = toRoute(pageData.relativePath)
      const ptaSidebar = ptaSidebars.get(route)
      if (!ptaSidebar) throw new Error(`PTA 题集目录未收录：${route}`)
      Object.assign(pageData, { ptaSidebar })
      if (route === '/c/pta/') Object.assign(pageData, { ptaCatalog })
    }
  },

  // 正文里的 __KBSTAT:<key>__ 换成 scripts/kb-stats.mjs 派生的真数字；
  // 页面里没有令牌时直接返回原串，零开销。
  transformHtml(code) {
    if (!code.includes('__KBSTAT:')) return code
    return code.replace(/__KBSTAT:([A-Za-z0-9_.]+)__/g, (whole, key: string) => STAT_TOKENS[key] ?? whole)
  },

  // 搜索框在 Vue 水合完成前没有点击/快捷键监听：子页面冷启动时，用户若在水合前
  // 按 Ctrl+K 或点搜索按钮，只会看到按钮聚焦而弹不出面板。这里在 <head> 里先挂
  // 一个捕获阶段监听，把这次意图记下来；主题 onMounted 后补发一次点击。
  transformHead() {
    return [
      [
        'script',
        {},
        `(function () {
  window.__RST_SEARCH_READY__ = false;
  window.__RST_SEARCH_PENDING__ = false;
  function queue() {
    if (window.__RST_SEARCH_READY__) return false;
    window.__RST_SEARCH_PENDING__ = true;
    var btn = document.querySelector('#local-search button');
    if (btn) btn.focus();
    return true;
  }
  window.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key && event.key.toLowerCase() === 'k') {
      if (queue()) event.preventDefault();
    }
  }, true);
  window.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('#local-search button, .r-tools button') && queue()) event.preventDefault();
  }, true);
})();`
      ]
    ]
  },

  head: [
    ['link', { rel: 'alternate icon', type: 'image/x-icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/brand/favicon-32x32.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/brand/favicon-16x16.png' }],
    ['link', { id: 'rysta-icon', rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/brand/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/brand/apple-touch-icon.png' }],
    // 静态页默认浅色，挂载后图标及窗色跟随站内开关，而非操作系统。
    ['meta', { name: 'theme-color', content: '#f0eee6' }],
    // 只在首次访问时设默认值，保留访客主动选择的主题。
    [
      'script',
      {},
      "try{var k='vitepress-theme-appearance',m='rysta-theme-default',v=localStorage.getItem(k);if(!localStorage.getItem(m)){if(v!=='dark'&&v!=='light')localStorage.setItem(k,'light');localStorage.setItem(m,'1')}}catch(e){}"
    ]
  ],

  // VitePress 不读配置文件里的 build 键，Vite 的构建选项要放在 vite.build 里
  vite: {
    // 只下发目录页与静态 HTML 的例外列表，不把整张文档表打进客户端。
    define: {
      __RYSTA_INDEX_ROUTES__: JSON.stringify(listMarkdownFiles(docsRoot)
        .filter((file) => file.endsWith('/index.md')).map(toRoute)),
      __RYSTA_PUBLIC_HTML__: JSON.stringify(fs.readdirSync(path.join(docsRoot, 'public'), { recursive: true })
        .filter((file) => file.endsWith('.html')).map((file) => '/' + file.replaceAll('\\', '/')))
    },
    // 逐页渲染开始前把 dist 里的页面目录串行建好，见文件顶部 precreatePageDirs 注释
    plugins: [precreatePageDirsPlugin()],
    server: {
      watch: {
        // 编辑器/工具的原子写在目录里留 `.name.<pid>.<uuid>.tmpdir` 临时夹，
        // Windows 上 Vite 去 watch 这个文件会 EBUSY 直接把 dev server 打崩。
        ignored: ['**/*.tmpdir/**', '**/*.tmp']
      }
    },
    build: {
      target: 'esnext',
      // 不走 esbuild 压缩：Vite 的 vite:esbuild-transpile 会把每个产物 chunk（本地搜索索引约 3.7 MB）
      // 经 %TEMP% 临时文件交给 esbuild，本机上 esbuild 删除该临时文件时报 "remove …: Access is denied" 导致构建失败。
      // 站点只在本机/私有托管使用，产物不压缩即可。
      minify: false
    }
  },

  markdown: {
    // 保留旧稿的公式分词和 MathJax 回退，常规公式用 KaTeX 渲染。
    math: true,
    // 代码高亮：shiki 颜色是行内样式，CSS 改不动，所以自声明暖色主题
    // （见 shiki-warm.mts；light 为深咖暖语法，dark 为炭灰陶土，不用冷蓝默认）。
    theme: { light: warmLight, dark: warmDark },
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
        const set = state.tokens[idx].tag === 'h1' && state.env?.ptaSearchSet
        space.content = set ? ` · ${set} ` : ' '
        inline.children.push(space, linkOpen, symbol, new state.Token('link_close', 'a', -1))
      }
    },
    config(md) {
      md.use(articleSyntax)
      preparePtaNavigation(md)
      // transformHtml 只替换构建出来的 HTML，SPA 切页用的是 markdown 编译出来的 chunk，
      // 那里面还是 __KBSTAT:<key>__ 原文 —— 从章节页返回首页时就会露出占位符，
      // 长串把首页的表格挤成一行一个字。所以解析前先把占位符换掉，两条路径都干净。
      md.core.ruler.before('normalize', 'kbstat-tokens', (state) => {
        if (!state.src.includes('__KBSTAT:')) return
        state.src = state.src.replace(
          /__KBSTAT:([A-Za-z0-9_.]+)__/g,
          (whole: string, key: string) => STAT_TOKENS[key] ?? whole
        )
      })

      // 正文里指向 docs/public 静态页（.html / .pdf）的链接同样要整页跳转（侧栏 / 导航里的在 theme/index.ts 里处理）
      const defaultLink = md.renderer.rules.link_open
        ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        // 尊重作者显式写出的 target（例如 PDF 卡片要求 _blank 新标签打开）。
        if (STATIC_FILE.test(token.attrGet('href') ?? '') && token.attrGet('target') == null) token.attrSet('target', '_self')
        return defaultLink(tokens, idx, options, env, self)
      }

      // VitePress 1.6 只给围栏代码块加 v-pre；行内代码里的 `{{`（如 `int a[2][2] = {{1,2}};`）
      // 会被 Vue 当成插值，整页编译失败（404 + "Error parsing JavaScript expression"）。
      // 给行内 <code> 也加 v-pre，让 Vue 原样输出。
      const defaultCode: RenderRule = md.renderer.rules.code_inline
        ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) =>
        defaultCode(tokens, idx, options, env, self).replace(/^<code(?=[\s>])/, '<code v-pre')

      // STM32 教程带来的扩展：图注 <figure>、表格横向滚动、图片宽高与懒加载、
      // <!-- stick-scene --> → <StickScene>。只在 /stm32/ 生效（用相对路径判断）。
      stm32Markdown(md, { base: '/', docsRoot, scenes: stm32Scenes })

      // 两种渲染器都保留原始 TeX，供 theme/math-copy.ts 点击复制。
      const escapeAttr = (value: string) =>
        value
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\n/g, '&#10;')
      for (const rule of ['math_inline', 'math_block'] as const) {
        const renderMath = md.renderer.rules[rule]
        if (!renderMath) continue
        md.renderer.rules[rule] = (tokens, idx, options, env, self) => {
          const source = tokens[idx].content.trim()
          const tex = escapeAttr(source)
          const displayMode = rule === 'math_block'
          try {
            const html = katex.renderToString(source, { displayMode, strict: 'ignore', trust: false })
            return `<span v-pre class="tex-formula" data-tex="${tex}"${displayMode ? ' tabindex="0"' : ''}>${html}</span>`
          } catch {
            return renderMath(tokens, idx, options, env, self)
              .replace(/^<mjx-container\b/, (tag) => `${tag} data-tex="${tex}"`)
          }
        }
      }
    }
  },

  themeConfig: {
    siteTitle: 'RYSTA',
    logo: { light: '/brand/rysta-mark.svg', dark: '/brand/rysta-mark-dark.svg', alt: '' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/be-lu-ga/rysta-knowledge-hub' }],

    // 一级导航：Learn（课程选择）、Build（项目档案）、Research（论文与调研）、知识网络。
    // 具体笔记、PTA 题解、专题都在课程/知识侧栏里，进板块后再切换，避免顶层堆一排同级项。
    nav: [
      { text: 'Learn', link: '/learn/' },
      { text: 'Build', link: '/projects/' },
      { text: 'Research', link: '/research/' },
      { text: '知识网络', link: '/knowledge/' },
      { text: '书签', link: '/bookmarks/' }
    ],

    // 每门课一个前缀项；首页（/）不显示侧栏
    sidebar: {
      '/c/': buildCBaseSidebar(),
      '/stm32/': buildStm32Sidebar(),
      '/rc-embedded/': [
        { text: '🤖 课程总览', link: '/rc-embedded/' },
        { text: '📚 课件（6 讲）', collapsed: false, items: [...RC_LECTURES] },
        { text: '💻 例程（14 个）', collapsed: false, items: RC_EXAMPLE_GROUPS }
      ],
      '/learn/mathematical-analysis/': [
        { text: '📖 数学分析总览', link: '/learn/mathematical-analysis/' }
      ],
      '/learn/ai-book/': [
        { text: '📕 自学教材总览', link: '/learn/ai-book/' }
      ],
      '/learn/circuit-programming/': [
        { text: '📖 电路基础总览', link: '/learn/circuit-programming/' },
        {
          text: '⚡ 九章 · 仿真讲义重排',
          collapsed: false,
          items: [
            { text: '01 基本概念与基本定律', link: '/learn/circuit-programming/chapters/01-basic-concepts' },
            { text: '02 电阻电路的分析方法与定理', link: '/learn/circuit-programming/chapters/02-resistive-theorems' },
            { text: '03 正弦交流电路的稳态分析', link: '/learn/circuit-programming/chapters/03-sinusoidal-steady-state' },
            { text: '04 谐振电路与互感', link: '/learn/circuit-programming/chapters/04-resonance-and-mutual' },
            { text: '05 三相交流电路的仿真实验', link: '/learn/circuit-programming/chapters/05-three-phase' },
            { text: '06 非正弦周期电路的仿真分析', link: '/learn/circuit-programming/chapters/06-nonsinusoidal' },
            { text: '07 线性动态电路的时域分析', link: '/learn/circuit-programming/chapters/07-dynamic-circuits' },
            { text: '08 二端口网络参数的测量', link: '/learn/circuit-programming/chapters/08-two-port' },
            { text: '09 NI Multisim 11 基本操作', link: '/learn/circuit-programming/chapters/09-multisim-basics' }
          ]
        }
      ],
      '/learn/linear-algebra/': [
        { text: '📖 线性代数总览', link: '/learn/linear-algebra/' },
        {
          text: '📚 上篇 · 分章梳理',
          collapsed: false,
          items: [
            { text: '01 行列式', link: '/learn/linear-algebra/chapters/01-determinants' },
            { text: '02 矩阵', link: '/learn/linear-algebra/chapters/02-matrices' },
            { text: '03 向量组', link: '/learn/linear-algebra/chapters/03-vector-systems' },
            { text: '04 线性方程组', link: '/learn/linear-algebra/chapters/04-linear-equations' },
            { text: '05 特征值与特征向量', link: '/learn/linear-algebra/chapters/05-eigenvalues' },
            { text: '06 二次型', link: '/learn/linear-algebra/chapters/06-quadratic-forms' },
            { text: '07 空间解析几何', link: '/learn/linear-algebra/chapters/07-analytic-geometry' }
          ]
        },
        {
          text: '🧩 下篇 · 综合专题',
          collapsed: false,
          items: [
            { text: '专题一 · 矩阵运算、抽象行列式与高次幂', link: '/learn/linear-algebra/topics/01-matrix-operations' },
            { text: '专题二 · 秩的综合应用', link: '/learn/linear-algebra/topics/02-rank' },
            { text: '专题三 · 向量组、线性方程组与矩阵方程', link: '/learn/linear-algebra/topics/03-vector-equations' },
            { text: '专题四 · 等价、相似与合同辨析', link: '/learn/linear-algebra/topics/04-equivalence-similarity-congruence' },
            { text: '专题五 · 线性空间、线性变换与欧氏空间（选学）', link: '/learn/linear-algebra/topics/05-linear-spaces-and-transformations' }
          ]
        },
        { text: '⚡ 速查 · 线代 10 页纸', link: '/learn/linear-algebra/cheatsheet' }
      ],
      '/learn/english/': [
        { text: '📖 英语总览', link: '/learn/english/' },
        { text: '🧭 做题手册', link: '/learn/english/exam-handbook' },
        {
          text: '✍️ 作文',
          collapsed: false,
          items: [
            { text: '作文总览', link: '/learn/english/writing/' },
            { text: '万能模板与五选三', link: '/learn/english/writing/template' },
            { text: '四级作文预测 5 篇', link: '/learn/english/writing/cet4' },
            { text: '六级作文预测 5 篇', link: '/learn/english/writing/cet6' }
          ]
        },
        {
          text: '📚 单词',
          collapsed: false,
          items: [
            { text: '词汇总览', link: '/learn/english/vocabulary/' },
            { text: '考前 50 分高频词', link: '/learn/english/vocabulary/high-frequency' },
            { text: '主题词汇 01–04', link: '/learn/english/vocabulary/themes-01-04' },
            { text: '主题词汇 05–08', link: '/learn/english/vocabulary/themes-05-08' },
            { text: '主题词汇 09–12', link: '/learn/english/vocabulary/themes-09-12' },
            { text: '同义替换 100 组', link: '/learn/english/vocabulary/synonyms-100' },
            { text: '语法填空 30 题', link: '/learn/english/vocabulary/quiz-30' },
            { text: '阅读替换 60 组', link: '/learn/english/vocabulary/reading-replacements' },
            { text: '精读总览（35 篇）', link: '/learn/english/vocabulary/reading/' },
            { text: '精读 CET-4 · 第 1 组（5 篇）', link: '/learn/english/vocabulary/reading/cet4-01' },
            { text: '精读 CET-6 · 第 1 组（5 篇）', link: '/learn/english/vocabulary/reading/cet6-01' }
          ]
        },
        {
          text: '🔁 翻译',
          collapsed: false,
          items: [
            { text: '翻译总览', link: '/learn/english/translation/' },
            { text: '必考语言点 01–09', link: '/learn/english/translation/language-points-01' },
            { text: '必考语言点 10–18', link: '/learn/english/translation/language-points-02' },
            { text: '四级翻译预测 5 篇', link: '/learn/english/translation/cet4' },
            { text: '六级翻译预测 5 篇', link: '/learn/english/translation/cet6' }
          ]
        }
      ],
      '/knowledge/': [
        { text: '🕸️ 知识入口', link: '/knowledge/' },
        {
          text: '🧭 跨课程专题',
          collapsed: false,
          items: [
            { text: '专题总览', link: '/knowledge/topics/' },
            { text: '内存与地址空间', link: '/knowledge/topics/memory-and-address-space' },
            { text: '中断、并发与实时', link: '/knowledge/topics/interrupt-and-concurrency' },
            { text: '通信、缓冲与 DMA', link: '/knowledge/topics/communication-and-buffers' },
{ text: 'C 语言：从语法到指针', link: '/knowledge/topics/c-syntax-to-pointers' },
{ text: '信号、阻抗与采样', link: '/knowledge/topics/signal-impedance-sampling' }
          ]
        },
        {
          text: '🗺️ 知识地图',
          collapsed: false,
          items: [
            {
              text: '地图总览',
              link: '/knowledge/maps/'
            },
            { text: '嵌入式系统全景', link: '/knowledge/maps/embedded-systems-map' },
            { text: '计算机组成与运行原理', link: '/knowledge/maps/computer-organization-map' }
          ]
        }
      ],
      '/projects/': [
        { text: '📦 项目总览', link: '/projects/' },
        {
          text: '🏗️ 计算机体系结构',
          collapsed: false,
          items: [
            { text: 'Nand2Tetris', link: '/projects/nand2tetris' },
            { text: 'Learn-FPGA / FemtoRV', link: '/projects/learn-fpga' }
          ]
        },
        {
          text: '🔧 嵌入式与机器人',
          collapsed: false,
          items: [{ text: 'UICRM-Embedded', link: '/projects/uicrm-embedded' }]
        },
        {
          text: '🧠 AI 从零实现',
          collapsed: false,
          items: [
            { text: 'micrograd', link: '/projects/micrograd' },
            { text: 'AI from First Principles', link: '/projects/ai-from-first-principles' }
          ]
        }
      ],
      '/research/': [
        { text: '🔬 Research 总览', link: '/research/' },
        {
          text: '🧱 芯片与体系结构',
          collapsed: false,
          items: [
            { text: '方向总览', link: '/research/architecture/' },
            { text: '体系结构的黄金时代', link: '/research/architecture/golden-age-arch' },
            { text: 'Roofline 模型', link: '/research/architecture/roofline' },
            { text: 'TPU v1 剖析', link: '/research/architecture/tpu-v1' }
          ]
        },
        {
          text: '🧠 AI 核心架构',
          collapsed: false,
          items: [
            { text: '方向总览', link: '/research/ai-core/' },
            { text: 'ResNet', link: '/research/ai-core/resnet' },
            { text: 'Transformer', link: '/research/ai-core/transformer' },
            { text: 'FlashAttention', link: '/research/ai-core/flash-attention' }
          ]
        },
        {
          text: '📟 端侧 AI / TinyML',
          collapsed: false,
          items: [
            { text: '方向总览', link: '/research/tinyml/' },
            { text: 'MCUNet', link: '/research/tinyml/mcunet' }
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
        // 只给搜索用的渲染结果补题集名；页面标题和已生成的锚点保持原样。
        _render(src, env, md) {
          const set = /^c\/pta\/([^/]+)\/[^/]+\/[^/]+\.md$/.exec(env.relativePath)?.[1]
          if (set) Object.assign(env, { ptaSearchSet: SETS[set] ?? set })
          const html = md.render(src, env)
          return env.frontmatter?.search === false ? '' : html
        },
        miniSearch: {
          options: { tokenize },
          searchOptions: { fuzzy: (term: string) => term.includes('-') ? false : 0.2 }
        },
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清除查询',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    }
  }
})
