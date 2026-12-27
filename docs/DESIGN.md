# Rysta 2.0 设计系统 · c-kb 落地规范

> 状态：**已按根规范落地（2026-12-28 全站样式重写）**。
> 意图层唯一来源是工作区根目录的 [`DESIGN.md`](../../DESIGN.md) 与执行样张 [`DESIGN.html`](../../DESIGN.html)；本文件只说明 **c-kb 文档站如何落地**，与根规范冲突时以根规范为准。
> 实现层：`docs/.vitepress/theme/tokens.css`（色板、字体、圆角、间距与 VitePress 映射）、`config.mts`（站点 head）。

---

## 1. 分层与单一真源

| 文件 | 只负责 | 不负责 |
| --- | --- | --- |
| `tokens.css` | 浅/暗色板、语义别名、字号/间距/圆角/阴影、**全部 `--vp-*` 颜色映射**、按钮与提示框的 VitePress 变量、栏目色 `.sec-*` | 具体元素样式 |
| `style.css` | Mermaid 缩放画布与灯箱（颜色全部读 token） | 色值 |
| `stm32.css` | `.stm32` 作用域：引用块暖纸、表格、图注、打印；`--book-*` 全部映射 token | 第二套色值；ST 专属衬线标题（已移除） |
| `foundation.css` | 导航/侧栏/目录/正文排版/标题/链接/引用/列表/代码/表格/提示框/页脚/滚动条/焦点环 | 色值字面量 |
| `learn.css` | `/learn/` 卡片、线性代数资料卡、数学 PDF 资料卡 | 色值字面量 |
| `reading.css` | 阅读进度、回到顶部、文末反链、站点地图、知识栏小件 | 色值字面量 |
| `home.css` | 首页 Hero、续读、最近更新、课程索引 | 色值字面量 |
| `custom.css` | 搜索框/主题开关装饰、纸纹、工具类、主题切换过渡、书签 UI | 任何 `--vp-*` 重复映射、正文元素重复样式 |
| `mermaid.ts` | 从 `getComputedStyle(document.documentElement)` 读取 `--r-*` 生成 Mermaid 主题变量 | 颜色常量 |
| `components/QuizBank.vue` | 做题卡（scoped 样式只写 `--r-*`） | `--vp-*` 颜色变量、色值 |
| `index.ts` | 主题切换、`meta theme-color` 跟随 `--r-bg-page` | 色值 |

三条硬规则：

1. **颜色、字体、圆角、间距只写在 `tokens.css`**。任何 `.css` / `.vue` / `.ts` 里不出现 `#hex`、`rgb()/rgba()`、`hsl()` 或 `color-mix()` 色值字面量；`--vp-c-*`、`--vp-button-*` 只允许出现在 `tokens.css`。
2. **业务样式只写语义名 `--r-*`**；VitePress 外壳需要的 `--vp-*` 映射集中在 `tokens.css`，组件不再直接引用 `--vp-c-*`。
3. **明暗两套只改 `:root` 与 `.dark` 的色板值**；语义层、映射层与组件规则只写一次。组件里不再出现 `.dark` 覆盖色值的补丁（固定浅色场景 `--r-paper-fixed*` 与打印 `--r-print-*` 除外）。

---

## 2. 颜色（c-kb 落地值）

根 `DESIGN.md` 的「Token 注册表」是唯一完整清单；下表是 c-kb `tokens.css` 对齐后的关键值（浅 / 暗）：

| 语义 | Token | 浅色 | 暗色 |
| --- | --- | --- | --- |
| 页面底（暖纸） | `--r-bg-page` | `#f0eee6` | `#1a1a19` |
| 卡面 / 浮层 / Mermaid 节点 | `--r-bg-surface` | `#faf9f5` | `#242422` |
| 纸深 / 输入 / 表头 | `--r-bg-muted` | `#e7e2d7` | `#2e2e2c` |
| 浅面 / 内嵌块 | `--r-bg-subtle` | `#f5f1e8` | `#202020` |
| 暖纸底（STM32 引用/图注） | `--r-bg-warm` | `#f3e6cb` | `#282826` |
| 通用引用 / 默认提示底 | `--r-quote-bg` | `#f7e8dd` | `#212120` |
| 主墨 / 次墨 / 辅助墨 | `--r-text-1/2/3` | `#191714` / `#3b3731` / `#726b60` | `#e9e9e4` / `#a9a9a3` / `#8b8b84` |
| 装饰线 / 强调线 | `--r-border` / `--r-border-strong` | `#d9d1c2` / `#c3b8a6` | `rgba(233,233,228,.07)` / `.13` |
| 可交互控件边框 | `--r-control-border` | `#7f7464` | `rgba(233,233,228,.42)` |
| 陶土橘 tone（只装饰） | `--r-accent` | `#d97757` | `#d97757` |
| 陶土橘 deep（文字/链接/按钮） | `--r-accent-strong` | `#a44727` | `#d97757` |
| 按钮 hover / active | `--r-accent-hover` / `--r-accent-active` | `#8e3c20` / `#8e3c20` | `#e08a68` / `#cf6b4c` |
| 淡底 | `--r-accent-subtle` | `#f5dfd3` | `rgba(217,119,87,.14)` |
| 正文链接 / hover | `--r-link` / `--r-link-hover` | `#a44727` / `#8e3c20` | `#dd8a6c` / `#e79c81` |
| 赭（易错/提示） | `--r-ochre` / `--ochre-deep` / `--ochre-soft` | `#b3843b` / `#7d5a24` / `#f3e6cb` | `#cdb789` / `#d9a86a` / `#2b2519` |
| 青灰（考试/图解） | `--r-slate` / `--slate-deep` / `--slate-soft` | `#3f6073` / `#2e4c5c` / `#e0e9ec` | `#7fa9d6` / `#a9c7d6` / `#1d262b` |
| 梅（拓展/注记） | `--r-plum` / `--plum-deep` / `--plum-soft` | `#7d5364` / `#623c4d` / `#efe1e6` | `#c99fa4` / `#d3b0b4` / `#2a2325` |
| 状态色 | `--r-success/warning/danger/note` | `#40594a` / `#7d5a24` / `#a44727` / `#623c4d` | `#8fbf94` / `#d9a86a` / `#d9948f` / `#c9a887` |
| 代码块 | `--r-code-bg` / `--r-code-text` / `--r-code-muted` / `--r-code-border` | `#221f1b` / `#f1eadc` / `#a89c8c` / `#38332c` | `#2e2e2c` / `#ede8dd` / `#a8a296` / `#3a3a38` |
| 行内代码 | `--r-code-inline-bg` / `--r-code-inline-text` | `#f5f1e8` / `#3b3731` | `#2e2e2c` / `#ede8dd` |
| 模态遮罩 | `--r-backdrop` | `color-mix(code-bg 42%, transparent)` | `color-mix(code-bg 60%, transparent)` |
| 固定浅色纸面 | `--r-paper-fixed` / `--r-paper-fixed-dot` | `#faf9f5` / `#d9d1c2` | **不翻转**，仍 `#faf9f5` / `#d9d1c2` |
| 打印 | `--r-print-paper` / `--r-print-ink` / `--r-print-code-bg` | `#ffffff` / `#191714` / `#f5f1e8` | **不翻转**，固定浅色打印 |

使用边界：

- **tone 只装饰、deep 才承载文字、soft 只做淡底**：`--r-accent` 不用于任何文字、链接、提示标题或浅色按钮底；文字/链接/交互一律 `--r-accent-strong` / `--r-link`。暗色下 `--r-accent-strong` 本身等于 `#d97757`，组件仍写语义名，不按明暗分支。
- 可交互控件边框一律 `--r-control-border`（≥3:1）；`--r-border-strong` 只做 decorative 分隔线/幽灵按钮描边。
- 链接必须带下划线（`text-decoration: underline`，默认 1px，offset 2–3px）；hover 转 `--r-link-hover` 且保留/加粗下划线。不能只靠颜色区分。
- 代码块固定深底 + 暖字；行内代码独立浅面芯片；两者不共用文字色。Mermaid 节点用 `--r-bg-surface`（暗色为抬升面），不跟代码块变深。
- 绿色只表达「正确/成功」，不做装饰；青灰只做考试/图解/知识语义，不做主强调。
- 栏目色 `.sec-learn/research/build/knowledge` 在 `tokens.css` 中成套映射到陶土橘/梅/赭/青灰三阶，组件只读 `--r-sec-accent/link/soft`。

---

## 3. 字体与字号

| 角色 | 字体栈 | 用法 |
| --- | --- | --- |
| sans | `--r-font-sans`（Inter / PingFang SC / Microsoft YaHei / Noto Sans SC / system-ui） | 正文、UI、**所有中文标题**、标签、按钮 |
| serif | `--r-font-serif`（Songti SC / Noto Serif SC / Georgia…） | 仅英文品牌主标（首页 `Rysta` 72px、导航/页脚 `RYSTA` 字标）与参考页品牌行 |
| mono | `--r-font-mono`（JetBrains Mono / Cascadia Code / Sarasa Mono SC / Consolas） | 代码、行内代码、路径、版本号、时间戳、键帽、数字列 |

- **中文标题一律 sans 700**：`h1 38 / h2 27 / h3 19.5`（700），`h4 17 / h5 15 / h6 13.5`（600）。`stm32.css` 不再把 H1–H6 改回宋体；全站标题与正文同源。
- 文章正文 16.5px / lh 1.8；lead 17.5 / 1.75；small 14 / 1.6；caption 13 / 1.55；micro 11.5 / 1.5；label 11.5 / 600 / 0.12em / 全大写；代码 13.5 / lh 1.6。
- 首页品牌主标（英文 `Rysta`）可用 serif 72px，移动端 48px；tagline 等英文说明句走 sans，不用小字号衬线。
- 不新增网络字体文件；仅沿用 VitePress 自带 Inter。

---

## 4. 圆角、边框、阴影、动效

- **圆角**：`--r-radius-sm 3` / `md 5` / `lg 7` / `xl 10`。文档站全部止于 10px：
  - 卡片：`lg`（learn / PDF / 资料卡）；阅读/交互面板与提示框：`sm`；代码块：`md`；行内代码、键帽、tag、徽标：`sm`（胶囊 badge 可用 `999px`）；按钮：`sm`；模态对话框：`xl`。
  - 不再使用旧值 4/6/8/12。独立浮起大卡片才用 `lg`，行内元素与按钮不用 `lg/xl`。
- **描边**：统一 1px；结构分隔 `--r-border`，强调分隔 `--r-border-strong`，可聚焦控件 `--r-control-border`，代码块 `--r-code-border`。表格只保留横线（表头与行线），去掉整行格线。
- **阴影**：`--r-shadow-sm`（卡片静止）、`--r-shadow-lift`（卡片 hover / 浮层）；`--r-shadow-md` 留给下拉/浮层。模态遮罩用 `--r-backdrop`，弹窗用 `--r-shadow-lift`。浅色阴影用暖棕，暗色用低透明黑。
- **动效**：`--r-dur 160ms` + `--r-ease cubic-bezier(0.4,0,0.2,1)`；只过渡颜色、边框、阴影/透明度，不做位移或缩放；`prefers-reduced-motion` 下关闭过渡与阴影变化。
- **焦点**：全站统一 `outline: 2px solid var(--r-focus-ring); outline-offset: 2px;`（个别组件 offset 3px），禁止只换颜色或 `outline:none` 无替代。
- **六态**：按钮、链接、卡片、输入框按 default / hover / active / focus-visible / disabled / loading 验收；disabled 用 `opacity:.5` 或灰字 + `cursor:not-allowed`，loading 保持布局稳定。

---

## 5. 布局

- 桌面三栏：导航 60px、侧栏 256px、正文 780px、右侧目录 208px、版心上限 1440px；首页版心上限 1200px。
- 1280–1439px 正文用 `calc(100vw - 560px)`；<960px 侧栏变抽屉、正文满宽；<768px 移动端栅格收为单列。
- 默认主题 scoped 规则需 `#app` 前缀提特异性（见 `foundation.css`）。
- `.VPDocAside .spacer` 是 flex 占位元素，不得上色（历史踩坑）。

---

## 6. 组件落地要点

| 组件 | 规则 | 位置 |
| --- | --- | --- |
| 导航 | 60px、`--r-nav-bg` 模糊、底部 hairline；菜单 13.5px、次级色；hover/active 转 `--r-link` + 底线下划线；当前栏目标记 `--r-accent` 2px 短线；品牌字标 serif | `foundation.css` |
| 侧栏 / 目录 | 页面底、分组标题 12.5px/600；当前项 `--r-link` 600 + 左侧 `--r-accent` 2px 指示条；链接 radius `md`；目录 marker `--r-accent` | `foundation.css` |
| 标题 | 全站 sans 700（h4–h6 600），`--r-text-1`；h2 下边线 hairline | `foundation.css` |
| 链接 | `--r-link`、下划线 1px 常显；hover `--r-link-hover` + 2px；focus-visible 统一环 | `foundation.css` |
| 引用块 | `--r-quote-bg` 或 STM32 `--r-bg-warm`、左 3px `--r-accent-strong`、radius `sm`、padding 14/16 | `foundation.css` / `stm32.css` |
| 提示框 | 通用底 `--r-quote-bg`；tip/note/important/warning/danger/success 各用 `*-soft` 底 + 同语义文字 + 左边 3px 同色条；radius `sm`；padding 14/16；标题 600 | `foundation.css` |
| 代码块 | 深咖底、`--r-code-text`、radius `md`、padding 14/16、13.5px/1.6、无大阴影；语言标签 `--r-code-muted`；复制按钮 `--r-code-bg` + `--r-code-border`，hover 边框亮一档 | `foundation.css` / `stm32.css` |
| 行内代码 | `--r-code-inline-bg` 浅面、`--r-code-inline-text`、radius `sm`、9px 内边距 | `foundation.css` / `stm32.css` |
| 表格 | 表头 `--r-bg-muted` + `--r-text-2` 13px；仅横线（`--r-border`）；隔行 `--r-bg-subtle`；末行无线；容器横滚 | `foundation.css` / `stm32.css` |
| 卡片（learn / PDF / 资料卡） | `--r-bg-surface`、hairline 边、radius `lg`、静止 `--r-shadow-sm`、hover 边 `--r-accent-strong` + `--r-shadow-lift`；不再位移 | `learn.css` |
| 标签 / kicker | sans 11.5px/600/0.12em 大写、`--r-text-2`；胶囊 tag 用 `--r-accent-subtle` 底 + `--r-accent-strong` 字 | `learn.css` / `QuizBank.vue` |
| 做题卡 QuizBank | 面板 `--r-quote-bg` + hairline + radius `sm`；选项白面（`--r-bg-surface`）控件边 `--r-control-border`、radius `sm`、hover 边 `--r-accent-strong`；选中/正确/错误分别用 accent-subtle / success-soft / danger-soft；按钮六态与焦点环齐全；scoped 样式只用 `--r-*` | `components/QuizBank.vue` |
| 书签 | 按钮边 `--r-control-border`、radius `sm`；hover/active/强调用 `--r-accent-strong`/`--r-link`；危险操作 hover 仅 `--r-danger` 文字/边框；标题 sans；mark 用 `--r-accent` 装饰条 | `custom.css` |
| Mermaid | 画布 `--r-bg-page`、节点 `--r-bg-surface`、文字 `--r-text-1/2`、边 `--r-control-border`、强调 `--r-accent-strong`；灯箱/复制按钮/缩放条全读 token；`--r-backdrop` 遮罩 | `mermaid.ts` / `style.css` |
| 首页 | 品牌字标 serif；Hero 动作、续读进度（填充 `--r-accent-strong`）、ledger 全部 `--r-*`；工具按钮 ghost 风格 | `home.css` |
| 搜索 / 主题开关 | `--r-bg-surface` 底、`--r-control-border` 输入边、`--r-accent-strong` hover 边、kbd `--r-border-strong`；只保留装饰性覆盖 | `custom.css` |

---

## 7. 明暗、纸纹与打印

- 默认浅色（首次访问强制 light）；VitePress 三态开关保留；`meta theme-color` 初始 `#f0eee6`，挂载后由 `index.ts` 读 `--r-bg-page` 跟随切换。
- 浅色纸纹：body 叠极淡陶土/赭石径向色晕（`--r-paper-glow-left/right`）、`--r-paper-dot` @26px 点阵、`body::after` 噪点 `--r-paper-grain-opacity: .035`；纤维关闭。暗色上述全部为 `transparent/0`，不画纸纹、不加 1px 全包围框。
- 固定浅色场景：STM32 手绘舞台 `.book-scene` 用 `--r-paper-fixed` + `--r-paper-fixed-dot`；暗色白底插图衬底同样用 `--r-paper-fixed`，不随主题翻转。
- 打印/PDF：`@media print` 页面白底 `--r-print-paper`、墨 `--r-print-ink`、代码/表头/隔行浅底 `--r-print-code-bg`；暗色打印覆盖同样落固定浅色 token；隐藏交互按钮、展开折叠、表格允许断页。
- 代码语法由 `shiki-warm.mts` 驱动：浅色/暗色两主题都保持深咖底暖字；token 不另造。

---

## 8. 维护与验收

改样式顺序：**先根 `DESIGN.md` 注册表（新增 token 必须先登记）→ `node tools/design/check-tokens.mjs` → `tokens.css` → 组件样式 → 真实页面（浅/暗/移动）目测**。

每次改完跑：

```powershell
node tools/design/check-tokens.mjs
cd c-kb
npm run build:docs
```

并把构建后 `docs/.vitepress/dist` 用 `npm run preview:docs` 起服务，在浅色与暗色各看一页真实文章、`/learn/` 与首页（Mermaid 图、代码块、表格、提示框、QuizBank 书签）；`npm run build:docs` 会清空 `dist`，改了主题后必须重启 preview（sirv 启动时索引目录）。

色值/Audit 命令（在 `c-kb/docs/.vitepress/theme`）：

```powershell
# 除 tokens.css 外，任何颜色字面量或 --vp-c-* 都应为空
Get-ChildItem -Recurse -Include *.css,*.vue,*.ts | Where-Object Name -ne 'tokens.css' |
  Select-String -Pattern '--vp-c-|--vp-button-|#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\('
```

---

## 9. 2026-12-28 对齐记录

- 根规范补齐 c-kb 所需派生 token 注册：`accent-hover`、`code-highlight`、`backdrop`、`paper-glow-left/right`、`paper-dot-size`、`paper-fixed`、`paper-fixed-dot`、`print-paper/ink/code-bg`；`check-tokens.mjs` 通过（主 47 / 派生 22）。
- `tokens.css`：`color-scheme`/滚动条色、`--r-backdrop`、`--r-accent-hover`、`--r-brand-2/3`、代码/导航/侧栏/提示框/按钮全量 `--vp-*` 映射；`.dark` 只覆盖色板与必要按钮档。
- `custom.css`：793 行压到约 400 行，只留搜索/开关装饰、纸纹、工具类、切换过渡、书签 UI；删除重复映射、衬线正文与重复卡片规则。
- `foundation.css` / `stm32.css` / `style.css` / `reading.css` / `home.css` / `learn.css` / `QuizBank.vue` / `mermaid.ts`：颜色字面量清零，标题全部 sans，圆角归 3/5/7/10，控件边框换 `--r-control-border`，链接下划线常显，提示框语义类补全，卡片 hover 去位移，打印改固定浅色 token。
- `config.mts` 初始 `theme-color` 从旧 `#f9f9f5` 改为暖纸 `#f0eee6`。

---

## 10. 决策记录（与根规范同步）

| # | 决策 |
| --- | --- |
| 1 | 配色内核：暖纸 `#f0eee6` + 三阶墨 + 陶土橘三阶（tone 装饰 / deep 文字·链接·按钮 / soft 淡底）；赭·青灰·梅语义色；绿色只表达正确/成功；旧朱砂与旧象牙纸退役。 |
| 2 | 标题全站 sans 700；衬线只给英文品牌主标与品牌字标；mono 只给技术信息。 |
| 3 | 正文桌面宽 780px；代码/表格/公式不得撑破；窄屏响应式。 |
| 4 | 统一分层：`tokens.css` 唯一真源；组件只用 `--r-*`；`--vp-*` 颜色映射只在 `tokens.css`。 |
| 5 | 暗色只服务文档站；讲解页固定浅色；固定浅色纸面与打印用独立 `--r-*` token，不按明暗分支。 |
| 6 | 圆角/间距/阴影/焦点环按根规范六态验收；不做位移/缩放动画。 |
| 7 | 新增或改色先改根 `DESIGN.md` 注册表并过 `check-tokens.mjs`，再改 CSS。 |
