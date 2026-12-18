# Rysta 2.0 · T0 架构审计报告

> 阶段：T0（只读审计）· 状态：**已由用户确认**（2026-12-07）· **T0.5 内容修复已完成**（记录见 §7）· **T1 设计系统已落地、待验收**（记录见 §8）
> 仓库：`C:\Users\Rysta\Documents\deepseek-harness\default-workspace\c-kb`
> 审计分支：`main`（与 `origin/main` 同步，工作区干净）；实施分支：`feature/rysta-2.0`
> 审计性质：T0 全程只读，未改动仓库文件；本文件是在用户确认 10 项决策后补提交的审计归档。
> 结论：**可以按「扩展 DefaultTheme + CSS Token」推进，不需要重建主题；3 个内容级问题已在 T0.5 修复。**

---

## 0. 审计范围与方法

只读手段，全部不写仓库：

| 手段 | 具体做法 | 产出 |
|---|---|---|
| Git 审计 | `git status` / `git log --format` / `rev-list --count` | 分支干净；8 次提交，全部在 2026-12-07 |
| 源码通读 | 逐行读 `config.mts`(13.2KB)、`theme/index.ts`、`style.css`、`stm32.css`(473 行)、两个 `.vue`、`plugins/stm32-markdown.mts`(246 行)、`deploy.yml`、根目录 4 个 ps1/mjs 脚本、`package.json` | 见 §2 |
| 产物解析 | 解析本地已有 `docs/.vitepress/dist`（1684 文件） | 页面/资源/索引体积、插件注入结果 |
| 自写只读脚本 | `_tmp/linkcheck.mjs`：扫描 420 个 md 的 2289 个链接与锚点 | 0 坏链、1 坏锚点、61 页公式泄漏 |
| 真实渲染 | `npx vitepress preview docs --port 4173`（读 dist，不写源码）+ Playwright（`--browser msedge`） | 1600/1440/1280/1024/960/768/390 七档截图；亮/暗两套 |
| 干净构建 | `git clone --local` 到 `_tmp/rysta-build`，junction 复用 node_modules，跑 `npm run build:docs` | 构建通过 42.28s；验证了 CI 命令可复现 |

---

## 1. 结论摘要（先看这页）

### 1.1 一句话结论

现有站点的**内容与导航架构是健康的**（0 坏链、构建可复现、组件职责清晰），

问题集中在**视觉层缺失设计系统**、**两套并列的视觉语言**、**少量内容渲染缺陷**，

可以用「Token + CSS 覆盖 + 1~2 个新组件」完成 2.0，不需要重写主题。

### 1.2 必须知道的 8 个事实

| # | 事实 | 依据 |
|---|---|---|
| 1 | 主题是 `extends: DefaultTheme`，**没有自定义 Layout**，也没有覆写任何主题组件 | `theme/index.ts:11-65` |
| 2 | 全站布局由 **DefaultTheme 的 scoped CSS** 决定：正文 `max-width: 688px`，不是变量 | dist 实测 1600px 下正文 688px |
| 3 | 现有两种视觉语言：C 课程 = VitePress 无衬线；STM32 = 书卷风宋体 + 米色（`.stm32` 作用域，473 行） | `theme/stm32.css` |
| 4 | 代码复制、主题切换、防闪烁、搜索、TOC 高亮**全部是 VitePress 原生能力，已可用** | dist HTML / `check-dark-mode` 内联脚本 |
| 5 | **61 个页面泄漏字面 `$$`（共 850 处）**，因为 `$$x$$` 只在行首成块时才渲染 | `实验3-3 简单计算器` 等 dist 页面 |
| 6 | 内容规模：**420 个 md**（C 359 / STM32 60 / 首页 1），STM32 = 47 章 + 6 附录 + 4 速查表 + 1 指南，C = 9 篇笔记 + 3 篇专题 + 343 道 PTA | 目录计数 |
| 7 | 链接基线干净：2289 个链接 **0 坏链**，仅 **1 个坏锚点** | `_tmp/linkcheck.mjs` |
| 8 | 仓库只有 **8 次提交、全部在 2026-12-07**，没有可靠的「更新时间」数据源 | `git log` |

### 1.3 问题分级

| 级别 | 问题 | 影响 |
|---|---|---|
| **P0** | 61 个页面 `$$` 公式原样显示 | 内容正确性；任务书「公式不能被截断」直接不达标 |
| **P0** | 1 个坏锚点（`44-manual-reconciliation-hallucination.md:58`） | 内部跳转失效 |
| **P0** | 总览写「专题页 5 篇」，实际 3 篇；首页同 | 数据不实（任务书明令禁止） |
| **P1** | 两套视觉语言（无衬线 C / 书卷宋体 STM32），没有共享 Token | 品牌统一的前提障碍 |
| **P1** | 正文 688px，目标 760–820px；侧栏实测 352px，目标 240–260px | 布局必须重写，而且受 scoped CSS 特异性限制 |
| **P1** | C 课程表格没有横向滚动包裹（只有 STM32 有） | 390px 下首列被挤成逐字竖排 |
| **P1** | 4 个孤儿 HTML（合计约 4.0MB，其中 3.4MB 是知识点总目录）仍随站点发布 | 体积与「入口已下线」状态不一致 |
| **P1** | 无 favicon / 无 `head` 配置 / 无 OG 与主题色 meta | 品牌识别缺失 |
| **P2** | 桌面端没有「回到顶部」按钮（只有移动端本页目录下拉里有） | 验收项 11.2 无法直接勾选 |
| **P2** | `/c/pta/` 没有总览页（只有 3 个题集各自的 index） | 导航完整性小缺口 |
| **P2** | 最近更新时间无可靠数据源 | T2 的 Recently Updated 建议不做 |
| **P2** | `23-context-switch-porting.md` 重复嵌入同一个 `ch23-pendsv` 场景两次 | 渲染出两段相同动画，内容层小瑕疵 |
| **P2** | 搜索首屏需加载 6.1MB 索引（gzip 1.27MB） | 首次搜索有等待感 |
| **P2** | 正文优先使用 Inter（默认主题自带），中文靠系统回退 | 中英混排基线不稳，T1 改字体栈 |

> **T0.5 已完成（2026-12-07）**：上表 3 个 P0（公式、坏锚点、专题页文案）与 P1 的「孤儿 HTML」已修复——61 页字面 `$$` 归零、新旧锚点均可跳转、文案改为 3 篇、4 个 HTML 移出 `public/`（产物少 4 页、约 4MB）。执行与回归证据见 §7。

---

## 2. A · 架构审计

### 2.1 技术栈

| 项 | 实测值 |
|---|---|
| 框架 | VitePress **1.6.4**（`^1.6.0`） |
| 运行时 | Vue **3.5.47**，`type: module` |
| 依赖总数 | **仅 3 个 devDependencies**：`vitepress`、`vue`、`markdown-it-mathjax3 ^4.3.2` |
| 本地 Node | v24.22.0 / npm 11.19.1 |
| CI Node | 20（`actions/setup-node@v4`） |
| 语言 | TypeScript（`.mts` / `.ts`），无 ESLint/Prettier/测试框架 |
| 部署 | GitHub Actions → Pages，`npm ci` + `npm run build:docs` |

没有 UI 框架、没有状态管理、没有后端。**技术约束与任务书 8.1 完全一致，无需任何新增运行时依赖即可完成 2.0。**

### 2.2 目录与内容规模

```
c-kb/
├─ docs/
│  ├─ index.md            首页（VitePress home 布局，26 行）
│  ├─ c/
│  │  ├─ index.md          C 课程总览（手写，63 行）
│  │  ├─ notes/            9 篇（ch01–ch07 + appendix-a + extras）
│  │  ├─ topics/           3 篇专题（format-spec / math-func / string-func）
│  │  └─ pta/              3 个题集、346 个 md（343 题 + 3 个总览）
│  ├─ stm32/
│  │  ├─ index.md          教程总览（手写，57 行）
│  │  ├─ onramp/ v0…v7/    47 章
│  │  ├─ appendix/         6 篇
│  │  ├─ cheatsheets/      4 篇速查表 + 1 个未被引用的 README
│  │  └─ guides/           1 篇本站自写指南
│  ├─ public/              398 文件：images 200 / anim 81 / figures 57 / arch 23 / c 22 / scenes 15
│  └─ .vitepress/
│     ├─ config.mts        13.2KB
│     ├─ theme/{index.ts, style.css(34 行), stm32.css(473 行), components/*.vue}
│     ├─ plugins/stm32-markdown.mts
│     └─ data/{stm32-manifest.json, scenes.json, quizzes/*.json ×14}
├─ tools/                  导入与转换脚本（pandoc / PTA / STM32）
├─ sync-content.ps1        派生内容同步（11KB）
├─ update-site.ps1         一键刷新→构建→推送（9.7KB）
└─ .github/workflows/deploy.yml
```

### 2.3 `config.mts` 分解

| 区段 | 作用 | 改造影响 |
|---|---|---|
| 路径常量 | `docsRoot` 等从 `import.meta.url` 派生 | 无需改 |
| `stm32Manifest` / `stm32Scenes` | 直接 `JSON.parse` 两份数据文件 | 唯一数据源，禁另建 |
| `buildStm32Sidebar()` | 总览 + guides 扫描 + 8 个卷组 + cheatsheets 扫描 + 附录 | 只改样式不可改结构 |
| `buildNotesSidebar()` | 扫 `c/notes/*.md`，按 `notesOrder` 排序（chNN→`0-NN`） | 同上 |
| `buildPtaSidebar()` | 扫 `c/pta/*/index.md` 题集 → 子目录题型分组（带题数） | 同上 |
| `TOPIC_PAGES` | 3 条硬编码专题 | 与首页文案「5 篇」不一致 |
| `tokenize()` | **中文按字切分** + 英文整词小写 | 中文搜索的关键，必须保留 |
| `themeConfig.nav` | 仅 2 项：💻 C 语言 / 🔧 STM32 | RESTYLE |
| `themeConfig.sidebar` | 按 `/c/` `/stm32/` 前缀匹配 | RESTYLE |
| `outline` | `[2, 3]`，label「本页目录」 | RESTYLE |
| `lastUpdated` | **false** | 「最近更新」无数据源 |
| `search` | `provider: 'local'` + miniSearch tokenizer | 保留，只改弹窗外壳 |
| `vite.build.minify` | **false**（本机 esbuild 删临时文件报 Access denied 的规避） | 不要打开，否则本机构建会挂 |
| `markdown.anchor` | 去 `{#id}` 后生成 aria-label | 关系到现有 `{#…}` 锚点，禁改语义 |
| `markdown.config` | ①`link_open` 给 `/…html` 与 `/…pdf` 加 `target=_self`；②`code_inline` 插 `v-pre` | 两个都是修复性补丁，禁删 |
| `ignoreDeadLinks` | **true** | 坏链不会在构建期暴露，需要外部脚本兜底 |

### 2.4 主题继承与扩展点

```
DefaultTheme (vitepress/theme)
   └─ docs/.vitepress/theme/index.ts
        ├─ extends: DefaultTheme            ← 唯一入口，未自定义 Layout
        ├─ enhanceApp: 注册 QuizBank / StickScene / click 修补
        ├─ setup(): 表格无障碍 + 打印展开 details
        └─ import './style.css' + './stm32.css'
```

可用的扩展点只有四类，T1–T4 全部落在其中：

1. **CSS 覆盖**（`--vp-*` 变量、`#app` 前缀选择器、新的 token 文件）；
2. **`extendTheme` 未使用的能力**：可用 `Layout` / `VPHome` 等插槽（VitePress 1.6 提供 `h` / `useData` / 插槽机制），但目前未用；
3. **`markdown.config` 与插件**（只影响 Markdown → HTML）；
4. **`config.mts` 的数据与文案**（导航、侧栏、搜索翻译）。

> 风险提示：**没有 `Layout` 插槽意味着「首页新结构」要么改 `docs/index.md` 的 Markdown，要么新增一个包装组件。** 后者属于任务书定义的 CREATE，必须先论证（见 §3.2）。

### 2.5 布局与断点（实测）

1600×1000，`/c/notes/ch05`：

| 区域 | 实测 | 目标（任务书） | 差距 |
|---|---|---|---|
| 顶部导航 | 高 64px，通栏 | — | 只需视觉 |
| 左侧栏 | **352px**（含内边距；`--vp-sidebar-width: 272px`） | 240–260px | 需收窄 + 改栏目内边距 |
| 正文容器 | **688px**（`max-width`） | 760–820px | +72～132px，受 scoped CSS 限制 |
| 右侧 TOC | 外框 256 / 内层 224px | 190–220px | 略收 |
| 文/栏间距 | 正文左侧 112px、至 TOC 80px | — | 空间分配需重算 |

响应式行为：

| 断点 | 行为 |
|---|---|
| ≥1280 | 三栏：侧栏 + 正文 + TOC |
| 960–1279 | 两栏：侧栏 + 正文，**TOC 关闭**（`display:none`） |
| <960 | 单栏：侧栏变抽屉（汉堡），出现「目录 / 本页目录」本页导航条 |
| <768 | 无侧栏、无 TOC；正文通栏（padding 24px） |

七档实测的正文宽度：1600/1440/1180/768 → 688px；1280/1024 → 624px；960 → 560px；390 → 342px。所有档位 `document.scrollWidth === innerWidth`，**无整页横向溢出**。

### 2.6 CSS 组织（三层）

| 层 | 文件 | 现行职责 | 改造策略 |
|---|---|---|---|
| 框架层 | `vitepress/dist/client/theme-default/styles/*` + 组件 scoped CSS | 全部布局与基础组件 | 只覆盖，不改 |
| 全站层 | `theme/style.css`（34 行） | 仅 4 组表格修补：空表头隐藏、C 总览 nowrap、PTA 固定列宽、notes 第二列最小宽 | 升级为「Token + 排版 + 修补」三部分 |
| 课程层 | `theme/stm32.css`（473 行） | `.stm32` 书卷风：变量、衬线正文、justify、首行缩进、表格、figure、quiz、print | 改成引用全局 token 的变体，保留结构 |

**特异性风险（必须记录）**：

- `theme/style.css` 在 `DefaultTheme` 之后 import，但顺序不等于胜出；
- 默认主题的正文宽度是 `.VPDoc.has-aside .content-container { max-width: 688px }`，而我们的覆盖若写成同选择器，可能被 scoped 属性选择器压住；
- 结论：T1 起所有布局覆盖统一加 `#app` 前缀（`#app .VPDoc.has-aside .content-container`），并在 1600/1280/768 三档实测，不靠"应该能覆盖"。

### 2.7 导航数据来源（禁止复制第二份）

| 导航 | 来源 | 生成方式 |
|---|---|---|
| 顶部 nav | `config.mts` 手写 2 项 | 静态 |
| C 笔记 | 文件系统扫描 `docs/c/notes/*.md` | 运行时（构建期） |
| C 题集 | 扫描 `docs/c/pta/*/index.md` + 子目录 + 标题 | 运行时 |
| C 专题 | `TOPIC_PAGES` 硬编码 3 条 | 静态 |
| STM32 卷册 | `data/stm32-manifest.json` | 数据驱动 |
| STM32 指南/速查/附录 | 文件系统扫描 | 运行时 |

→ 改造只能改渲染样式，**不得把这些数据搬进 Vue 组件或第二份 JSON**。

### 2.8 搜索

- `provider: 'local'`，miniSearch，自定义 `tokenize`（CJK 逐字 + 英文整词）。
- 实测输入「中断」→ 32 条结果，命中词高亮，键盘 ↑↓/Enter/Esc 可用，中文有效。
- 索引：`@localSearchIndexroot.*.js` **6.12MB**（gzip 1.27MB、brotli 0.69MB），搜索组件 chunk 235.5KB。
- 首屏不加载，点击/⌘K 才拉取；首次打开有可感知等待。
- 改造范围：**只做外观与动效**（弹窗宽度、结果卡、分组标题、快捷键提示），不得自建索引。

### 2.9 主题切换与防闪烁

- `VPSwitchAppearance` 自带 light/dark/auto 三态，写 `localStorage['vitepress-theme-appearance']`。
- dist HTML `<head>` 内联了 `<script id="check-dark-mode">`，在首帧前给 `<html>` 加 `dark` 类 → **默认已无闪烁**，不需要额外方案。
- 实测：脚本注入 localStorage 后刷新，`<html class="dark">` 生效，抽查的 C 与 STM32 页面全部正确换色。
- 改造范围：开关的样式与位置。

### 2.10 Markdown 扩展链

```
md ──► markdown-it
        ├─ math: markdown-it-mathjax3（$$…$$ 仅块级）
        ├─ anchor: 自定义 permalink（去 {#id}）
        ├─ config 补丁 ① link_open → 静态页 target=_self
        ├─ config 补丁 ② code_inline → 插 v-pre
        └─ stm32Markdown(md)  ← 仅 docs/stm32/ 生效
             ├─ stick-scene 注释 → <StickScene scene="…" />
             ├─ 单图段落 → <figure class="book-figure"> + figcaption
             ├─ table → <div class="table-scroll">
             └─ image → width/height + loading=lazy / decoding=async
        └─ Vue 编译（SSR）→ VitePress 页面
```

关键结论：**表格横滚包裹只对 STM32 生效**（`isStm32(env)` 守卫），这是 C 课程表格在手机上变形的直接原因。

### 2.11 组件注册与调用关系

```
data/quizzes/*.json ──► QuizBank.vue ──(app.component)──► md 中的 <QuizBank chapter="…"/>
data/scenes.json    ──► StickScene.vue ──(app.component)──► 插件注入的 <StickScene scene="…"/>
                                    └─ 动态 <script src="/scenes/stick.js"> + /scenes/<id>.js
public/images/**    ──► 插件渲染成 <figure> / 直接 ![]()
public/anim/**      ──► 页面内 <img>/<video> 引用
```

- `QuizBank`：函数式，纯静态展示，无答题状态；按文件名匹配 JSON，找不到直接 `throw`。
- `StickScene`：自定义元素 + `<noscript>` 回退图，`prefers-reduced-motion` 未处理。
- 二者都用 `import.meta.glob` 在构建期打包，**无运行时请求**（除 scene js）。

### 2.12 部署流程

| 场景 | 命令 | 依赖 |
|---|---|---|
| 本地开发 | `npm run dev`（先 `sync`） | **Windows 本机** `D:\日常学习`、`output\pta`、pandoc |
| 本地构建 | `npm run build`（先 `sync`） | 同上 |
| CI 构建 | `npm ci && npm run build:docs` | 无（派生内容已提交） |
| 发布 | Actions → `actions/deploy-pages@v4` | Pages 源必须是 GitHub Actions |

- `base` 未设置 → 默认 `/`；因为仓库名是 `be-lu-ga.github.io`，根路径部署成立。
- 站内大量 `/c/...` 绝对链接，**只有根路径部署才不失效**（README 已写明）。
- `ignoreDeadLinks: true`：构建期不会因为坏链接失败 → T5 必须用外部脚本回归。
- 构建耗时：干净构建 42.28s；产物 1684 文件 / 181.2MB（含 6.1MB 搜索索引、30.5MB 未压缩 JS、14.7MB 图片）。

### 2.13 性能画像

| 指标 | 数值 |
|---|---|
| 单页 HTML（gzip） | 23KB（首页）/ 45KB（gpio）/ 42KB（典型 PTA）/ 66KB（代码密集 PTA） |
| 最大单页 | 571KB HTML（`算法16-3 基于动态规划的离散背包问题近似算法`，含 124 个 MathJax 容器） |
| 首屏 JS | 框架 chunk + 主题 chunk + 页面 `lean.js` chunk，按路由拆分、按需加载 |
| 图片 | 200 张 / 12.3MB，全部为静态资源，未见超尺寸加载 |
| 搜索 | 6.1MB 索引按需加载（gzip 1.27MB） |
| 字体 | 14 个 woff2 / 0.6MB，是 VitePress 默认主题自带的 **Inter 子集**；实测正文 `font-family` 以 Inter 起头，中文靠系统字体回退 → **T1 必须改成中文优先的字体栈**，否则中英混排基线不稳 |

结论：**性能没有明显地基问题**；改版只需守住「不新增运行时依赖、不引入大字体文件、不把布局样式写成组件内联」。

### 2.14 内容完整性基线（回归基准）

| 项 | 基线值 | 说明 |
|---|---|---|
| Markdown 页 | 420 | 改版后必须仍为 420（除非用户批准新增） |
| 路由 | 420 页 + 404 | `dist` 425 HTML = 420 页 + 404 + 4 个 public 静态页 |
| 内部链接 | 2289 个，**0 坏链** | T5 用同一脚本回归 |
| 坏锚点 | **1**（`44-manual-reconciliation-hallucination.md:58`） | 见 §5.4 |
| 公式 | 140 页渲染正常，**61 页泄漏 `$$`（850 处）** | 数据源问题，非渲染器问题 |
| 代码块 | C 3346 / STM32 616 个围栏标记（成对即代码块） | 复制按钮全部存在 |
| 表格 | C 3395 行 / STM32 4477 行 | C 缺横滚包裹 |
| 图片 | C 18 张 / STM32 342 张 | 全部有 alt 或图注（抽样） |
| 显式锚点 | C 笔记大量 `{#…}`（如 `ch05.md:23`） | 改版不得改变 slug 规则 |

---

## 3. B · 组件盘点表

> 处理方案仅允许 REUSE / EXTEND / RESTYLE / REPLACE / CREATE。**本阶段全部为「建议」，未实施。**

| 功能 | 现有组件 / 实现 | 文件路径 | 当前职责 | 方案 | 说明 |
|---|---|---|---|---|---|
| 主题入口与继承 | `extends: DefaultTheme` | `docs/.vitepress/theme/index.ts` | 主题扩展、组件注册、静态页跳转、打印/无障碍 | **EXTEND** | 唯一入口；不新增 Layout，除非必要 |
| 全局布局外壳 | DefaultTheme `Layout` → `VPNav / VPSidebar / VPDoc / VPDocAside / VPLocalNav` | `node_modules/vitepress/dist/client/theme-default` | 三栏布局与全部响应式 | **EXTEND**（CSS 覆盖） | REPLACE 等于重建主题，任务书禁止 |
| 顶部导航 | `themeConfig.nav` 2 项 | `config.mts` | 一级入口 | **RESTYLE** | 结构不变 |
| 全局搜索 | VitePress Local Search + 自定义 `tokenize` + 中文 translations | `config.mts`（`themeConfig.search`） | 全文检索、⌘K、键盘操作、结果高亮 | **REUSE** + **RESTYLE** | 索引与中文分词已达标，只改弹窗外壳 |
| 主题切换 | `VPSwitchAppearance` + `check-dark-mode` 内联脚本 | DefaultTheme / dist `<head>` | 明暗切换、记忆、防闪烁 | **REUSE** | 无需自建，最多 RESTYLE 图标 |
| 左侧栏（C） | `buildNotesSidebar` / `buildPtaSidebar` / `TOPIC_PAGES` | `config.mts` | 笔记、题集、专题导航 | **RESTYLE** | 数据生成逻辑不动 |
| 左侧栏（STM32） | `buildStm32Sidebar` + `stm32-manifest.json` | `config.mts` + `data/` | 8 卷 + 指南 + 速查 + 附录 | **RESTYLE** | 唯一数据源 |
| 右侧 TOC | `VPDocOutlineItem` + `outline: [2,3]` | DefaultTheme / `config.mts` | 章节跳转、scrollspy 高亮 | **RESTYLE** | 高亮逻辑内置 |
| 回到顶部 | 仅 `VPLocalNavOutlineDropdown`（移动端下拉内） | DefaultTheme | 桌面端无按钮 | **CREATE**（T4，需批准） | 现有能力覆盖不到桌面；可用 30 行原生组件实现 |
| 首页 | `layout: home` + `hero` / `features`（内置 `VPHome`） | `docs/index.md` | 品牌门面 | **EXTEND**（+ 可能 CREATE 1 个） | home 布局没有 Research Areas / Current Work / Footer 插槽 |
| 文章渲染 | `VPDoc` + `.vp-doc` + 自定义容器 | DefaultTheme + `stm32-markdown.mts` | 正文排版 | **RESTYLE** + **EXTEND** | 排版统一，表格横滚下放到全站 |
| 代码块与复制 | shiki 双主题（`github-light` / `github-dark`）+ 内置 `.copy` 按钮 | DefaultTheme | 高亮、复制、横向滚动 | **REUSE** + **RESTYLE** | 已兼容两套主题 |
| 数学公式 | `markdown-it-mathjax3 4.3.2` + `math: true` | `config.mts` | TeX → MathJax SVG | **REUSE**（修数据） | 渲染器没问题，是 `$$` 用错位置 |
| QuizBank | `app.component` 注册，读取 `data/quizzes/*.json` | `theme/components/QuizBank.vue` | 章末自测卡片 | **REUSE**（**RESTYLE** 卡片） | 纯静态，无状态 |
| StickScene | 动态加载 `public/scenes/*.js` 自定义元素 | `theme/components/StickScene.vue` | 手绘原理动画 | **REUSE** | 需补 reduced-motion 与键盘可用性（可选） |
| STM32 Markdown 扩展 | `stick-scene` 注释、figure、表格包裹、图片尺寸/lazy | `plugins/stm32-markdown.mts` | 正文增强 | **REUSE** + **EXTEND** | 扩展点：表格包裹放宽到全站 |
| 全站样式 | 4 组表格修补 | `theme/style.css` | 表格列宽/空表头 | **EXTEND** | 升级为 Token + 排版规则 |
| STM32 专属样式 | `.stm32` 书卷风（473 行） | `theme/stm32.css` | 衬线正文、米色纸面、figure/quiz/print | **EXTEND** | 保留结构，换用全局 token 变量 |
| 页面级样式钩子 | `c-overview` 前缀容器（`c-notes` / `c-pta`）、`<kbd>` | `docs/c/index.md` | 总览表格样式 | **REUSE** | class 名保持，避免改内容 |
| 静态页跳转补丁 | 捕获阶段给 `/…html`、`/…pdf` 链接加 `target=_self` | `theme/index.ts:18-27` | 让 public 静态页可正常跳转 | **REUSE** | 若清理孤儿页仍建议保留 |
| STM32 表格无障碍 | `enhanceStm32Tables`（tabIndex / role / aria-label） | `theme/index.ts:33-45` | 宽表可聚焦滚动 | **EXTEND** | 与「全站表格横滚」合并实现 |
| 打印与折叠 | `beforeprint` 展开 `details`，`afterprint` 还原 | `theme/index.ts:47-63` | 打印不丢答案 | **REUSE** | 不要动 |
| 部署 | Actions `build:docs` → Pages | `.github/workflows/deploy.yml` | CI 发布 | **REUSE** | 不改工作流 |
| 内容同步 | `sync-content.ps1` + `tools/*` | 根目录 / `tools/` | PTA、STM32 派生 | **REUSE** | T0–T4 不执行 |

### 3.1 组件调用链（现状）

```
docs/index.md ─ layout:home ──► VPHome（hero + features，无插槽）
docs/c/**     ──► VPDoc（默认排版，无插件）
docs/stm32/** ──► stm32Markdown 插件 ──►
                 ├─ <StickScene>  ──► StickScene.vue ──► /scenes/*.js
                 ├─ <figure class="book-figure"> ──► stm32.css
                 ├─ <div class="table-scroll">    ──► stm32.css
                 └─ <QuizBank chapter>            ──► QuizBank.vue ──► data/quizzes/*.json
```

### 3.2 唯一可能需要 CREATE 的位置

| 候选 | 必要性论证 | 结论 |
|---|---|---|
| `BackToTop.vue` | DefaultTheme 桌面端没有任何回到顶部实现；任务书验收项要求 | **CREATE（T4，30 行）**，否则需从验收清单删除该项 |
| `HomeSections.vue`（Research Areas / Current Work / Footer） | `layout: home` 只渲染 `hero` + `features`，没有区域块插槽；纯 Markdown 无法做三栏与卡片网格 | **优先 EXTEND 方案**：先在 `docs/index.md` 用自定义容器 + CSS 实现零新组件；若结构确实不够，再 CREATE 一个组件并说明理由 |
| `RelatedLinks.vue` | 无真实关系数据，随机推荐违反规则 | **不做** |
| `ThemeToggle.vue` | 默认主题已有 | **禁止创建** |
| `SearchBox.vue` | 默认主题已有 | **禁止创建** |
| `SidebarNav.vue` / `Toc.vue` | 默认主题已有 | **禁止创建** |

---

## 4. C · 页面审计

代表页一律用真实路径；"问题"只记录可复现的事实。

### 4.1 首页 `docs/index.md` → `/`

- 结构：`layout: home` → hero（name/text/tagline）+ 2 张 feature 卡 + `## 🔍 怎么找` 两段。
- 现状：hero 标题是「个人知识库」，不是品牌语；卡片里是 emoji 图标 + 文案；没有领域、没有检索入口、没有页脚。
- 问题：①品牌识别为零（标题、图标、无 favicon/OG）；②信息结构不满足 Research Studio 的五个问题；③「专题页 5 篇」与事实（3 篇）不符。
- 改造要点：Hero 换品牌语 + 中文副标题；显式搜索入口（复用 ⌘K）；Research Areas 只列真实领域（C 语言 / STM32 / 数据结构与算法 / 计算机基础，其余标 Planned 或隐藏）；Current Work 用真实入口卡片；Recently Updated 暂不做；Footer 用真实信息（VitePress 构建、CC BY 4.0 来源声明）。

### 4.2 C 课程总览 `docs/c/index.md` → `/c/`

- 结构：H1 + 导语；`<div class="c-overview c-notes">` 3 列表（章/标题/小节，50 个 `#anchor` 链接）；`c-pta` 6 列表（74/265/4/343）；专题 3 列表；复习路线 3 步 + 实验号映射。
- 现状：信息密度高但视觉层级单一；表格在手机上被压成逐字竖排。
- 问题：①表格无横滚包裹；②全是链接没有「下一步」引导；③「343 题」等数字需与派生数据保持同步（目前对得上）。
- 改造要点：卡片化只加样式不改 DOM（保留 `c-overview` 前缀）；表格统一包裹 + 移动端降级。

### 4.3 C 普通文章 `docs/c/notes/ch01.md` → `/c/notes/ch01`

- 结构：H1 + 显式锚点 `## 1.1 … {#11-计算机的原理和发展}`；`::: warning` 容器；大量 `<strong>`；多张 2–3 列表；`> 记：` 引用。
- 现状：字体 Inter 16/24，段落紧；行内代码多但无代码块；页面 33.5KB。
- 问题：①正文 688px 偏窄且行高 1.6 偏紧；②`<strong>` 密度高导致重点不突出；③锚点 id 依赖 markdown-it-anchor 的 slug 规则（中文保留）。
- 改造要点：行高 1.75–1.9、字号 16–17；保留容器组件；不改 slug 规则（改会被 50 个链接打到）。

### 4.4 C 代码密集页 `docs/c/notes/ch05.md` → `/c/notes/ch05`

- 结构：47 个代码块（含 `language-c`）、5 个 MathJax 公式、多张表、10 个显式锚点。
- 实测（390px）：代码块内部横滚正常（`pre.scrollWidth 390 vs clientWidth 390`，另有 20 个块溢出但都在块内）；
- 问题：①表格无横滚包裹，`scrollWidth 366 > 342` 出现 24px 内部裁切；②代码块与正文之间 padding 偏小；③打印时宽表会被截断。
- 改造要点：全站表格包裹 + 代码块容器化（文件名/语言徽标可选，不加新依赖）。

### 4.5 C 题集页 `docs/c/pta/<题集>/<题型>/<题目>.md` → 343 页

- 结构：H1 题目名；2 行 meta blockquote（题集/类型/分值/状态 + pintia 链接）；6 列限制表；`## 题目`（含 `$$…$$`）；输入/输出/样例；`<!-- KP-APPEND BEGIN -->` 后的知识点表。
- 现状：346 页中 **61 页有字面 `$$`**；表格 6 列在手机上必横滚；页面 HTML 最大 571KB。
- 问题：①公式泄漏（P0）；②无 `/c/pta/` 总览页（只有题集总览）；③题号跨题集重名（`练习1-1` 在两个题集都存在），链接必须带题集路径。
- 改造要点：数据源头修 `$$`；表格包裹；保留 blockquote 与知识点表结构（派生脚本依赖）。

### 4.6 C 专题页 `docs/c/topics/*.md` → 3 页

- 结构：单一长表 + 说明；内容为速查表。
- 问题：与 C 总览的「专题 5 篇」文案不符；页面无 TOC 价值（只有一张表）。
- 改造要点：不改内容；总览文案改为 3 篇。

### 4.7 STM32 总览 `docs/stm32/index.md` → `/stm32/`

- 结构：`pageClass: stm32`；H1 + 导语；「怎么用」3 条；9 行卷册表；4 行速查表；附录 A–F；来源与许可（CC BY 4.0）。
- 现状：书卷风（宋体 + 米色）；表格 4–5 列；移动端能横滚。
- 问题：①与全站视觉语言割裂；②「47 章 + 6 附录」与 manifest 一致（✅）；③总览页本身没有 quiz/scene。
- 改造要点：保留信息结构，换 token；确认宋体是否保留（决策项 §5.7-2）。

### 4.8 STM32 普通文章 `docs/stm32/v1-drivers/09-gpio.md` → `/stm32/v1-drivers/09-gpio`

- 结构：`title/platforms/pageClass` front matter；H1；开篇 blockquote；「一句话直觉」；4 列表；「本章罗盘」长列表；「先做出来」+ 寄存器表 + 预判题；「机制」以 `![长图注](/images/…)` 开头（被插件转 figure）；大量 `###` 与 C 代码块。
- 实测：9 个 `table-scroll`、6 个 `book-figure`、1 个 `book-scene`、1 张 QuizBank 卡片（多道题 + 答案折叠）；暗色下米色引用块/表头/行内代码全部正确换色。
- 问题：①宋体 justify 在小屏字距偏大；②长图注的 figure 图片宽度受 `fig-l 100%` 限制但高度无约束；③左右栏宽与全站不一致（46rem vs 688px）。
- 改造要点：统一正文宽度与行高；figure 加 `max-height`/`aspect-ratio`；保留 `reference-index` 表格结构。

### 4.9 STM32 含公式 / 表格 / 图片页

- 公式：**STM32 无数学公式**（0 处 `$$`）→ 公式风险只在 C/PTA。
- 表格：全部由插件包裹 `table-scroll`，实测 390px 下 `tableW 480 / wrapW 342 / wrapScroll 480`，局部横滚正常。
- 图片：`/images/**` 200 张，插件补 `width/height` 与 `loading=lazy`；figure 有 `figcaption` 取 alt。
- 改造要点：无需新机制，只做视觉与打印规则统一。

### 4.10 STM32 含 QuizBank / StickScene 页

- 分布：`<QuizBank>` **13 处 / 12 个文件**（`16-i2c-spi.md` 用了两个）；`stick-scene` 注释 **15 处 / 14 个文件**（`23-context-switch-porting.md:213` 与 `:227` 同一个 `ch23-pendsv` 重复嵌入两次 —— 内容层小瑕疵，渲染出两段相同动画）。
- 实测：`v3/24` 有 19 个 `<details>`、`v3/25` 17 个 → 正确答案默认折叠，打印时由 `theme/index.ts` 展开。
- 问题：①quiz 卡片与书卷风绑定（`.quiz` 在 `stm32.css`）→ 换 token 时容易漏；②scene 的 canvas 在暗色下有白色网格纸背景（`book-scene` 保留纸色），与深色主题有意冲突但需要确认观感。
- 改造要点：把 `.quiz` / `.book-scene` 的硬编码色改为 token；保留 `noscript` 回退图。

### 4.11 移动端（390×844）

- 结构：顶栏（标题/搜索/汉堡）→ 本页导航条（目录 + 本页目录）→ 正文单栏。
- 实测：`scrollWidth 390`（无整页横滚）；正文 342px；代码块局部横滚；STM32 表格横滚；C 表格无横滚（裁切 24px，首列逐字竖排）。
- 问题：①C 表格；②`h1` 32px 仍偏大导致换行；③搜索入口只有图标、主题开关藏在汉堡菜单里（层级深但可达）。
- 改造要点：统一移动端排版 token（正文 16px / 行高 1.8 / h1 clamp）；表格包裹；TOC 抽屉化（默认主题已支持 `本页目录` 下拉，是否改成 drawer 需 T3 决定）。

---

## 5. D · 改造建议

### 5.1 可以直接复用的部分（零改动）

- 搜索索引与中文分词、快捷键、结果高亮；
- 主题切换与防闪烁脚本；
- 侧栏 / TOC / 前后篇 / 面包屑的生成逻辑；
- 代码复制按钮、shiki 双主题；
- MathJax 渲染器本身；
- QuizBank / StickScene / 插件 / 部署工作流；
- 静态页 `target=_self` 修补、打印展开 details、STM32 表格无障碍。

### 5.2 必须改造的部分

| # | 改造 | 理由 | 阶段 |
|---|---|---|---|
| 1 | 建立 Token 层（色彩/字体/间距/圆角/阴影/排版尺度） | 目前没有任何 `:root` 变量，全靠默认主题 | T1 |
| 2 | 覆盖默认主题布局：正文宽度、侧栏宽度、TOC 宽度、行高 | 实测 688/352/256/1.6，与目标全部不符 | T1/T3 |
| 3 | 统一两套视觉语言 | `.stm32` 书卷风与 C 无衬线并存，品牌不成立 | T1/T3 |
| 4 | 表格横滚包裹下放到全站 | C 表格在手机上变形 | T3 |
| 5 | 首页结构升级 | 现在只是默认 hero + 2 卡片 | T2 |
| 6 | 修 `$$` 公式（数据源） | 61 页显示错误 | T1 前置（需批准） |
| 7 | 修 1 个坏锚点 | 内部跳转失效 | T1 前置（需批准） |
| 8 | 品牌资产：favicon / logo / OG / 主题色 | 完全缺失 | T1（Logo 需探索确认） |

### 5.3 设计系统落地方案（T1 草案）

**分层**：

```
theme/tokens.css      ← 新增：:root + .dark 定义 rysta 变量
theme/base.css        ← 新增：基础排版、容器、表格、代码、figure 修补
theme/stm32.css       ← 保留：改为引用 tokens，去掉硬编码色
theme/style.css       ← 保留：合并为修补片段（或并入 base.css）
theme/index.ts        ← 只增加一行 import
```

**Token → `--vp-*` 映射**（关键：只覆盖语义变量，避免默认主题组件错色）：

| Rysta token | Light | Dark | 映射到 |
|---|---|---|---|
| `--r-bg-page` | `#F8F9FA` | `#171A1F` | `--vp-c-bg`, `--vp-c-bg-alt` |
| `--r-bg-surface` | `#FFFFFF` | `#20252C` | `--vp-c-bg-soft` |
| `--r-bg-muted` | `#F1F3F5` | `#282F38` | `--vp-c-default-soft` |
| `--r-text-primary` | `#252B33` | `#E3E7EC` | `--vp-c-text-1` |
| `--r-text-secondary` | `#68717D` | `#A0A9B5` | `--vp-c-text-2` |
| `--r-border` | `#E7E9ED` | `#343B45` | `--vp-c-divider`, `--vp-c-border` |
| `--r-accent` | `#527DAA` | `#83A9D2` | `--vp-c-brand-1/2/3`（含 `--vp-c-tip-*`） |
| `--r-accent-subtle` | `#EAF0F6` | `#293B4E` | `--vp-c-brand-soft` |

**尺寸/排版**（T1 取值，T3 校准）：

| 项 | 值 |
|---|---|
| 正文宽 | **780px**（区间中点，C 与 STM32 统一） |
| 侧栏 | **256px** |
| TOC | **208px** |
| 字号/行高 | 正文 16.5/1.8；H1 40/1.2；H2 28/1.35；H3 21/1.5 |
| 间距 | 4/8/12/16/24/32/48/64 |
| 圆角 | 4 / 6 / 8（卡片）；不再更大 |
| 阴影 | 仅 1 级（`0 1px 2px rgba(0,0,0,.04)`），不叠加 |
| 字体 | 正文 `system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei"`；品牌 `Literata, Georgia, serif`（**不下载字体文件**）；代码 `ui-monospace, "JetBrains Mono", Consolas`（本地有则用） |

**对比度校验**：T1 用脚本计算 8 组前景/背景的 WCAG 比值（目标 AA：正文 ≥4.5，大字 ≥3），把结果写进交付。

### 5.4 五个技术冲突与解法

| # | 冲突 | 证据 | 解法 |
|---|---|---|---|
| 1 | 布局被 scoped CSS 锁死 | `.VPDoc.has-aside .content-container{max-width:688px}`；构建产物实测带 `data-v-fb025b0e` 等属性选择器，#app 外层存在 | 统一加 `#app` 前缀提升特异性；三档实测 |
| 2 | C 与 STM32 两套排版 | `stm32.css` 的 `1.82` 行高、justify、首行缩进、46rem 宽度 | 书卷风降级为「STM32 章节可选变体」，共享字号/行高/间距 token；由用户决定是否保留衬线 |
| 3 | 表格横滚只在 STM32 | `isStm32(env)` 守卫 | 在 `markdown.config` 增加全站 table 包裹规则（或把插件规则拆成通用部分），保留 `reference-index` 特例 |
| 4 | `$$` 公式泄漏 | md 侧 63 页 882 处（2 页用法正确、渲染正常），**渲染后仍有 61 页 850 处原样可见** | **改派生脚本**：`output/pta` 的 `build_md.py` 把行内 `$$x$$` 归一化为 `$x$`，再重跑 `sync-content.ps1` 重新生成 346 个 md（生成产物，可回滚）；不做仓库内构建期补丁（会形成第二套逻辑） |
| 5 | 坏锚点 | `44-manual-reconciliation-hallucination.md:58` → `14-dma.md:254` 实际 id 含「、」「：」 | 在 14-dma 标题加 `{#八缓冲区的寿命三条时间轴}` 显式锚点（1 行改动，兼容旧链接），不动 44 页 |

补充冲突（低风险，记录备查）：

- `minify: false` 让 JS 体积 30.5MB（未压缩），不要为了体积打开它，会挂本机构建；
- `ignoreDeadLinks: true` 会让坏链静默通过，T5 必须跑外部脚本；
- 4 个孤儿 HTML（3.4MB 知识点总目录等）仍在 dist 里，属于「入口已下线、文件仍在发布」的状态。

### 5.5 高风险区域

| 区域 | 风险 | 缓解 |
|---|---|---|
| `c/index.md` 的 50 个 `#anchor` | 改 slug 规则 / 改容器结构都会断链 | 只改 CSS，不改 DOM；锚点由脚本回归 |
| PTA 346 个派生页 | 手改会被 `sync-content.ps1` 覆盖 | 只改样式，或在派生脚本层修 |
| `stm32.css` 473 行 | 换 token 时漏掉 `.quiz` / `.book-scene` / print 段 | 逐块替换 + 暗色截图逐页比对 |
| `.vitepress/theme/index.ts` 的 click 补丁 | 误删会让 public 静态页 404 | 保留；若清理孤儿页，先确认无链接 |
| `config.mts` 的 `markdown.config` | 改渲染规则可能影响 v-pre 修复（行内 `{{`） | 只新增规则，不改已有两个补丁 |
| 部署 | 根路径 `/` 假设、`build:docs` 不含 sync | 不改工作流；构建只跑 `build:docs` |

### 5.6 推荐实施顺序（T0.5 起）

| 阶段 | 任务 | 验收 |
|---|---|---|
| **T0.5（已批准）** | 修 `$$` 派生脚本并重跑 sync、补坏锚点、总览文案 5→3、4 个孤儿 HTML 移出 `public/` | ✅ 已完成：泄漏 61 页 → 0；0 坏链 0 坏锚点；产物少 4 页 / 约 4MB（§7） |
| **T1** | `tokens.css` + `base.css`；`--vp-*` 映射；排版尺度；对比度校验；Logo 3 个方向草图（SVG） | 三页（首页 / C 文章 / STM32 章节）× 三档（390/768/1600）× 两主题截图 |
| **T2** | 首页：Hero 品牌语、搜索入口、Research Areas、Current Work、Footer | 不改 URL；不虚构数据；移动端单栏 |
| **T3** | 三栏布局、正文排版、代码/表格/图片/提示块、STM32 统一 token | C 与 STM32 代表页视觉一致；表格局部横滚；无整页横溢 |
| **T4** | 搜索弹窗样式、TOC 高亮、回到顶部（若批准）、reduced-motion | 键盘可达；无新依赖 |
| **T5** | 构建 + 链接脚本 + 锚点 + 七档截图 + 暗色 + 组件 + Pages 兼容 | 构建通过；0 坏链；回归表逐项打勾 |

> T0.5 前置条件已核实（2026-12-07）：`output\pta` 有 360 个 md 源文件；生成器为 `output\playwright\pta\build_md.py`（由 `refresh_pta_status.ps1:304` 调用）；`sync-content.ps1` 会重写 `docs/c/pta` 全部派生页（无手改内容，可整体重生成）；`tools/pandoc` 已安装。

### 5.7 已确认的 10 项决策（2026-12-07）

| # | 决策 | 确认结论 |
|---|---|---|
| 1 | 品牌主色 | Light `#527DAA` / Dark `#83A9D2`，映射 `--vp-c-brand-*`；改前核对现有变量引用范围 |
| 2 | STM32 字体 | 标题宋体、正文无衬线；保留纸面质感与留白；不破坏 `.stm32` 作用域 |
| 3 | 正文宽度 | 桌面 780px，窄屏响应式；代码 / 表格 / 公式不得撑破页面 |
| 4 | 首页 | 首版 Markdown + 自定义容器，不新增 Vue 组件 |
| 5 | Logo | 先出 3 个差异明确的方向与设计理念，等选择后再正式制作，不擅自定稿 |
| 6 | 公式修复 | 设 T0.5：改 `output/pta` 派生脚本 → 重跑 sync → 抽查；源数据不可用则停止并报告 |
| 7 | 坏锚点 | 检查 `14-dma.md:254` 附近，加显式稳定锚点，保证历史链接有效 |
| 8 | 孤儿 HTML | 确认路径与引用后移出 `public/`，保留文件，验证构建与发布 |
| 9 | Recently Updated | T2 不实现，不伪造时间，不新增数据机制 |
| 10 | 回到顶部 | T4 允许 CREATE 约 30 行的轻量组件；先确认内置能力不足，不得重复，不引第三方 |

---

## 6. E · 确认记录（T0 已通过）

- T0 全程只读：仓库 `git status` 为空，未改动任何项目文件；报告草案原先在仓库外的 `_tmp/rysta-t0/`。
- 用户已确认 §5.7 的 10 项决策；本报告随之归档为 `docs/REDESIGN_AUDIT.md`（提交 `docs: add redesign audit`）。
- T0.5 按 §5.6 的顺序执行，实施记录见 §7；具体数值基线见 §5.3。
- **T1 起仍按阶段审批推进**：未经确认不进入下一阶段，已确认的决策不重新讨论。

---

## 7. T0.5 · 内容修复执行记录（2026-12-07）

> 依据 §5.7 决策 6/7/8 与用户 2026-12-07 的 10 项确认执行。顺序：先确认源文件与引用关系，再改派生脚本，再重跑同步，最后回归。

### 7.1 四项改动一览

| # | 项 | 改了什么 | 落地位置 | 结果 |
|---|---|---|---|---|
| 1 | 行内公式泄漏（P0） | 在 PTA 派生脚本里把**行内** `$$x$$` 归一化成 `$x$`；块级公式保持 `$$…$$` | `output\playwright\pta\build_md.py`（仓库外）→ 重跑整链 → `docs/c/pta` 61 个页面 | 61 页 / 128 行变化，全部是 `$$`→`$`；内容页字面 `$$` 归零 |
| 2 | 坏锚点（P0） | 给 `14-dma.md` 的 §8 标题加显式 id（历史链接用的无标点形式），并加一个指向旧自动 id 的别名锚点 | `docs/stm32/v1-drivers/14-dma.md:254` | 新旧锚点都能跳到「八、缓冲区的寿命：三条时间轴」 |
| 3 | 总览文案不实（P0） | 「专题页 5 篇」→「专题页 3 篇」 | `docs/index.md:12` | 与 `TOPIC_PAGES`（3 条）和 `docs/c/topics/` 实际文件一致 |
| 4 | 孤儿 HTML（P1） | 4 个入口已下线的单页 HTML 移出 `docs/public/`，不改内容；扩 `$skipHtml` 防回流 | `docs/.vitepress/archive/standalone-html/` + `sync-content.ps1` | 不再进产物；文件保留（含来源说明 README） |

### 7.2 公式：为什么必须改派生脚本

- 现象根因：`markdown-it-mathjax3` 只把**行首独立成块**的 `$$…$$` 当 display math，正文里的 `$$S_1$$` 原样输出。PTA 题面里的数学都是行内的，所以是**数据形态问题**，不是渲染配置问题（改 `config.mts` 的 math 配置救不了单侧 `$$`）。
- 源与引用关系（改前已核实）：`output\pta` 有 360 个 md（3 题集）；`docs/c/pta` 是 `sync-content.ps1` 全量重写的派生目录（无手改内容）；生成器 `output\playwright\pta\build_md.py` 由 `refresh_pta_status.ps1:304` 调用；raw JSON 里 1618 个 `$$`、0 对跨行。
- 补丁（在 `normalize_content()` 之前执行；备份 `build_md.py.bak-20261207-212346`）：

```python
def fold_inline_math(md):
    out = []
    for line in md.split("\n"):
        n = line.count("$$")
        # 行首独立成块的 display math 保持原样（整行只有一对 $$）
        is_block = n == 2 and re.fullmatch(r"\s*\$\$.+\$\$\s*", line) is not None
        if n and n % 2 == 0 and not is_block:
            line = re.sub(r"\$\$([^$\n]+?)\$\$", r"$\1$", line)
        out.append(line)
    return "\n".join(out)
```

- **必须整链跑**：`build_md.py → append_md.py → build_index.py`。只跑第一段会重写文件、丢掉 `append_md.py` 追加的「知识点 / 解题思路 / 参考代码」块（KP-APPEND），本次曾误跑一次，已用改前副本 `_tmp/pta-before-math` 全量还原（360 个文件逐字节比对，不一致 0 个）。
- 环境坑：控制台是 GBK，脚本 `print` ✅ 会 `UnicodeEncodeError` 退出 1；跑之前设 `$env:PYTHONIOENCODING='utf-8'`，解释器用 `C:\Users\Rysta\AppData\Roaming\uv\python\cpython-3.12.14-windows-x86_64-none\python.exe`（`python` 不在 PATH）。
- 差异证据：改前副本 vs 改后 `output\pta`，360 vs 360 文件，**61 个文件、128 行**，逐行断言 `old.replace('$$','$') == new` **128/128 成立，unexpected 0**；仅剩 1 处 `$$` 是 `7-35 实验4_5_求幂值.md:16` 的独立块级公式（应保留）。
- **可复现材料（仓库内，T1 补齐）**：`tools/pta/fold-inline-math.py`（把同一补丁打到 `build_md.py`，已打补丁则输出 `[skip]`）、`tools/pta/verify-inline-math.py`（扫描 360 个 md：块级公式应只剩 1 处、行内残留应为 0）、`tools/pta/README.md`（背景 / 根因 / 三步整链命令 / 环境坑 / 首次 diff 预期 / 已知取舍）。补丁脚本不改生成器以外的任何文件，重复执行安全。

### 7.3 锚点：新旧都可跳

- 实际渲染 id（改前）是 `八、缓冲区的寿命-三条时间轴`（VitePress 保留 `、`、把 `：` 换成 `-`），而站内链接与旧 HTML 版用的是无标点形式 `八缓冲区的寿命三条时间轴` → 所以 404。
- 改法（`docs/stm32/v1-drivers/14-dma.md:254`）：

```markdown
### 八、缓冲区的寿命：三条时间轴 {#八缓冲区的寿命三条时间轴}

<a id="八、缓冲区的寿命-三条时间轴" aria-hidden="true"></a>先把三件事画在同一时间方向上，再谈 HAL：
```

- 验证：产物 `14-dma.html` 同时含 `id="八缓冲区的寿命三条时间轴"`（标题，显式 id，历史链接命中）与 `id="八、缓冲区的寿命-三条时间轴"`（别名，旧自动 id 仍可达）；浏览器实测两条 hash 都落到该节（截图 `t05-dma-new-anchor.png` / `t05-dma-old-anchor.png`）。

### 7.4 孤儿 HTML：路径、引用与发布

- 4 个文件（`docs/public/c/` → 归档）：`知识点总目录.html`（3.4MB）、`C语言复习笔记.html`（532KB）、`c_structured_programming.html`（57KB）、`c_bit_mask_led.html`（23KB）。
- 引用核对：`docs/**/*.md` 中指向它们的链接 **0 处**（此前已下线入口）；它们唯一的「用途」是 `C语言复习笔记.html` 作为 `sync-content.ps1` 在题解锚点解析失败时的 fallback 目标——当前 368 处「复习笔记」链接的 250 个锚点**全部解析成功**，fallback 未触发。
- 处理：`git mv` 进 `docs/.vitepress/archive/standalone-html/`（VitePress 不发布 `.vitepress` 下的非路由文件），并在同目录写 `README.md` 说明来源、为什么移出、如何临时发布。
- 防回流：`sync-content.ps1` 的 `$skipHtml` 增加这 4 个文件名（原先只有 3 个已转 Markdown 的速查页），同步时不再复制进 `public/`。

### 7.5 回归结果（全部实跑）

| 检查 | 命令 / 方法 | 结果 |
|---|---|---|
| 生产构建 | `npm run build:docs`（仓库内，Node 24.22.0） | **三次构建均 exit 0**：`build complete in 38.21s`、`51.05s`、`39.72s`；仅 10 条 `language 'ld'` 降级警告 |
| 产物规模 | 自写 `_tmp/verify-dist.mjs` + `Get-ChildItem` 复核 | 1683 文件 / 180.6MB / 422 HTML（421 个 Markdown 页面 + 404）；较审计基线多 1 篇本报告、少 4 个孤儿页 |
| 孤儿页 | 同上 | 4 个文件在产物中**均不存在** |
| 字面 `$$` | 同上 | 内容页 **0**；仅本报告 §7.2 的代码样例里 39 处（`REDESIGN_AUDIT.html`） |
| 公式渲染 | `实验3-3 简单计算器.html` | 17 个 `<mjx-container>`、0 字面 `$$`；截图 `t05-pta-math.png` 中 S₁/S₂/n₁/n₂ 均为真下标 |
| 坏链 / 坏锚点 | `_tmp/linkcheck.mjs`（已改为跳过行内代码） | 421 文件 / 2289 链接 / **0 坏链 / 0 坏锚点** |
| 组件未受影响 | 产物计数 | `quiz=13`、`stick-scene=15`、`book-figure=331`、`table-scroll=528`、复制按钮 1997 |
| 首页文案 | 产物 grep | 「专题页 3 篇」✔，无「5 篇」残留 |

### 7.6 遗留与风险

- **生成器在仓库外**：`output\playwright\pta\build_md.py` 与 `output\pta` 都不在 `c-kb` 仓库（工作区本身不是 git 仓库）。本节的补丁代码是唯一可复现记录；若重建环境，需按 §7.2 重新打补丁，否则下次同步会退回 `$$` 形态。
- **fallback 口径变化**：`C语言复习笔记.html` 不再发布后，若未来题解出现无法解析的笔记锚点，`sync-content.ps1` 会退回到指向该 HTML 的链接——那个链接现在会 404。当前 368 处链接全部解析成功，风险为 0；若以后出现警告，需扩展 Markdown 版笔记的锚点或调整 fallback。
- `docs/c/pta` 仍是**全量派生**：任何格式偏好都要落在生成器/`sync-content.ps1`，不能手改这 346 个页面。
- 本次同步改写了 61 个派生页，git 里 `LF will be replaced by CRLF` 警告属 `core.autocrlf` 行为，diff 只有数学定界符那 128 行。
- T1 起的设计工作不受影响；§5.3 的基线数值仍然有效（正文 688px 等），T1 才动布局。

---

## 8. T1 · 设计系统执行记录（2026-12-07）

> 依据任务书 §9 T1 与已确认决策 1/2/3；详细规范见 [`DESIGN.md`](./DESIGN.md)。T1 只动样式层，**未改任何 Markdown、组件、配置与 URL**。

### 8.1 改动清单

| 文件 | 类型 | 内容 |
|---|---|---|
| `docs/.vitepress/theme/tokens.css` | 新增（203→210 行） | 全站唯一 Token 源：色板 / 字体 / 字号 / 间距 / 圆角 / 版式宽度 + `--vp-*` 映射层；明暗只改 `:root` 与 `.dark` |
| `docs/.vitepress/theme/foundation.css` | 新增（585 行） | 9 段基础样式：基础 / 外壳 / 正文 / 代码 / 表格 / 提示与图注 / 文档页脚 / 首页 / 页脚 |
| `docs/.vitepress/theme/index.ts` | 修改（2 行） | 引入顺序 `tokens → style → stm32 → foundation` |
| `docs/.vitepress/theme/stm32.css` | 修改（7 处） | `--book-*` 映射到 `--r-*`；正文改无衬线、标题保留宋体；内容宽改 `--r-content-width`；去掉段首缩进与两端对齐 |
| `docs/DESIGN.md` | 新增 | 设计系统说明与维护手册 |

组件处理：**REUSE / RESTYLE / EXTEND 全部在 CSS 层完成，REPLACE 0、CREATE 0**。QuizBank、StickScene、`stm32Markdown` 插件、`config.mts`、`style.css` 未改动。

### 8.2 关键实测数据（1600×1000 与多断点）

| 项 | T0 基线 | T1 现状 |
|---|---|---|
| 正文宽 | 688px | **780px**（1280–1439 用 `calc(100vw - 560px)`） |
| 右侧目录 | 224px | **208px** |
| 左侧栏 | 272px 变量 / 元素 352 | **256px** |
| 导航高 | 64px | **60px** |
| 正文字体 | C 页 Inter 16/24 | Inter **16.5px / 29.7px（1.8）** |
| 标题字体 | C 页无衬线，STM32 全文宋体 | 标题**宋体**，STM32 正文**无衬线** |
| H1 / H2 / H3 | 默认 32 / 24 / 20 | **40 / 28 / 21** |
| 横向溢出 | 无 | 无（各断点 `scrollWidth == 视口宽`） |

对比度校正（决策 1 的落地细节）：品牌色 `#527DAA` 在浅色底只有 **4.06:1**，达不到 AA 正文要求，因此新增 `--r-link`（Light `#476F9B` = 4.92:1 / Dark `#9CBBDA` = 8.93:1）承担文字链接与激活态；`--r-accent` 只用于图标、边线、填充。按钮底色改用 `--r-accent-strong`（白字 5.85:1）。全部配对见 `DESIGN.md` §2.3。

### 8.3 主题切换与防闪烁

沿用 DefaultTheme 三态（auto / light / dark）与 `localStorage.vitepress-theme-appearance`，未新增机制；暗色由 VitePress 首帧前写的 `<html class="dark">` 生效。shiki 双主题（github-light / github-dark）随之一并切换，代码块无需改动。

### 8.4 预览（实拍，均从生产构建产物截图）

| 页面 | 亮色 | 暗色 |
|---|---|---|
| 首页 | `_tmp/shots/t1-home-light.png` | `_tmp/shots/t1-home-dark.png` |
| C 文章（`/c/notes/ch05`） | `t1-c-light.png` | `t1-c-dark.png` |
| STM32 文章（`/stm32/v1-drivers/09-gpio`） | `t1-stm32-light.png` | `t1-stm32-dark.png` |
| 移动端 390（C 文章） | `t1-c-mobile.png` | — |
| Logo 三方向 | `t1-logo-1600.png`、`t1-logo-430.png` | 页内可切暗色 |

### 8.5 遗留项收口（2026-12-18 复验）

T1 挂出的 5 条遗留逐条实测复核，证据全部取自生产构建产物（`http://localhost:4173` 读 `dist`）。

| 遗留项 | T1 时的状态 | 复验结果 | 证据 |
|---|---|---|---|
| 首页默认 hero 结构 | 只收敛了视觉 | ✅ 已重写（T2） | 构建产物 `/index.html` 只有 `r-home`、无 `VPHero`；`Layout.vue:31` 渲染自 `HomePage.vue` |
| 桌面端无「回到顶部」 | 决策 10 待定 | ✅ 已实现（T4） | `components/BackToTop.vue` 挂 `Layout.vue:44`：滚过 0.9 屏显形，点击后 `scrollY 51308→0`，可键盘聚焦，尊重 `prefers-reduced-motion` |
| C 课程移动端表格逐字竖排 | STM32 有 `.table-scroll`，C 课程没有 | ✅ 已修复（T3） | `foundation.css` 在 ≤640px 给 `.vp-doc table` `display:block; overflow-x:auto`、单元格 `min-width:7.5em`；390 实测 ch01/ch04/附录A/C 首页 100+ 表：`scrollWidth 327–1762 > clientWidth 327`，页面横向溢出 0 |
| Logo 仅 3 个方向草图 | 等用户选定 | ✅ 已出正式版并接入 | `config.mts:418` → `/brand/rysta-logo.png`；`public/brand/` 含 mark（16/24/32/lg/dark/mono/reverse）、wordmark、lockup（+reverse）、favicon 16/32/apple-touch，实测均 200 |
| 构建后必须重启 `preview` | sirv 启动时索引 dist | 仍成立 | 本轮两次 `build:docs` 后都要重启 `npm run preview` 才拿到新 CSS |

复验另外发现并修掉两处桌面端重叠（均在 `theme/reading.css`，2026-12-18）：

- **页脚索引列压在「本页目录」下面**：页脚容器 `max-width:1200px; margin:0 auto`，右缘在 1280/1366/1440 分别到 1233/1276/1313，正好伸进目录列（左缘 1025/1111/1185），索引那一列（知识地图 / 跨课程专题 / C 语言 / STM32）与目录条目逐行压字，单处相交最大 65×16 px。修法：`@media (min-width:1280px) body:has(.VPContent.has-sidebar):has(.VPDocAside) .r-sitemap-inner { padding-right: calc(208px + var(--r-space-12)) }`。选择器两条 `:has` 都要写，是为了和 960 那条规则特指度对齐（body + 3 类），否则 `padding-right` 会被它盖掉——这是本轮踩到的坑。
- **回到顶部按钮压目录**：按钮 34px、`right: 24px`，右缘在 47px 留白内侧却向左探 26px，压住目录最后两条。修法：`@media (min-width:1280px) .r-to-top { right: 8px }`。

修后实测（1280/1366/1440/1600/1920）：页脚最后一条链接右缘 977/1020/1057/1137/1297，目录列左缘 1025/1111/1185/1265/1425，间隔 48–128px；页脚↔目录文字相交 0 处；按钮↔目录**文字**相交 0 处，仅与目录列的空白内边距重叠 10px；1024（无目录列）与 390 移动端布局不变，未出现横向滚动。

两类问题都属「定宽算术 + 只在某些断点出现」，人工点一遍覆盖不全，已固化为回归脚本 `scripts/check-layout.mjs`（`npm run check:layout`，需本机 playwright + 已起的 preview）：7 档宽度 × 4 个代表性页面共 28 组合，当前全过；`--break` 注入修复前样式后会在 1280/1366/1440/1600/1920 报回 17/10/11/11/11 处页脚压字与按钮压目录，证明脚本不是「永远绿」。

---

## 附录 A · 证据清单

| 项 | 位置 / 值 |
|---|---|
| 截图（亮色桌面） | `_tmp/shots/home-light-1600.png`、`c-index-light-1600.png`、`ch05-light-1600.png`、`gpio-light-1600.png`、`pta-math-1600.png`、`search-cn-1600.png` |
| 截图（暗色桌面） | `_tmp/shots/ch05-dark-1600.png`、`gpio-dark-1600.png` |
| 截图（移动端 390） | `_tmp/shots/ch05-mobile-390.png`、`gpio-mobile-390.png`、`pta-math-mobile-390.png`、`home-mobile-390.png` |
| 截图（T0.5 回归） | `_tmp/shots/t05-pta-math.png`、`t05-dma-new-anchor.png`、`t05-dma-old-anchor.png` |
| 截图（T1 设计系统） | `_tmp/shots/t1-home-light.png`、`t1-home-dark.png`、`t1-c-light.png`、`t1-c-dark.png`、`t1-stm32-light.png`、`t1-stm32-dark.png`、`t1-c-mobile.png`、`t1-logo-1600.png`、`t1-logo-430.png` |
| Logo 方向页源文件 | `_tmp/t1/logo-directions.html`（自包含，无外部字体；可用浏览器直接打开） |
| 链接/锚点脚本 | `_tmp/linkcheck.mjs`（只读；T0 基线 2289 链接 / 0 坏链 / 1 坏锚点；T0.5 后 2289 链接 / 0 坏链 / 0 坏锚点） |
| 产物回归脚本 | `_tmp/verify-dist.mjs`（孤儿页、字面 `$$`、锚点 id、组件计数） |
| 公式可复现材料 | `tools/pta/README.md`、`tools/pta/fold-inline-math.py`、`tools/pta/verify-inline-math.py` |
| 干净构建 | `_tmp/rysta-build`（clone + junction node_modules，`npm run build:docs`，42.28s，1684 文件） |
| 预览服务 | `http://localhost:4173`（读 dist；T1 期间后台 job `pwsh-03be250185ed4588`，验收后关闭） |

## 附录 B · 与任务书条款的偏差

| 任务书条款 | 现状 | 建议 |
|---|---|---|
| 「学术期刊式排版」 | 正文 688px / 行高 1.6 / 无衬线 | ✅ T1 达成：780px / 1.8 / 16.5px + 宋体标题（§8.2） |
| 「首页体现研究工作室气质」 | 默认 hero + 2 卡片 | T2 重写首页内容层（T1 只收敛视觉） |
| 「支持浅色与深色」 | 已支持且无闪烁 | ✅ T1 全量 token 化，两套色板单一来源 |
| 「Recently Updated 必须有可靠来源」 | 无 | 不做（或先加 `updated:` 字段从下一版开始积累） |
| 「不虚构数据」 | 首页「专题 5 篇」不实 | ✅ T0.5 已改 3 篇 |
| 「公式不能被截断」 | 61 页泄漏 | ✅ T0.5 已归零（§7.2），T1 新增复现脚本（`tools/pta/`） |
| 「回到顶部」 | ✅ 桌面已有按钮（T4）；2026-12-18 复验修掉它压右侧目录的重叠 | — |
