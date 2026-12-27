# Rysta 2.0 设计系统（T1）

> 状态：**已落地；2026-12-27 按复习手册重校准浅色暖纸配色**。本文件是后续维护的唯一视觉参照。
> 相关文件：`docs/.vitepress/theme/tokens.css`（Token 与 VitePress 映射）、`docs/.vitepress/theme/foundation.css`（基础样式）、`docs/.vitepress/theme/stm32.css`（STM32 作用域）。
> 设计决策见文末「决策记录」，与用户 2026-12-07 的 10 项确认一致。

---

## 1. 原则

1. **读优先于装饰**：任何样式都要先回答「它让文字更好读了吗」。
2. **一个来源**：颜色、字号、间距只写在 `tokens.css`；组件样式引用 `--r-*`，不出现硬编码色值。
3. **扩展而非重写**：只覆盖 VitePress 默认主题的选择器，不另起一套布局组件。
4. **两套主题一次写**：明暗差异只在 `:root` 与 `.dark` 的 `--r-*` 里，其余规则只写一次。
5. **作用域优先**：STM32 的「书页感」全部收在 `.stm32` 下，不污染 C 课程与首页。

---

## 2. 颜色

### 2.1 语义色板

浅色主题以暖米纸 `#f0eee6`、深棕墨 `#191714`、陶土橙 `#b34c2d` 为主轴；参考页的梅紫与赭石用于研究和工程栏目。代码块是独立的深咖墨色卡片，行内代码保持浅纸芯片，不能共用文字色。

| Token | 含义 | Light | Dark |
| --- | --- | --- | --- |
| `--r-bg-page` | 页面底（暖米纸） | `#f0eee6` | `#1a1a19` |
| `--r-bg-surface` | 卡片 / 浮层 / Mermaid 节点 | `#faf9f5` | `#242422` |
| `--r-bg-muted` | 次级底（输入、悬停） | `#ebe5d9` | `#2e2e2c` |
| `--r-bg-subtle` | 更浅的分区块 | `#f5f1e8` | `#202020` |
| `--r-bg-warm` | 淡桃暖底（引用/图注） | `#f5e7dc` | `#282826` |
| `--r-text-1` | 正文主色（深棕墨） | `#191714` | `#e9e9e4` |
| `--r-text-2` | 次级说明 | `#3b3731` | `#a9a9a3` |
| `--r-text-3` | 图注 / 元信息 | `#726b60` | `#999f99` |
| `--r-border` | 常规分隔线 | `rgba(25,23,20,.16)` | `rgba(233,233,228,.15)` |
| `--r-border-strong` | 表格/装饰描边 | `rgba(25,23,20,.30)` | `rgba(233,233,228,.25)` |
| `--r-control-border` | 表单控件描边 | `#7f7464` | `#808682` |
| `--r-accent` | 品牌强调（图标、边框、填充） | `#b34c2d` | `#d97757` |
| `--r-accent-strong` | 强调的深一档（hover） | `#8d361f` | `#d97757` |
| `--r-accent-active` | 实心按钮按下态 | `#742b18` | `#cf6b4c` |
| `--r-accent-subtle` | 强调的浅底（选中、tip 底） | `#f5dfd3` | `rgba(217,119,87,.14)` |
| `--r-link` | **文字**链接与激活项 | `#a44727` | `#dd8a6c` |
| `--r-code-bg` | 代码块深咖卡底 | `#221f1b` | `#2e2e2c` |
| `--r-code-text` | 代码块正文 | `#f1eadc` | `#ede8dd` |
| `--r-code-muted` | 代码语言标签 / 行号 | `#a89c8c` | `#a8a296` |
| `--r-code-inline-bg` | 行内代码浅底 | `#f7f3eb` | `#2e2e2c` |
| `--r-code-inline-text` | 行内代码文字 | `#3b3731` | `#ede8dd` |

### 2.2 为什么文字链接与代码文字不直接用 accent / code-text

- `--r-accent #b34c2d` 在纸底上为 **4.53:1**，可承担标题短横线、图标、边框、focus 环与足够的强调文字；在淡陶土浅底 `#f5dfd3` 上为 4.11:1，所以 tip 标题与所有普通文字链接改用 `--r-link #a44727`（纸底 5.15:1、浅底 4.67:1）。
- 代码块换到深咖底后，`--r-code-text` 是暖奶油色；行内代码仍在浅纸底，必须用 `--r-code-inline-text`。Mermaid 节点使用 `--r-bg-surface`，不跟随代码块变深。
- 参考页的亮陶土橙 `#d97757` 在纸底上仅 2.69:1，只保留在暗色主题；浅色主题用同色相加深的陶土色。

### 2.3 对比度实测（WCAG 2.1 AA，已逐项验证）

| 配对 | 比值 | 结论 |
| --- | --- | --- |
| 浅色 text-1 / page | 15.40:1 | ✅ |
| 浅色 text-2 / page | 10.17:1 | ✅ |
| 浅色 text-3 / page | 4.53:1 | ✅ |
| 浅色 accent / page | 4.53:1 | ✅ |
| 浅色 link / page | 5.15:1 | ✅ |
| 浅色 link / accent-subtle | 4.67:1 | ✅ |
| 暖白字 / accent、accent-strong、accent-active | 5.07 / 7.54 / 9.62:1 | ✅ |
| 浅色 tip / note 标题 / 各自浅底 | 4.67 / 5.23:1 | ✅ |
| 浅色 important / warning / danger 标题 | 5.04 / 4.77 / 5.56:1 | ✅ |
| 浅色代码正文 / 代码卡 | 13.71:1 | ✅ |
| 浅色语法 token 最低（注释）/ 代码卡 | 6.09:1 | ✅ |
| 暗色 text-1 / page | 14.30:1 | ✅ |
| 暗色 link / page | 6.57:1 | ✅ |
| 暗色代码正文 / 代码卡 | 11.14:1 | ✅ |

容器色在浅色下都做过加深处理；暗色色板与组件样式保持原有设计，本次未改动。浅色代码语法由 `shiki-warm.mts` 的 `warmLight` 自声明，所有 token 对深咖底均 ≥6:1。

### 2.4 映射到 VitePress

`tokens.css` 把基础 `--vp-c-*` 指向 `--r-*`，`custom.css` 最后接管 VitePress 的 purple / important、代码与按钮映射。**不要在组件里直接写死色值**；纯色应进入 `tokens.css`，只有 VitePress 的 `--vp-*` 映射层引用 `--r-*`。

---

## 3. 字体

### 3.1 三套字体栈

```css
--r-font-serif: "Source Han Serif SC", "Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif;
--r-font-sans:  Inter, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
--r-font-mono:  "JetBrains Mono", "Cascadia Code", "Sarasa Mono SC", Consolas, monospace;
```

不引入任何网络字体文件（站点已有的 14 个 Inter woff2 来自 VitePress 默认主题，未增删）。

### 3.2 分工

| 场景 | 字体 |
| --- | --- |
| 文章 H1–H4、首页 Hero 名称、区块标题 | 宋体栈（`--r-font-serif`） |
| 正文、列表、界面、导航、侧栏、TOC、按钮 | 无衬线栈（`--r-font-sans`） |
| 代码、行内代码、kbd | 等宽栈（`--r-font-mono`） |
| STM32 页面 H1–H4 | 宋体栈（标题的「书页感」） |
| STM32 正文 | **无衬线栈**（决策 2：不再用衬线做正文） |

### 3.3 字号与行高

| 用途 | Token | 值 | 行高 |
| --- | --- | --- | --- |
| 正文 | `--r-fs-body` | 16.5px | 1.8 |
| 小号 | `--r-fs-small` | 14px | 1.7 |
| 图注/元信息 | `--r-fs-caption` | 13px | 1.6 |
| H1 | `--r-fs-h1` | 40px | 1.25 |
| H2 | `--r-fs-h2` | 28px | 1.35 |
| H3 | `--r-fs-h3` | 21px | 1.5 |
| H4 | `--r-fs-h4` | 17.5px | 1.55 |
| 代码 | `--r-fs-code` | 13.5px | 1.65 |

移动端（≤768px）正文降为 16px，H1 32px、H2 24px、H3 19px；≤640px 再各降 1–2px。标题一律 `text-wrap: balance`，段首不缩进（`text-indent: 0`）。

---

## 4. 间距、圆角、边框、阴影、动效

- **间距**：4px 基准 —— `--r-space-1/2/3/4/6/8/12/16/24` = 4/8/12/16/24/32/48/64/96。
- **圆角**：`--r-radius-sm 4` / `md 6` / `lg 8` / `xl 12`。卡片用 lg，代码块用 md，行内代码用 sm。
- **边框**：统一 1px `--r-border`；表格内线用 1px `--r-border`，外框 `--r-border-strong`。
- **阴影**：只用两级 —— `--r-shadow-sm`（浮起 1px）与 `--r-shadow-md`（浮层）。**没有大投影**。
- **动效**：`--r-dur 160ms` + `--r-ease cubic-bezier(.4,0,.2,1)`；只用于颜色、边框、透明度，不做位移或缩放动画。

---

## 5. 布局

### 5.1 桌面三栏（≥1280px）

```
┌───────────────────────────── 导航 60px ─────────────────────────────┐
├── 侧栏 256 ──┬────── 正文 780 ──────┬── 目录 208 ──┬── 余量 ──┤
│              │                      │              │          │
└──────────────┴──────────────────────┴──────────────┴──────────┘
                        版心上限 1440px
```

- `--r-sidebar-width: 256px`、`--r-content-width: 780px`、`--r-aside-width: 208px`、`--vp-nav-height: 60px`。
- 1280–1439px 之间不做固定 780，改用 `calc(100vw - 560px)` 让正文随窗口收放。
- 960–1279px：目录收起（VitePress 原生），正文仍 780。
- <960px：侧栏变抽屉，正文满宽（`#app .VPDoc .content-container` 解除上限）。
- 覆盖方法：默认主题的 688px 是带 `data-v` 的 scoped CSS，**必须用 `#app` 前缀**（见 `foundation.css` 第 2 段）。

### 5.2 首页

- 版心上限 `--r-home-width: 1200px`（默认主题 1152，只做小幅收敛）。
- Hero：名称 52px 宋体、文案 30px、tagline 16px；不铺满整屏、不加背景图。
- Feature 卡片：2 列（≤768 变 1 列），12px 圆角，`--r-shadow-sm`，图标底 `--r-accent-subtle`。

---

## 6. 组件规范（都已在 `foundation.css` 落地）

| 组件 | 关键规则 | 位置 |
| --- | --- | --- |
| 顶部导航 | 60px 高、半透明 `--r-nav-bg` + 12px 模糊、底部 1px 线、菜单 13.5px/500、激活用 `--r-link` | §2 |
| 侧栏 | 256px、页面底直接作背景、分组标题 12.5px 大写、当前项 `--r-link` + 600、缩进 8/16/24 | §2 |
| 右侧目录 | 208px、条目 13px、激活 2px 滑块 + `--r-link`、`scroll-padding-top` 补偿 60px 导航 | §2 |
| 正文容器 | 780px、上下 48px 起、H2 距上块 40px、H3 32px | §3 |
| 链接 | `--r-link`、下划线 34% 透明、hover 实线 + accent-strong | §3 |
| 列表 | 无序 `·` 16px 缩进、有序数字对齐、嵌套第二层起缩进 20px | §3 |
| 引用块 | 2px accent 左边线、`--r-bg-muted` 底、右侧圆角 6px、次级字色 | §3 |
| 提示框 | 圆角 8px、左右 1px 边、标题 14px/600 + 容器色、正文次级色 | §6 |
| 代码块 | `--r-code-bg`、1px 边、8px 圆角、13.5px/1.65、横向滚动、复制按钮右上、`tabindex=0` | §4 |
| 行内代码 | `--r-bg-muted`、4px 圆角、`--r-code-text`、13px | §4 |
| 表格 | 全宽、表头 `--r-bg-muted`、单元格 12/14 padding、`--r-border` 内线、窄屏允许横滚 | §5 |
| 折叠块 | 6px 圆角、hover 标题变 `--r-link`、`summary` 前三角保留 | §6 |
| 图片 | 自动 `border-radius 6`、1px 边、最大宽 100%、图注 13px/次级、居中 | §6 |
| 文档页脚 | 上一篇/下一篇卡片、12px 内边距、hover 边线变 accent | §7 |
| 首页 | Hero + Feature 收敛（结构改造留到 T2） | §8 |
| 页脚 | 上边框、13px、居中、次级色 | §9 |

### STM32 专属（`stm32.css`）

- 只保留「书页感」：暖色引用块、衬线标题、`--book-*` 变量映射到 Token（不再有第二套色值）。
- 正文改无衬线、行高 1.8、`text-align: left`（原来两端对齐在 CJK 长文里易出大空隙）。
- 内容宽随 `--r-content-width`（780），不再用 46rem。
- 表格横滚容器、参考表可聚焦、`reference-index` 可打印展开等原生能力全部保留。

---

## 7. 明暗模式

- 三态：`auto`（跟随系统）/ `light` / `dark`，沿用 DefaultTheme 的 `VPSwitchAppearance` 与 `localStorage.vitepress-theme-appearance`。
- 防闪烁靠 VitePress 注入的早期脚本（`<html class="dark">` 在首帧前写好），未新增机制。
- 代码高亮用自声明的 shiki 双主题（`warmLight` / `warmDark`），随 `class="dark"` 切换：浅色模式是深咖代码卡上的暖奶油与陶土橙语法，暗色模式保持炭灰底陶土语法。
- 浅色背景是暖米纸加极淡陶土/赭石径向色晕、细点与噪点；斜向纤维关闭。暗色仍沿用原炭灰底。
- 图片不做明暗反转；数学公式（MathJax SVG）自适应 `currentColor`。

---

## 8. 已知偏差与后续阶段

| 项 | 现状 | 计划 |
| --- | --- | --- |
| 首页仍是默认 hero 结构 | 视觉已收敛，信息架构未动 | T2 重构 Hero/Search/Research Areas/Current Work/Footer |
| 回到顶部 | 桌面端仍无按钮（只有移动端目录下拉里有） | T4 新建 ~30 行组件，先确认内置能力不足 |
| 移动端 C 页两列表格 | 仍会被挤成逐字竖排 | T3 给 C 课程也加横滚容器（当前只有 STM32 插件的表格带 `.table-scroll`） |
| Logo | 只有 3 个方向草图（`_tmp/t1/logo-directions.html`），未定稿 | 选定方向后补 16/24/32/48/96 五档 + favicon + og:image |
| 中文标题字体 | Windows 上回退到 SimSun | 不引入字体文件；如未来要思源宋体，需评估体积后再定 |
| 搜索弹窗 | 仍是默认样式，跟随 token 的少量变量 | T4 再调（不改结构） |

---

## 9. 维护手册

1. **改颜色**：先改 `tokens.css` 的 `--r-*`；代码语法要同步改 `shiki-warm.mts`，VitePress 旧色阶的最终接管在 `custom.css`。正文强调色、代码块文字、行内代码/Mermaid 节点是三套独立用途，不能共用一个颜色。
2. **改宽度**：`--r-content-width` / `--r-sidebar-width` / `--r-aside-width` 一处生效；若默认主题另有固定值（如 `.content-container` 的 688px），检查 `foundation.css` 第 2 段的 `#app` 覆盖是否需要同步。
3. **加新组件样式**：先看 `foundation.css` 是否已有同类规则，再决定追加段落；不要新建第二份 Token。
4. **三个坑（都踩过）**：
   - `.VPDocAside .spacer` 是 `flex-grow` 占位元素，**不能上色**，否则目录下方出现一大块实心灰块。
   - 默认主题布局规则带 `data-v` 作用域，普通选择器覆盖不住，用 `#app` 提特异性。
   - 改了主题 CSS 后 `npm run build:docs` 会清空 `dist`，**必须重启 `vitepress preview`**（sirv 在启动时索引目录），否则预览页拿不到新哈希的 CSS，会以裸 HTML 呈现。

---

## 10. 决策记录（用户 2026-12-07 确认）

| # | 决策 |
| --- | --- |
| 1 | 品牌强调：Light 陶土 `#B34C2D` / Dark 陶土橙 `#D97757`；文字链接另用达标的 `--r-link`（2026-12-27 由早期冷蓝校准为暖纸配色） |
| 2 | STM32：标题宋体、正文无衬线，保留纸面质感与作用域 |
| 3 | 正文桌面宽度 780px，窄屏响应式；代码/表格/公式不得撑破 |
| 4 | 首页首版用 Markdown + 自定义容器，不新增 Vue 组件 |
| 5 | Logo 先提 3 个方向，选定后做正式版 |
| 6 | 公式问题走 T0.5，改派生脚本而非生成结果；源不可用则停止 |
| 7 | 坏锚点加显式稳定锚点，历史链接继续有效 |
| 8 | 孤儿 HTML 移出 `public/`，保留文件 |
| 9 | Recently Updated 不在 T2 实现 |
| 10 | 回到顶部：T4 允许 ~30 行 CREATE，需先确认内置不可行 |
