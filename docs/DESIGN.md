# Rysta 2.0 设计系统（T1）

> 状态：**T1 已落地，等待验收**。本文件是后续 T2–T5 的唯一视觉参照。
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

| Token | 含义 | Light | Dark |
| --- | --- | --- | --- |
| `--r-bg-page` | 页面底 | `#f7f8fa` | `#15181d` |
| `--r-bg-surface` | 卡片 / 浮层 | `#ffffff` | `#1c2128` |
| `--r-bg-muted` | 次级底（引用、代码行内） | `#f1f3f6` | `#232a33` |
| `--r-bg-subtle` | 更浅的分区块 | `#fafbfc` | `#1a1f26` |
| `--r-bg-warm` | 纸面暖底（STM32 引用/图注） | `#faf8f3` | `#211f1a` |
| `--r-text-1` | 正文主色 | `#232a33` | `#e4e8ee` |
| `--r-text-2` | 次级说明 | `#5c6673` | `#a3adba` |
| `--r-text-3` | 图注 / 元信息 | `#68717d` | `#7a8493` |
| `--r-border` | 常规分隔线 | `#e4e7ec` | `#2d3540` |
| `--r-border-strong` | 表格/输入框描边 | `#d0d6df` | `#3c4652` |
| `--r-accent` | 品牌强调（图标、边框、填充） | `#527daa` | `#83a9d2` |
| `--r-accent-strong` | 强调的深一档（按钮底、hover） | `#3f688f` | `#a3c2e2` |
| `--r-accent-subtle` | 强调的浅底（选中、tip 底） | `#edf2f7` | `#1f2c3a` |
| `--r-link` | **文字**链接与激活项 | `#476f9b` | `#9cbbda` |

### 2.2 为什么文字链接不直接用 accent

`#527daa` 在 `#f7f8fa` 上对比度只有 **4.06:1**，落在 AA 正文标准（4.5:1）之下。所以：

- `--r-accent`（4.06:1）只用于**非文字**元素：图标、2px 左边线、TOC 滑块、focus 环。
- `--r-link`（**4.92:1**，soft 底 4.64:1）承担所有文字链接、侧栏/TOC 激活态。
- 两者同一色相族，肉眼上仍是一套蓝；这是「品牌色不变、可读性达标」的折中。

### 2.3 对比度实测（WCAG 2.1 AA，已逐项验证）

| 配对 | 比值 | 结论 |
| --- | --- | --- |
| text-1 正文 / page | 13.6:1 | ✅ |
| text-2 次级 / page | 5.5:1 | ✅ |
| text-3 图注 / page | 4.65:1 | ✅ |
| link / page | 4.92:1 | ✅ |
| link / accent-subtle | 4.64:1 | ✅ |
| 白字 / 按钮 accent-strong | 5.85:1 | ✅ |
| tip/note 标题 / 浅底 | ≥4.6:1 | ✅ |
| important / warning / danger 标题 | 5.4 / 5.2 / 6.1 | ✅ |
| 暗色 text-1 / page | 14.5:1 | ✅ |
| 暗色 link / page | 8.9:1 | ✅ |

容器色（tip/note/important/warning/danger）在浅色下都做过加深处理；暗色沿用 VitePress 的深底 + 浅字组合，未改动。

### 2.4 映射到 VitePress

`tokens.css` 末尾把 `--vp-c-*` 全部指向 `--r-*`：`bg / bg-alt / bg-soft / bg-elv`、`text-1..3`、`divider / border / gutter`、`brand-1..3`、`brand-soft`、`default-*`、`tip / note / important / warning / danger`、`code-*`、`button-brand-*`、`home-hero-*`。**不要在组件里直接写 `--vp-*`**，改 Token 即可全站生效。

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
- 代码高亮用 shiki 双主题（`github-light` / `github-dark`），随 `class="dark"` 切换，无需改代码块。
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

1. **改颜色**：只改 `tokens.css` 的 `--r-*`，`--vp-*` 映射层不用动。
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
| 1 | 品牌主色 Light `#527DAA` / Dark `#83A9D2`，映射到 `--vp-c-brand-*`；文字链接另用达标的 `--r-link` |
| 2 | STM32：标题宋体、正文无衬线，保留纸面质感与作用域 |
| 3 | 正文桌面宽度 780px，窄屏响应式；代码/表格/公式不得撑破 |
| 4 | 首页首版用 Markdown + 自定义容器，不新增 Vue 组件 |
| 5 | Logo 先提 3 个方向，选定后做正式版 |
| 6 | 公式问题走 T0.5，改派生脚本而非生成结果；源不可用则停止 |
| 7 | 坏锚点加显式稳定锚点，历史链接继续有效 |
| 8 | 孤儿 HTML 移出 `public/`，保留文件 |
| 9 | Recently Updated 不在 T2 实现 |
| 10 | 回到顶部：T4 允许 ~30 行 CREATE，需先确认内置不可行 |
