---
type: doc
domain: meta
description: Rysta T3 架构决策的唯一权威记录：ADR-01～14：原始决策、补充决策、导入状态分离与检查器独立性原则。
---

# T3 架构决策记录（ADR）

> 状态：**已确认，T3.1 生效**
> 权威性：本文件是 T3 知识组织体系的**唯一权威决策记录**。它不重新设计架构，只把 2026-12-08 至 2026-12-09 期间已确认的决策合并落盘。
> 来源：① 九项原始架构决策（随 T3 实施任务书下达）；② 三项补充决策（2026-12-09「前置决策确认与实施授权」）；③ 已交付的 `T3-KNOWLEDGE-ARCHITECTURE.md` 中的枚举与字段表（经 T3.1 授权一并采纳）。
> 冲突处理：若后续任务书与本文件冲突，**先报告，不自行修改**；只有用户明确变更时才更新本文件。

---

## 1. 决策清单

### ADR-01 四个知识领域 + `meta`

- **决策**：`domain` 封闭枚举为 `learn / research / build / journal / meta`。
- **含义**：Learn 系统学习；Research 论文、调研与概念考证；Build 项目、实验与工程实践；Journal 复盘与想法；`meta` 只用于导航、索引、设计/审计文档，**不计入四域统计**。
- **约束**：一页只能有一个主 `domain`；跨领域内容写 `related`，不建多值 `domain`。
- **执行**：`taxonomy.mjs` 的 `DOMAINS`；检查器第 3 项。

### ADR-02 `type` 封闭枚举（14 个）

- **决策**：`note / quiz / cheatsheet / guide / index / paper-note / research-note / lab-log / project / journal / doc`；ADR-15（B2-0）扩 `concept / topic / moc`。
- **含义与边界**：见第 2 节表格；`type` 与 `domain` 正交，不合并。
- **约束**：新增类型必须同时更新本文件、`taxonomy.mjs` 与检查器，禁止枚举漂移。

### ADR-03 Frontmatter 字段集

- **决策**：知识元数据字段为 `type`（必需）、`domain`（必需）、`description`（推荐）、`tags`、`created`、`updated`、`status`、`visibility`（仅私有仓库）、`aliases`、`related`、`references`、`source`（可选）。
- **保留键**：`title`、`pageClass`、`layout`、`hero`、`outline`、`platforms` 属于 VitePress/现有主题，不是知识元数据，不改语义。
- **约束**：T3.1 只要求 14 个手写页填 `type/domain/description`；其余字段按需，不要求存量补齐。

### ADR-04 `status` 枚举与适用范围

- **决策**：`seedling / growing / evergreen`，表示成熟度。
- **适用**：Research / Build / Journal 内容推荐填写；Learn 课程页**省略**（默认视为稳定）。
- **约束**：只能取三值之一；出现即校验。

### ADR-05 PTA 走构建期路径推断

- **决策**：PTA 题解不手改、不追加上游生成器；由解析层按路径推断：题集目录下 `index.md` → `type: index`，其余 343 篇 → `type: quiz`，`domain: learn`。
- **理由**：`docs/c/pta/**` 是 `D:\日常学习` 生成链的产物，下次同步会被整目录覆盖。
- **约束**：T3.1 不改生成链、不改生成物。

### ADR-06 STM32 元数据进 manifest

- **决策**：STM32 47 章 + 6 附录的 `type/domain` 写入 `docs/.vitepress/data/stm32-manifest.json`；解析层读取 manifest，不要求 53 个 md 重复填写。
- **约束**：保留原有字段与顺序，不改 id/file/status；`config.mts` 的类型断言同步扩展；上游导入脚本不写 manifest，不会被覆盖。

### ADR-07 构建期解析，零运行时依赖

- **决策**：元数据在构建期解析与校验，浏览器侧不加载解析器；不新增 npm 依赖（含 yaml、tsx、ts-node）；Node 20 CI 可直接运行脚本。
- **理由**：保持零依赖构建链，避免为元数据引入运行时成本。

### ADR-08 公开仓库不出现私人内容

- **决策**：公开仓库的页面**不得**出现 `visibility: private`；私有内容、私有引用与发布流程在 T3.4 落地（独立私有仓库 + CI 守卫）。
- **T3.1 执行**：检查器把公开仓库中的 `visibility` 视为错误（第 12 项「未知或不支持的元数据」）。

### ADR-09 概念页与主题页命名（T3.2 生效）

- **决策**：概念页用**英文 slug**（`docs/concepts/<slug>.md`）+ 中文标题；主题页（MOC）同样英文 slug + 中文标题。
- **理由**：链接稳定、跨语言可读；不影响现有 URL。

### ADR-10 决策记录落盘与权威性（补充决策 1）

- **决策**：不要求补交外部 ADR 文件；以任务书 + 已确认决策为准，合并为 `docs/DESIGN/T3-ARCHITECTURE-DECISIONS.md`（本文件）。
- **约束**：本文件只保存既有决策；不得借整理之机新增或修改枚举。

### ADR-11 Taxonomy 单源 `.mjs` + JSDoc（补充决策 2）

- **决策**：唯一数据源 `docs/.vitepress/data/taxonomy.mjs`，用 JSDoc 声明类型；`config.mts` 与 `scripts/*.mjs` 共用；不建 `.ts`/`.mjs` 双版本；不加 tsx；不升 CI Node。
- **理由**：构建期配置与 CI 检查共用完全一致的枚举定义，同时保持 Node 20 兼容。

### ADR-12 基线不一致先报告（补充决策 3）

- **决策**：若实施中发现与基线不符，先记录并报告，**不得修改基线或放宽校验**来让检查通过。
- **执行**：T3.1 完成后做 URL diff、构建、链接/锚点检查；任何偏差写入报告并停下。

---

## 2. 枚举总表

### 2.1 `domain`

| 值 | 含义 | 适用 | 典型 type |
|---|---|---|---|
| `learn` | 系统学习：课程笔记、题解、速查 | `c/**`、`stm32/章节与附录` | `note` `quiz` `cheatsheet` `index` `guide` |
| `research` | 论文、调研、概念考证 | 未来 `docs/research/**` | `paper-note` `research-note` `index` |
| `build` | 项目、实验、工程实践 | 未来 `docs/build/**` | `lab-log` `project` `guide` `index` |
| `journal` | 复盘、阶段总结、想法 | 未来 `docs/journal/**` | `journal` `index` |
| `meta` | 导航、索引、设计/审计文档 | `docs/DESIGN/**`、站点根文档 | `doc` `index` |

校验：只能取上表五值；`meta` 不计入领域统计。

### 2.2 `type`

| 值 | 含义 | 典型 domain | 现有实例 |
|---|---|---|---|
| `note` | 系统性讲解 / 课程章节 | `learn` | `c/notes/ch01–ch07`、STM32 47 章 + 6 附录 |
| `quiz` | 题目与题解 | `learn` | `c/pta/**` 343 篇 |
| `cheatsheet` | 单页速查表 | `learn` | `c/topics/*`、`stm32/cheatsheets/*`、`c/notes/appendix-a` |
| `guide` | 操作指南 / 工具链 | `learn` 或 `build` | `stm32/guides/clion-cubemx` |
| `index` | 导航 / MOC / 题集总览 | 跟随其服务领域 | `c/index`、`c/pta/*/index`、`stm32/index` |
| `paper-note` | 论文阅读记录 | `research` | 暂无（未来） |
| `research-note` | 调研 / 选型 / 概念考证 | `research` | 暂无 |
| `lab-log` | 实验记录（含失败与现象） | `build` | 暂无 |
| `project` | 项目文档 / 里程碑 | `build` | 暂无 |
| `journal` | 复盘 / 阶段总结 / 想法 | `journal` | 暂无 |
| `doc` | 设计、审计、决策文档 | `meta` | `DESIGN.md`、`REDESIGN_AUDIT.md`、`DESIGN/**` |
| `concept` | 概念页（定义 / 机制 / 边界） | 跟随其概念 | 暂无（ADR-15 起，B2-1 建首批） |
| `topic` | 主题页（跨课程知识组织） | 跟随其主题 | 暂无（ADR-15 起，B2-1 建首批） |
| `moc` | Map of Content（主题导航） | 跟随其服务领域 | 暂无（ADR-15 起，B2-1 建首批） |

校验：只能取上表十四值；新增须同步本表与 `taxonomy.mjs`。`concept/topic/moc` 还受 ADR-15 的目录与路由约束。

### 2.3 `status`

| 值 | 含义 | 适用 |
|---|---|---|
| `seedling` | 刚建立，结论待验证 | Research / Build / Journal |
| `growing` | 正在补充与修订 | 同上 |
| `evergreen` | 相对稳定，可长期引用 | 同上 |

校验：三值之一；Learn 课程页省略。**T3.1 不强制任何存量页填 `status`。**

### 2.4 `visibility`（T3.4 生效，T3.1 仅拦截）

| 值 | 含义 | 适用 |
|---|---|---|
| `private` | 私有内容标记 | **只在私有仓库**；公开仓库出现即报错 |

---

## 3. 校验规则（对应 `scripts/check-metadata.mjs` 的 14 项）

1. **V1 frontmatter 格式**：分隔符成对、键值语法合法、无重复键、无 tab 缩进、引号闭合。
2. **V2 `type` 枚举**。
3. **V3 `domain` 枚举**。
4. **V4 `status` 枚举**（出现即校验）。
5. **V5 必填完整性**：范围内的内容页必须有 `type` 与 `domain`。
6. **V6 `description` 合法性**：字符串、单行、去空白后 8–120 字，不含 `<`/`>`。
7. **V7 PTA 推断正确性**：3 个题集目录、343 `quiz` + 3 `index`，路径与目录规则一致。
8. **V8 manifest 覆盖完整性**：53 条目齐全、文件存在、无重复 `file`。
9. **V9 manifest 与解析结果一致**：解析出的 `type/domain` 与 manifest 相同，路由一致。
10. **V10 统一记录结构**：`route/file/source/type/domain` 必填，字段类型合法。
11. **V11 重复记录**：同一路由/文件只能有一条记录。
12. **V12 未知或不支持的元数据**：未知键、`visibility`（公开仓库）、未知枚举值、非范围内页面缺元数据的显式例外清单。
13. **V13 manifest 导入状态**（ADR-13）：53 条 `status` 必须存在且在允许集合 `planned` 内。
14. **V14 路由归一化与 related 可解析**（ADR-15）：目录 `index.md` 路由必须带尾斜杠、普通页不带；禁止 `/index` 别名；`concept/topic/moc` 必须在约定目录；所有 `related` 必须是站内绝对路由且能解析到已存在页面（允许尾斜杠差异与锚点）。

---

## 4. 字段与 VitePress 保留键

- 知识字段：`type` `domain` `description` `tags` `created` `updated` `status` `visibility` `aliases` `related` `references` `source`。
- 保留键（不属于知识元数据、检查器不校验、不改语义）：`title` `pageClass` `layout` `hero` `outline` `platforms`。
- 禁止键（T3.1 视为未知）：`category` `order` `weight` `slug` `summary` 等与目录/侧栏重复的字段。

---

## 5. 存量映射（T3.1 范围）

| 内容 | 数量 | 来源 | type | domain |
|---|---:|---|---|---|
| C 笔记 ch01–ch07 | 7 | frontmatter | `note` | `learn` |
| C 附录 A 易错点总表 | 1 | frontmatter | `cheatsheet` | `learn` |
| C 配套速查页（导航） | 1 | frontmatter | `index` | `learn` |
| C 专题速查 | 3 | frontmatter | `cheatsheet` | `learn` |
| C 课程总览 | 1 | frontmatter | `index` | `learn` |
| STM32 总览 | 1 | frontmatter | `index` | `learn` |
| STM32 章节 | 47 | manifest | `note` | `learn` |
| STM32 附录 | 6 | manifest | `note` | `learn` |
| PTA 题集总览 | 3 | 路径推断 | `index` | `learn` |
| PTA 题解 | 343 | 路径推断 | `quiz` | `learn` |

**范围外（T3.1 不补，检查器显式豁免并计数；共 11 项）**：`docs/stm32/cheatsheets/{README,HAL速查表,寄存器速查表,外设总线与引脚速查表,错误码与排查速查表}.md`、`docs/stm32/guides/clion-cubemx.md`、`docs/index.md`、`docs/DESIGN.md`、`docs/REDESIGN_AUDIT.md`、`docs/DESIGN/{T3-KNOWLEDGE-ARCHITECTURE,T3-IMPLEMENTATION-BASELINE}.md`（历史设计/基线报告）、`docs/.vitepress/archive/**`（不构建）。

---

## 6. TBD 与例外

- **TBD：无**。上表枚举与字段均可从现有权威文档确定；若实施中出现无法确定项，按 ADR-12 暂停并报告。
- 例外清单是**显式**的：检查器必须断言例外仍存在且数量不变，防止新页面被静默跳过。

---

## 7. 变更流程

1. 提出变更（新枚举值、新字段、例外调整）→ 2. 更新本文件并说明理由与影响 → 3. 同步 `taxonomy.mjs` 与检查器 → 4. 跑 `npm run check:metadata` 与构建 → 5. 用户确认后生效。禁止只改代码不改本文件。

---

## 8. ADR-13：STM32 Manifest Status 与知识成熟度状态分离

- **决策**：STM32 `stm32-manifest.json` 的 `status` 是来源专有字段，表示导入/规划状态（当前 53 条均为 `planned`）；统一知识元数据的 `status` 表示成熟度，取值以 `taxonomy.mjs` 为准（`seedling / growing / evergreen`）。两者语义不同，**不迁移、不重命名、不做映射**。
- **统一 Record**：STM32 来源记录暂不包含知识成熟度 `status`；不得因为来源存在 `status` 就把 `planned` 复制进 Record。未来若需追踪导入状态，另设 `importStatus`，不复用成熟度字段。
- **检查器**：新增第 13 项，独立读取 manifest 原始 JSON，校验 53 条均存在且取值在已确认导入状态集合内；缺失/未知值报错，不静默忽略。第 4 项（成熟度）与第 13 项（导入状态）在报告中分行列出。
- **理由**：避免用同一字段承载两种生命周期语义，防止后续索引/排序把「尚未导入」误当「内容未成熟」。

---

## 9. ADR-14：检查器独立性增强原则

- **决策**：T3.1 的 Check 7/8/9 存在部分解析器自证，但外部构建、链接、URL 检查已提供独立验证；本阶段不重构检查器。
- **后续要求**：PTA 数量尽可能由独立文件系统扫描核对；STM32 53 条由独立读取 manifest 的逻辑核对；解析结果与来源比较尽可能走独立计算路径；不允许同一解析结果同时作为待检查对象和唯一判定依据。
- **适用**：纳入后续质量演进，不扩大 T3.1 范围。

## 10. ADR-15：知识架构页类型、目录与路由归一化（B2-0）

> 编号说明：B2-0 任务书把本决策称为「ADR-13」，但 ADR-13（manifest.status 分离）与 ADR-14（检查器独立性）已在 T3.1 占用该编号。为避免重复编号，本决策登记为 **ADR-15**，并同步修正 T3.2-B 文档中的引用。ADR-10 的「不得借整理新增枚举」由用户 B2-0 的明确授权豁免；本决策只加新类型，不改既有类型语义。

- **D1 类型枚举**：`CONTENT_TYPES` 扩 `concept`（概念页）、`topic`（主题页）、`moc`（Map of Content）；`TYPE_LABELS`、检查器 V2/V12 与自测同步。既有 11 类语义不变。
- **D2 目录（唯一，不再允许散落）**：
  - Concept → `docs/concepts/<slug>.md`
  - Topic → `docs/knowledge/topics/<slug>.md`
  - MOC → `docs/knowledge/maps/<slug>.md`
  - 模板：`docs/.vitepress/templates/{concept,topic,moc}.md`（不参与路由）。空目录用 `.gitkeep` 占位；B2-0 不建正式页。
- **D3 路由归一化**：
  - 目录 `index.md` 的路由**必须带尾斜杠**：`docs/c/index.md` → `/c/`，`docs/stm32/index.md` → `/stm32/`，`docs/rc-embedded/index.md` → `/rc-embedded/`；普通文件页不带尾斜杠。
  - 内部链接（`related`、索引、未来反链）禁止 `/index` 别名；`normalizeRoute()` 负责把 `/x/index` 归一为 `/x/`，`routeKey()` 允许 `/stm32` 与 `/stm32/` 视为同一目标。
  - 公开 URL 不变：`/c/`、`/stm32/` 一直是公开地址，`/c/index` 从未作为链接发布；本次只改解析层的内部表示。
- **D4 模板职责**：模板只规定必需元数据、命名（英文 slug + 中文标题）、正文骨架与链接规范；不预写具体知识内容，不替代 B2-1 的选题。
- **D5 索引边界**：B2-0 不建 Concept/Topic 索引页与总导航；MOC 只做导航、不写新知识；索引能力留到 B2-4。
- **D6 迁移约束**：B2-0 只做「类型 + 目录 + 路由 + 模板 + 检查器」；不迁移现有 455 页、不建首批知识页、不改课程正文与 PTA。首批 Concept/Topic/MOC 由 B2-1 按选题计划创建，创建时必须通过 V14 的目录与路由校验。
- **影响范围**：`docs/.vitepress/data/taxonomy.mjs`、`docs/.vitepress/data/metadata.mjs`（`toRoute` / `normalizeRoute`）、`scripts/check-metadata.mjs`（第 14 项）、三份模板、三个占位目录。
- **两条「悬空 `/stm32`」的核查结论**：`docs/rc-embedded/index.md` 与 `lectures/01-intro.md` 的正文与 `related` 已是 `/stm32/`；审计脚本此前把尾斜杠剥掉后比对才报悬空。修复放在工具侧（`routeKey` 容忍尾斜杠差异），不改正确内容。
- **回滚**：删除三个新类型与常量、清空三个占位目录即可；无数据迁移、无公开 URL 变化。
- **未来约束**：以后新增知识类型必须同时提交「枚举 + 目录 + 路由前缀 + 模板 + 检查项 + 自测」，缺一不得合并。

---

## 11. ADR-16：Research 论文板块与论文书目字段

> 背景：Research（论文与技术调研）作为第四个一级板块上线。它既不是课程，也不是 Topic/Concept/MOC 知识节点，而是一层**方法来源**：回答"这个结论凭什么成立、边界在哪"。本决策只做最小扩展，避免把论文页硬塞进既有三层。

- **D1 类型与目录**：论文页 `type` 取既有枚举 `paper-note`（语义等同任务书里的 `paper`，不新增重复枚举）；方向总览与 Research 总览用 `type: index`。目录固定为 `docs/research/{architecture,ai-core,tinyml}/<slug>.md`，总览 `docs/research/index.md`，写作模板 `docs/research/_template.md`。
- **D2 论文书目字段**：`KNOWLEDGE_FIELDS` 增加 `authors`、`venue`、`year`。约束：`authors` 为 1–12 个非空字符串；`venue` 为单行非空字符串（会议/期刊全称，可附年份）；`year` 为四位数字字符串。三者只用于论文页，其他页面不强制。
- **D3 模板与排除**：`_template.md` 固定六段结构（一句话定位 → 核心问题与瓶颈 → 关键机制与直觉推导 → 实验结论与边界 → 与本站知识网络的连接），并给出 frontmatter 样板。它通过 `srcExclude` 排除在构建外，反链生成器同时跳过下划线开头的 Markdown 文件，避免模板被当成真实页面。
- **D4 反链与路由**：`scripts/backlinks.mjs` 的 `PAGE_ROOTS` 增加 `docs/research/`，否则论文页正文里指向 `/research/…` 的链接会被判为 `missing-target` 致命错误。路由沿用 ADR-15 的归一化规则：`/research/` 带尾斜杠，论文页与方向页不带。
- **D5 导航与首页**：顶部 `nav` 顺序为 Learn → Build → Research → 知识网络；侧栏 `'/research/'` 分总览 + 三个方向组。首页 Research 域名卡从 `Planned` 升为 `is-live`，状态灯显示 Live，入口指向 `/research/`；Hero 提示条统计数字同步为"343 道题、47 章教程、35 篇英语精读、7 篇论文精读与 5 个项目档案"。
- **D6 与知识网络的分工**：论文页不复制课程正文，只在末节回链课程页与项目页；`/knowledge/` 拓扑图新增"研 · Research 论文精读"一层，作为方法来源，不替代 MOC 的领域与顺序职责。
- **影响范围**：`docs/.vitepress/data/taxonomy.mjs`（字段与校验）、`scripts/check-metadata.mjs`（自测断言）、`scripts/backlinks.mjs`（PAGE_ROOTS 与下划线排除）、`docs/.vitepress/config.mts`（nav / sidebar / srcExclude）、`docs/index.md`、`docs/knowledge/index.md`、`docs/research/**`、`README.md`。
- **回滚**：删除 `docs/research/`、还原 `taxonomy.mjs` / `check-metadata.mjs` / `backlinks.mjs` / `config.mts` / 两个入口页即可；无数据迁移，无公开 URL 变化。
- **未来约束**：新增论文必须同时更新方向总览与 `/research/` 索引表，并在 `related` 中至少回链一个课程页与一个项目页；只写摘要、不给机制与边界的页面不得合并。
