# Rysta · 个人知识站

按课程与领域组织的个人知识空间：C 语言课程笔记与 PTA 题解、47 章 STM32 教程、机器人队嵌入式培训、英语四六级复习资料、五个项目档案、一套 Topic / Concept / MOC 知识网络，以及按方向组织的 Research 论文精读。用 [VitePress](https://vitepress.dev) 构建。

- **正式站**：<https://rysta.pages.dev>
- **加入今日**：在文章标题或二、三级小节旁点「＋ 加入今日」，新标签页会打开 Rysta 的数字终端，预填标题和原文锚点，确认保存后才创建任务。
- **公式复制**：点一下公式（或 Tab 聚焦块级公式后按回车）即可复制 LaTeX 源码，底部会出现「已复制公式源码」提示。
- **英语四六级**：<https://rysta.pages.dev/learn/english/>
- **源码仓库**：<https://github.com/be-lu-ga/rysta-knowledge-hub>（2027-01 由 `be-lu-ga.github.io` 更名）
- 早期由 GitHub Pages 发布（`be-lu-ga.github.io`），2026-12 起停用，旧入口不再维护。

## 文章排版

- 提示块：单独写一行 `> [!NOTE]`，下一行写 `> 正文`。类型还支持 `TIP`、`IMPORTANT`、`WARNING`、`CAUTION`。
- 仓库卡片：单独写一行 `::github{repo="owner/repo"}`，打开文章时向 GitHub 请求 Star、Fork 和许可证；请求失败时保留仓库链接。
- 代码：围栏起始行写 `` ```js collapse={2-3} ``，折叠第 2 至 3 行；多段用 `collapse={1-2,4-5}`。复制按钮包含折叠部分。Mermaid 和代码组选用原生渲染。
- 公式：行内用 `$x^2$`，独立公式用两行 `$$` 包住公式正文。隐藏文字用 `:spoiler[答案]`，悬停或键盘聚焦时显示。

## 站点结构

```
docs/
├── index.md            # 首页：领域卡片、课程库、专题入口
├── learn/              # 学习总览：C 语言 / STM32 / 机器人培训 / 英语 四选一入口
│   └── english/        # 英语四六级：作文 / 单词（含精读） / 翻译 / 做题手册（/learn/english/）
├── c/                  # C 语言：9 篇笔记、3 个速查专题、PTA 题解与独立题面页（派生）
├── stm32/              # STM32 教程：47 章正文、6 篇附录、4 份速查表（派生）
├── rc-embedded/        # 机器人队嵌入式培训（2026 秋）
├── projects/           # 项目档案：Nand2Tetris、FemtoRV、UICRM、micrograd、AI 原理
├── concepts/           # 概念卡
├── knowledge/          # 知识网络：MOC 地图、主题页、索引
├── research/           # 论文精读：architecture / ai-core / tinyml 三方向（_template.md 仅供本地写作，已 srcExclude）
├── public/             # 图示、题面图片、品牌资源
├── DESIGN/             # 设计规范与工作流文档（含 T3.x 决策记录）
└── .vitepress/         # 站点配置、主题、数据生成
```

## 知识体系

- 知识页的 frontmatter 由 `docs/.vitepress/data/taxonomy.mjs` 统一定义（type / domain / status / tags / related / references 等），`scripts/check-metadata.mjs` 做 14 项校验。
- 可发现的节点分三层：**MOC（地图）→ Topic（主题）→ Concept（概念卡）**，项目档案归入 Build 域；每个页面都通过 `related` 与正文链接互相可达。
- 新增笔记的接入流程见 [T3.4 工作流](docs/DESIGN/T3.4-KNOWLEDGE-INTAKE-WORKFLOW.md)：
  - `npm run intake -- <文件路径>`：只读审计，产出 8 节关联报告（Topic / Concept / 相关笔记 / MOC / 新建建议，附理由与依据）；
  - 人工确认后 `npm run intake -- <文件路径> --apply`：通过四道闸门后补 frontmatter、写入 `related`、追加「关联」小节；闸门为元数据 issue 非 0、文件未提交（`??`）、`related` 超过 5 条、正文已有 `## 关联` 但未加 `--replace-links`；
  - `npm run intake:audit` 全量体检；`npm run intake:verify` 一条命令跑完构建 + 元数据 + 反链 + 链接锚点 + 重复 + 搜索索引 + 代码围栏 + viewport + 仓库卫生九项验收。

## Research 论文精读

`research` 模块路由 `/research/`，按「芯片与体系结构」「AI 核心架构」「端侧 AI / TinyML」三个方向收录论文精读，每篇都要求回到原始论文、写清机制推导与结论边界，而不是转述二手解读。

| 方向 | 收录范围 | 首批论文 |
| --- | --- | --- |
| 芯片与体系结构 | 体系结构、加速器、性能模型 | 体系结构的黄金时代、Roofline、TPU v1 |
| AI 核心架构 | 网络结构、注意力、训练系统 | ResNet、Transformer、FlashAttention |
| 端侧 AI / TinyML | 微控制器部署、模型搜索、推理引擎 | MCUNet |

收录标准与阅读方法见 [Research 总览](docs/research/index.md)。新增一篇论文的流程：

1. 复制 `docs/research/_template.md`（`srcExclude`，只在本地写作，不会被构建或搜到）；
2. 按六段结构填写：一句话定位 → 核心问题与瓶颈 → 关键机制与直觉推导 → 实验结论与边界 → 与本站知识网络的连接；
3. 在对应方向总览与 `/research/` 索引表登记，`related` 至少指向一个课程页与一个项目页；
4. 跑 `npm run check:metadata && npm run gen:backlinks && npm run check:backlinks && npm run build && npm run check:links`。

论文书目字段（`authors` / `venue` / `year`）与下划线文件排除规则见 [ADR-16](docs/DESIGN/T3-ARCHITECTURE-DECISIONS.md)。

## 英语四六级复习资料

`learn` 模块下的第四个栏目，路由 `/learn/english/`，按词汇（含 35 篇精读）、翻译、作文三条线组织，另配一本 7 页做题手册；适合考前按顺序复习。

| 板块 | 内容 | 入口 |
| --- | --- | --- |
| 作文 | 万能模板与「五选三」素材、四级 5 篇、六级 5 篇；每篇含题目、范文、译文与结构拆解 | `/learn/english/writing/` |
| 单词 | 12 个主题共 240 组表达、35 篇精读 420 词、高频 50 组、同义替换 100 组、语法填空 30 题、阅读替换 60 组 | `/learn/english/vocabulary/` |
| 翻译 | 18 类必考语言点 136 例、四级 5 篇、六级 5 篇；含原文、逐句拆解、参考译文与回译练习 | `/learn/english/translation/` |
| 做题手册 | 7 页做题笔记：考试流程与答题卡、写作、听力、仔细阅读、长篇匹配与选词填空、翻译、考前速查 | `/learn/english/exam-handbook` |

页面均带完整的 taxonomy frontmatter（`domain: learn`、`created/updated` 等），并通过 `related` 与正文链接接入站内知识网络。

## 本机开发

```bash
npm install
npm run dev      # 先在 content/pta 同步题解，再启动 dev server（:5173）
npm run build    # 同步 + 构建
npm run preview  # 预览构建结果（:4173）
```

`sync-content.ps1` 依赖本机的 `D:\日常学习\计算导论与程序设计` 和仓库内的 `content/pta`，**只在 Windows 本机可用**。CI 与部署只跑 `npm run build:docs`（只构建，不同步）。

### 题解内容源头在 `content/pta/`

`docs/c/pta/**` 是**派生目录**：每次 `npm run dev` / `npm run build` 都会先整目录删掉再从 `content/pta/` 重新生成。所以：

- 改题解、加「进阶解法」「考点提示」这类手工增补，**改 `content/pta/` 里对应的 `.md`**，不要改 `docs/c/pta/`——后者下次同步就没了。
- 抓取流水线（`output/pta/`，不在任何 git 仓库里）产出新题后，把对应题集目录从 `output/pta/<题集>` 提升到 `content/pta/<题集>`，再跑 `npm run sync`。
- `content/pta/` 的文件**末尾不要留空行**：同步脚本按行补 `\n`，源文件尾部多一个空行会在派生页末尾多出一行。
- 图片源头是 `content/pta/raw/images/`，同步到 `docs/public/c/pta-images/`（扩展名会被规范化成小写 `.jpg`）。

## 质量检查

```bash
npm run check:metadata    # frontmatter 14 项校验
npm run gen:backlinks     # 生成 docs/.vitepress/data/backlinks.json
npm run check:backlinks   # 校验反向链接索引与 note 一致
npm run check:links       # 构建产物里的内链与锚点扫描
npm run check:layout      # 版式重叠回归（页脚/回到顶部/目录列/移动端表格，需先起 preview）
npm run test:backlinks    # 反链生成器的单元测试
npm run intake:verify     # 一条命令跑完构建与全部验收项
```

`intake:verify` 的验收项里包含「站点数据生成 / 站点数据一致」（统计数字从正文派生，不手写）、「代码围栏语言标记」（由 `scripts/kb-codelang.mjs` 判定，两个部署工作流自动继承，见 §五）、「仓库卫生」（单文件 > 10 MB 警告、> 90 MB 直接失败）。

### 版式重叠回归（`check:layout`）

定宽算术类的版式问题只在某些断点出现，人工点一遍覆盖不全，所以固化成脚本（`scripts/check-layout.mjs`，2026-12-18 新增）。它量的是**矩形相交**：页脚文字 × 目录文字、回到顶部按钮 × 目录文字、页脚右缘与目录列的间距、页面横向溢出、≤640px 表格单元格宽度。

```bash
npm run preview                 # 另开一个终端：脚本读的是 dist（:4173）
npm run check:layout            # 7 档宽度 × 4 个代表性页面，全过 exit 0
node scripts/check-layout.mjs --break   # 注入修复前样式，确认脚本真能抓到问题
```

它依赖本机有 `playwright`（**不在** devDependencies 里，CI 不跑），页面地址用 `--base` 换，宽度用 `--widths 390,1024,1280,1440` 传。

## 更新做题状态

```powershell
pwsh -File scripts/publish-pta.ps1            # 刷新 → 同步 → 检查 → 构建 → 提交 → 推送
pwsh -File scripts/publish-pta.ps1 -NoBuild   # 跳过构建，检查链路更快
```

脚本读取本机 `D:\日常学习\计算导论与程序设计` 的 PTA 状态，依次执行 `refresh_pta_status.ps1`、`npm run sync`、反链生成、metadata/反链/内链检查与构建，最后只提交 PTA 派生内容并推送 main；Cloudflare Pages 会自动发布到 https://rysta.pages.dev/c/pta/ 。桌面上的 `刷新PTA状态.bat` 只更新本地答案与 HTML，不会动网站。

## STM32 教程（导入内容）

`docs/stm32/` 是从开源项目 [zhuguang-ZFG/STM32](https://github.com/zhuguang-ZFG/STM32)
导入的《通往单片机之路》，**CC BY 4.0** 许可转载，署名见站点 `/stm32/` 首页的「来源与许可」。

**这部分是派生内容，不要手改** —— 上游更新时重跑脚本即可：

```bash
# 1) 拉一份上游（只取 docs 和 cheatsheets，不带 900 MB 的其余部分）
git clone --filter=blob:none --sparse --depth 1 https://github.com/zhuguang-ZFG/STM32.git ../output/stm32-upstream
cd ../output/stm32-upstream && git sparse-checkout set docs cheatsheets

# 2) 回到本站重跑导入（幂等）
node tools/import-stm32.mjs         ../output/stm32-upstream/docs
node tools/import-stm32-assets.mjs  ../output/stm32-upstream/docs
```

导入脚本负责：把相对 `.md` 链接改写成 `/stm32/…` 站内路由、把越界链接指回上游仓库、给每页注入 `pageClass: stm32`、修掉会被 markdown-it-attrs 吃掉的花括号标题，并按正文引用清单拷贝图片。

配套文件：`docs/.vitepress/plugins/stm32-markdown.mts`（图注 / 表格横滚 / 图片尺寸 / 手绘动画）、`docs/.vitepress/theme/components/{QuizBank,StickScene}.vue`、`docs/.vitepress/data/{quizzes,scenes.json,stm32-manifest.json}`。这些同样来自上游（CC BY 4.0），只加了作用域隔离。

## 已转换的专题页

三个速查页原本是独立 HTML，已转成 Markdown 并入站点路由（`/c/topics/`）：

| 原文件 | 现在的地址 |
| --- | --- |
| `C-format-spec.html` | `/c/topics/format-spec` |
| `C-math-func.html` | `/c/topics/math-func` |
| `C-string-func.html` | `/c/topics/string-func` |

原 HTML 只保留表格与列表内容，交互演示（试算器、字符串演示器、自测题）没有迁过来。
`sync-content.ps1` 里用 `$skipHtml` 把这三个文件排除，不会再拷到 `docs/public/c/`。

## 部署

- 推送到 `main` → GitHub Actions 构建 → Cloudflare Pages 项目 `rysta` → 正式站 <https://rysta.pages.dev>。
- 推送到 `feature/**` → Cloudflare Pages 预览部署（`feature-<branch>.rysta-preview.pages.dev`），用于验收，不自动合并。
- 站点部署在根路径，`config.mts` 的 `base` 保持默认；不要改成子路径发布，站内大量 `/c/…` 绝对链接依赖根路径。
- 历史：2026-12 之前由 GitHub Pages 发布在 `be-lu-ga.github.io`，迁移到 Cloudflare Pages 后旧入口已停用。

## 许可

- STM32 教程来自 [zhuguang-ZFG/STM32](https://github.com/zhuguang-ZFG/STM32)，CC BY 4.0，署名见 `/stm32/`。
- 其余笔记、题解、项目档案与知识页为个人整理；转载引用请注明出处。
