# Rysta 2.0 · T3 知识组织体系审计与设计

> 状态：**设计提案（尚未实施）**　｜　范围：只读审计 + 方案设计　｜　日期：2026-12-09
> 分支：`feature/rysta-2.0`　｜　本阶段不修改任何既有 Markdown、代码、URL 与部署配置。
> 目标：回答「现在怎么组织、有什么限制、如何演进成跨领域知识体系、如何保持关联可维护、如何隔离公私内容」，并给出可分批落地的路线。

---

## 0. 摘要：五个问题的直接回答

| 问题 | 结论 |
| --- | --- |
| 1. 现有内容如何组织？ | **两门课、两套并行机制**：C 语言用「课程总览页 + 目录扫描生成的折叠侧栏 + 343 道 PTA 题解（346 个 md）」；STM32 用「manifest 驱动的 9 卷侧栏 + 47 章正文 + 附录 + 速查表」。两者之间**没有任何正文互链**（跨域链接实测 0 条）。 |
| 2. 当前方式有哪些限制？ | ① 知识只在课程内部成链，课程之间是孤岛；② 除 STM32 的 `pageClass/title/platforms` 外**几乎没有元数据**（C 侧 0 个文件有 frontmatter）；③ 题解页靠生成的折叠侧栏导航，正文彼此不引用；④ 速查表、专题、指南游离在课程主干之外，只有侧栏入口；⑤ 没有「概念」这一层，同一概念在不同课里各讲各的。 |
| 3. 如何从课程目录演进为跨领域体系？ | 不动现有 URL 与目录，**在课程之上加一层薄的「领域 + 类型 + 关系」元数据**；索引页（MOC）与概念页作为**新增页面**挂在这一层，而不是把课程内容搬走。 |
| 4. 如何建立稳定、可维护的关联？ | 以**正文链接为主干**（已有 1,865 条），`related` 只登记「正文里写不进去的少量关系」；反向链接与索引**构建期生成**，不手写、不双写；概念页设「≥3 处引用」门槛。 |
| 5. 如何隔离公私内容？ | 私人内容放**独立仓库**（或 `docs/` 之外的私有目录），永不进入 `docs/`；公开侧只收经过人工审核的副本；CI 增加「私有标记 / 私有路径 / 敏感文件名」守卫。 |

**本阶段最重要的三条建议**

1. 先做「元数据 + 索引」，后做「反向链接 UI」：前者纯 Markdown 可落地，后者需要组件或运行时，成本高、收益靠后。
2. PTA 题解是**生成内容**（由 `output/pta` 的上游脚本产出），元数据必须加在生成器里，不能手改生成结果——否则下次同步会被覆盖。这是本阶段发现的**最重要架构约束**（见 §9.3）。
3. 私人内容不要与公开站共用一个构建：隔离靠**仓库边界 + CI 守卫**，不靠目录隐藏或 CSS。

**明确不做**：图数据库、向量检索、AI 自动关联、运行时双向链接插件、标签体系大爆炸、URL 迁移、内容搬迁。

---

## 1. 现状审计

### 1.1 仓库与构建事实

| 项 | 值 |
| --- | --- |
| 框架 | VitePress 1.6.4 + Vue 3.5 + TypeScript |
| 构建命令 | `npx vitepress build docs`（`package.json` 中 `build:docs` 同义） |
| 部署 | GitHub Actions → GitHub Pages（`deploy.yml`，Node 20 + `npm ci && npm run build:docs`） |
| 主题 | 默认主题 + `style.css` / `stm32.css` / `foundation.css` / `tokens.css` 四层 CSS，无自定义组件改动 |
| 搜索 | `local` + `miniSearch` + 自定义 `tokenize`（CJK 二元切分） |
| 侧栏 | 全部在 `config.mts` 里**函数生成**：C 用目录扫描 + 题型分组，STM32 用 manifest 驱动 |
| 元数据 | VitePress 原生字段（`title` / `pageClass` / `platforms` / `layout`）+ 少量 `description` |
| 路由 | 422 个 Markdown → 422 个内容页（+ 404），URL 与目录一一对应 |

### 1.2 内容规模与分布

| 区域 | 文件数 | 行数 | 说明 |
| --- | ---: | ---: | --- |
| `docs/c/notes/` | 9 | 7,740 | 第 1–7 章笔记 + 附录 A 易错点总表 + `extras.md` 速查索引 |
| `docs/c/topics/` | 3 | 202 | 格式说明符 / 数学函数 / 字符串函数 三张速查表 |
| `docs/c/pta/` | 346 | 44,588 | 343 道题解 + 3 个题集 `index.md`；覆盖 3 个题集（15 + 103 + 225） |
| `docs/stm32/` | 60 | 18,027 | 9 卷 47 章 + 6 附录 + 1 总览 + 4 张速查表 + README + 1 份操作指南 |
| `docs/` 根与设计文档 | 4 | 约 1,135 | 首页、`DESIGN.md`、`REDESIGN_AUDIT.md`、`.vitepress/archive/.../README.md` |
| **合计** | **422** | **71,692** | |

> 统计口径：`docs/**/*.md`，含索引页与设计文档，不含 `docs/public/` 下的静态 HTML。

### 1.3 当前知识结构图

```text
docs/
├── index.md                       # 首页（Learn 域入口，四域卡片 + 课程 + 精选）
├── c/                             # ── 课程 A：计算导论与程序设计
│   ├── index.md                   #   MOC：三类资料 + 每章小节锚点表
│   ├── notes/                     #   学习主线（7 章 + 附录 A + 速查索引）
│   │   ├── ch01.md … ch07.md      #     章内 H2/H3 带显式锚点 {#...}
│   │   ├── appendix-a.md          #     跨章：易错点总表（按章分节）
│   │   └── extras.md              #     索引页：3 张速查表 + 覆盖缺口
│   ├── topics/                    #   横向速查（format-spec / math-func / string-func）
│   └── pta/                       #   练习层（3 题集 × 题型，全部为生成内容）
│       ├── 2026新增作业集/          #     15 题
│       ├── 计算导论与程序设计2026习题集/  #   103 题
│       └── 数据结构实验指导C语言版/      #   225 题
├── stm32/                         # ── 课程 B：嵌入式的书
│   ├── index.md                   #   总览：9 卷表格 + 使用建议
│   ├── onramp/ v0…v7/             #   47 章正文（每章「本章罗盘 → 旅程导航 → 离开检查」）
│   ├── appendix/                  #   6 个附录（术语表、题与自测、问答等）
│   ├── cheatsheets/               #   4 张速查表 + README（侧栏独立分组）
│   └── guides/                    #   CLion + CubeMX 操作指南（本站附加）
├── DESIGN.md / REDESIGN_AUDIT.md  # 项目文档（meta，不是知识内容）
└── .vitepress/                    # 配置、主题、组件、Markdown 插件
```

### 1.4 组织机制：三套并行的导航，没有一层统一的「知识层」

1. **课程内导航**：C 的侧栏由 `buildNotesSidebar` / `buildPtaSidebar` 扫目录生成（`collapsed` 分组 + 题型子分组 + 题号前缀）；STM32 由 `genStm32Sidebar` 读 `data/stm32-manifest.json` 清单，按 9 卷 + 附录 + 速查 + 指南生成。
2. **页面内导航**：C 的 `c/index.md` 用表格列出「每章 × 每节」的深链接；STM32 每章有「本章罗盘 / 旅程导航 / 承接上一章」；右侧 TOC 由 VitePress 自动生成。
3. **搜索**：Local Search 索引全部正文（CJK 二元切分），是唯一跨课程的检索入口。

三层导航都很成熟，但都属于「课程容器」视角：**没有「概念 / 主题 / 关系」这一层**。

### 1.5 Markdown 形态抽样（判断内容属性，不只看目录名）

| 类型 | 抽样 | 形态特征 |
| --- | --- | --- |
| 课程笔记 | `c/notes/ch01.md`（568 行）、`ch06.md`（835 行） | 章首「学习目标 / 重点难点」引用块 → H2/H3 带显式锚点 → 章末「易错点速览」；公式用行内 `$...$`；无 frontmatter |
| 题解 | `c/pta/数据结构…/编程题/实验3-3 简单计算器.md`（129 行） | 头部元信息引用块（题集 / 类型 / 分值 / 状态 + 外链）→ 表格（时限 / 内存 / 测试点）→ `## 题目` → 输入输出 → `KP-APPEND` 折叠块（知识点 / 解题思路 / 参考代码）；由上游脚本生成 |
| 题型/题集总览 | `c/pta/…/index.md`（118 行） | 题集 ID + 主页链接 + 按题型分组的表格（题号 / 标题 / 分值 / 通过率 / 我的状态） |
| 横向速查 | `c/topics/format-spec.md`（94 行） | 单页一张大表（数据类型 × 格式符），无目录、无章节 |
| 教程章节 | `stm32/v1-drivers/09-gpio.md` | `--- pageClass: stm32` →「本章罗盘」四个交付 →「一句话直觉」→ 表格/图/动画/测验 →「离开检查」折叠答案；60 个文件里「本章罗盘」53 处、「旅程导航」47 处、「承接」43 处、「测量与证据」42 处、「前置」3 处 |
| 速查表 | `stm32/cheatsheets/寄存器速查表.md`（283 行） | 单页大表，按外设分节，页首有使用前提说明 |
| 操作指南 | `stm32/guides/clion-cubemx.md`（231 行） | `title + pageClass`，「本页是本站附加」声明，面向工具链而非概念 |

### 1.6 元数据现状

| 字段 | 覆盖 | 用途 |
| --- | --- | --- |
| `pageClass: stm32` | 60 / 60 个 STM32 页面 | 激活 `stm32.css` 的书页样式 |
| `platforms` | 53（47 章 + 6 附录） | 章节支持平台（F103/F411 等），由上游 manifest 写入 |
| `title` | 55（STM32 章节 / 附录 / 指南 / 总览） | 覆盖 H1 推断的标题（用于侧栏与 `<title>`） |
| `layout / hero / features` | 1（首页） | 首页布局 |
| `description` | 1 | 首页 |
| **C 侧 frontmatter** | **0** | — |
| `tags / status / visibility / related / created / updated` | **0** | 尚不存在 |

结论：现有元数据是**渲染导向**的，不是**知识组织导向**的。

### 1.7 链接与关联现状

| 指标 | 数值 | 说明 |
| --- | ---: | --- |
| Markdown 站内链接 | 1,865 | 绝大多数是「总览 → 章节」「章内小节」 |
| 外部链接 | 368 | PTA 原题、GitHub、参考资源 |
| 页内锚点 | 30 | 目录表与跳转 |
| 静态资源引用 | 360 | 图片 / 动画 / 场景 |
| **跨课程链接（C ↔ STM32）** | **0** | 实测：`c/**` 无 `/stm32/` 链接，`stm32/**` 无 `/c/` 链接 |
| 无正文入链的页面 | 346 | 343 个题解（靠生成侧栏可达）+ 3 个真孤立页：`/REDESIGN_AUDIT`、`/stm32/cheatsheets/README`、`/stm32/guides/clion-cubemx` |

> 「孤立」需要区分两种可达性：**正文不可达但侧栏可达**（题解、指南），与**正文和侧栏都难以发现**（3 个页面）。前者不是故障，但说明题解层没有「回流」到概念层。

弱连接证据：C 的 7 章笔记里「参见 / 见第 / 回顾 / 上一章 / 下一章」出现 **0 次**（仅 1 处「前文」）；章与章之间靠线性顺序与侧栏，而不是显式引用。STM32 则相反：本章罗盘 53 处、旅程导航 47 处、承接 43 处、离开检查 43 处、测量与证据 42 处——**已有成熟的章内连接协议，但没有跨出这本书**。

### 1.8 重复与边界模糊

| 现象 | 实例 | 判断 |
| --- | --- | --- |
| 索引页与侧栏重复列举 | `c/index.md` 的章 × 节表 vs 生成的侧栏 | **可接受**：一个是阅读入口，一个是导航；不合并 |
| 索引页与速查页重复 | `c/notes/extras.md`（3 张速查表 + 缺口） vs `c/topics/*` | **轻度重复**：extras 是索引，topics 是内容，可保留但需明确职责 |
| 速查入口重复 | `stm32/cheatsheets/README.md` vs 侧栏「速查表」分组 | **冗余**：README 无正文入链，是孤儿页，建议后续并入侧栏或总览 |
| 已下线的重复内容 | T0.5 移出的 4 个独立 HTML（知识点总目录等） | 已解决（存档，不再发布） |
| 章节深链接双写 | `c/index.md` 里的 `#小节锚点` 依赖章节内显式 `{#...}` | **脆弱点**：改标题必须同步改索引，目前靠人工 |

### 1.9 当前组织方式的优点

1. **内容密度高、结构稳**：课程 → 章 → 节三级清晰，`c/index.md` 与 `stm32/index.md` 都是高质量的 MOC 雏形。
2. **导航零维护**：C 的侧栏扫目录、STM32 的侧栏读 manifest，新增文件自动出现。
3. **STM32 的章内协议**（罗盘 / 旅程 / 承接 / 离开检查）本身就是「知识关联」的范例，可直接复用为跨域关联的模板。
4. **题解与笔记有明确分工**：笔记讲原理，题解给可运行答案，附录 A 做横向纠错。
5. **构建与部署简单**：纯静态、无后端、无运行时依赖，任何改动都可回滚。

### 1.10 当前组织方式的主要问题（按影响排序）

1. **双岛结构**：C 与 STM32 零互链，学习者无法从「C 指针」自然走到「volatile / 内存模型」，反之亦然。
2. **题解层不回流**：343 道题解没有指向其依赖的概念（如「链表」→ 指针章节），搜索之外没有发现路径。
3. **没有概念层**：同一概念（指针、缓冲、中断）散落在多门课里，没有稳定的「概念主页」可引用。
4. **元数据缺失**：无法按类型/领域/状态筛选，无法生成索引，也无法判断「这篇是否该公开」。
5. **横向页面游离**：3 个专题 + 4 张速查表 + 1 份指南只有侧栏入口，正文与总览都没有把它们接入知识流。
6. **关联全靠人工与记忆**：章节锚点是手写的，改名就会断；没有构建期检查（T0.5 已修 29 条历史锚点，说明这类问题会积累）。

### 1.11 已有能力 / 缺失能力清单

| 已具备 | 缺失 |
| --- | --- |
| 目录扫描 / manifest 生成侧栏 | 领域与类型的元数据 |
| 高质量课程总览页（MOC 雏形） | 跨课程的概念索引 |
| STM32 章内连接协议 | 课程之间的显式关联 |
| 题集 / 题型 / 状态表格 | 题解 → 概念的回流链接 |
| 本地全文搜索（CJK 切分） | 反向链接（谁引用了我） |
| 构建期 Markdown 插件（可扩展） | 关联质量校验（断链 / 坏锚点已修，但无自动守门） |
| 静态部署、无依赖 | 公私隔离与发布审核流程 |

---

## 2. 四大领域分类规范

### 2.1 领域定义与边界

四个领域描述的是**知识活动的意图**，不是文件夹，也不是课程。

| 领域 | 定义 | 边界（属于） | 反例（不属于） |
| --- | --- | --- | --- |
| **Learn** | 系统学习留下的可复用资料：课程笔记、教材梳理、题解、速查、复习 | 有明确教学顺序、面向「学会」 | 一次性的实验调试记录（→ Build）、读书随想（→ Journal） |
| **Research** | 为理解某个问题而做的调研：论文阅读、技术选型、概念考证 | 有外部来源、有论点与证据 | 课程作业（→ Learn）、项目实现细节（→ Build） |
| **Build** | 把知识变成东西：项目、实验、工程日志、工具链与部署 | 有可运行产物、有取舍与失败记录 | 纯理论推导（→ Learn/Research）、阶段复盘（→ Journal） |
| **Journal** | 对过程的回看：阶段总结、复盘、想法、计划 | 第一人称、时间性、非教学 | 教程正文（→ Learn）、论文笔记（→ Research） |

> Research 与 Build 目前**没有内容**：不建空目录、不做占位页；首页的 Planned 状态保持不变。

### 2.2 判定顺序（五个问题）

对任何一篇新内容，按顺序问：

1. 它主要在**教别人学会**吗？→ Learn
2. 它主要在**考证一个外部的说法/论文/方案**吗？→ Research
3. 它主要在**记录做出来的东西与过程**吗？→ Build
4. 它主要在**回看自己的一段经历**吗？→ Journal
5. 它是**导航/索引/规范**本身吗？→ `domain: meta`（不进领域统计）

四问都模糊时，按「读者会把它当什么用」判定，而不是按作者当时的动作判定。

### 2.3 一份内容同时涉及多个领域时

**原则：一份内容只存一份，一个主领域，其余用关系表达。**

- 主领域 = 读者最主要的用途（教学 → Learn；可复现的工程记录 → Build）。
- 次领域**不新建字段**，用两种方式表达：
  1. `related:` 指向另一领域的页面（显式关系，见 §4）；
  2. `tags:` 里带领域词（如 `build`, `learn`）——仅用于检索，不参与层级。
- 禁止：同一篇复制到两个目录；用两个 frontmatter 文件指向同一正文。

### 2.4 类型与领域是否分开？

**必须分开。** 领域回答「为什么写」，类型回答「写成什么样」。同一个领域可以有多种类型（Learn 下的 note / quiz / cheatsheet）；同一种类型可以出现在多个领域（note 可以是课程笔记，也可以是研究笔记）。

### 2.5 内容类型表（`type` 的封闭枚举）

| type | 含义 | 典型领域 | 现有实例 |
| --- | --- | --- | --- |
| `note` | 系统性讲解 / 课程章节 | Learn | `c/notes/ch0*.md`、`stm32/**` 章节 |
| `quiz` | 题目与题解 | Learn | `c/pta/**`（343 篇） |
| `cheatsheet` | 单页速查表 | Learn | `c/topics/*`、`stm32/cheatsheets/*` |
| `guide` | 操作指南 / 工具链 | Learn（服务于课程）或 Build | `stm32/guides/clion-cubemx.md` |
| `index` | 导航 / MOC / 题集总览 | 跟随其服务的领域 | `c/index.md`、`c/pta/*/index.md`、`stm32/index.md` |
| `paper-note` | 论文阅读记录 | Research | 暂无（未来） |
| `research-note` | 调研 / 选型 / 概念考证 | Research | 暂无 |
| `lab-log` | 实验记录（含失败与现象） | Build | 暂无独立文件（散落在 STM32 章末） |
| `project` | 项目文档 / 里程碑 | Build | 暂无 |
| `journal` | 复盘 / 阶段总结 / 想法 | Journal | 暂无 |
| `doc` | 项目文档（设计、审计） | meta | `DESIGN.md`、`REDESIGN_AUDIT.md` |

新增类型必须同时更新本表与校验脚本，避免枚举漂移。

### 2.6 现有内容的初步映射（只统计、不迁移）

| 现有内容 | 数量 | 主领域 | type |
| --- | ---: | --- | --- |
| C 笔记 7 章 + 附录 A + extras | 9 | Learn | note / index |
| C 专题速查 | 3 | Learn | cheatsheet |
| PTA 题解 | 343 | Learn | quiz |
| 题集总览 | 3 | Learn | index |
| STM32 章节 | 47 | Learn | note |
| STM32 附录 | 6 | Learn | note |
| STM32 速查 | 4 + README | Learn | cheatsheet / index |
| CLion 指南 | 1 | Learn（服务课程） | guide |
| 两个总览页 | 2 | Learn | index |
| 设计 / 审计文档 | 2 | meta | doc |

### 2.7 不建四套目录的理由

- 现有 URL 是资产（外链、书签、搜索收录），按领域重排会全部失效。
- 「四个领域」是**分类视角**，不是物理分区；用 `domain` 字段 + 索引页即可表达。
- 真正需要新目录的只有两类：**概念页**（`docs/concepts/`）与**跨域索引**（`docs/topics/`），且是新增，不动旧文件。

---

## 3. Frontmatter 元数据规范

### 3.1 设计原则

1. **可读优先**：YAML 扁平、键名短、值可枚举；不嵌套、不写 JSON。
2. **按需填写**：字段分「必需 / 推荐 / 可选」三层，存量文件不强制补齐。
3. **兼容 VitePress**：只用 YAML；不覆盖 `title` 的渲染语义；不引入需要插件的字段。
4. **能被校验**：枚举值固定，构建期脚本可查。
5. **一处真相**：同一信息只写一处（日期用 frontmatter，不另写「最后更新」；关系用 `related` 或正文链接，不双写）。

### 3.2 字段总表

| 字段 | 层级 | 类型 | 必填对象 | 说明 |
| --- | --- | --- | --- | --- |
| `title` | 推荐 | string | 需要覆盖 H1 的页面 | VitePress 原生；默认取首个 H1 |
| `description` | 推荐 | string ≤120 字 | 索引页 / 新领域页 | `<meta name="description">` 与搜索摘要 |
| `type` | **必需**（新内容） | enum（§2.5） | 所有内容页 | 体裁 |
| `domain` | **必需**（新内容） | enum：`learn/research/build/journal/meta` | 所有内容页 | 主领域 |
| `tags` | 可选 | string[]，0–5 | 有需要时 | 扁平小写，检索用，不建层级 |
| `created` | 可选 | `YYYY-MM-DD` | Research/Build/Journal | 创建日；Learn 存量可不填 |
| `updated` | 可选 | `YYYY-MM-DD` | Research/Build/Journal | **人工语义更新**，不是构建时间 |
| `status` | 推荐（Research/Build/Journal） | `seedling/growing/evergreen` | 非 Learn 内容 | 成熟度；Learn 课程页不填（默认稳定） |
| `visibility` | 可选（仅私有仓库） | `private` | 私有内容 | 公开仓库不出现此字段（见 §6） |
| `aliases` | 可选 | string[]，0–3 | 改名过的页面 | 旧标题 / 旧路径，供反链与跳转 |
| `related` | 可选 | string[]，0–5 | 需要显式关联时 | 站内路径（`/c/notes/ch06`），每条必须能说出理由 |
| `references` | 可选（Research/Build） | string[]，0–8 | 有外部来源时 | 外部 URL / 论文 / 文档，**不是站内链接** |
| `source` | 可选 | string | 上游内容 | 来源标注（如 `upstream: STM32 tutorial`） |

> 保留字段：`pageClass`、`layout`、`hero`、`outline`、`platforms` 属于 VitePress / 现有主题，**不属于知识元数据**，不作改动。

### 3.3 逐字段评估

| 字段 | 必要？ | 数据类型 | 示例 | 谁需要填 | 冗余 / 冲突 |
| --- | --- | --- | --- | --- | --- |
| `title` | 推荐，非必需 | string | `title: 第六章 指针` | 需要和 H1 不同的页面（侧栏名短于正文标题） | 与 H1 冲突时以 frontmatter 为准；不要两处写不同内容 |
| `description` | 推荐 | string | `description: 从地址模型到指针运算的完整推导` | 索引页、领域入口、所有新领域内容 | 与首段重复时，首段是正文，description 是摘要，允许不同 |
| `type` | **必需** | enum | `type: note` | 所有内容页 | 与 `domain` 正交，不合并 |
| `domain` | **必需** | enum | `domain: learn` | 所有内容页 | 与 `type` 正交；`meta` 不进领域统计 |
| `tags` | 可选 | string[] | `tags: [pointer, memory]` | 需要跨页检索时 | 与 `related` 冲突：tags 是弱关系（同类），related 是强关系（必读） |
| `created` | 可选 | date | `2026-12-09` | Research/Build/Journal 新内容 | 与 `updated` 冲突时以 updated 为准；不要用构建时间伪造 |
| `updated` | 可选 | date | `2026-12-09` | 同上 | VitePress `lastUpdated: false`，避免 git 时间与人工语义混用 |
| `status` | 推荐 | enum | `status: growing` | Research/Build/Journal | Learn 课程页省略，避免全站改一遍 |
| `visibility` | 可选 | enum | `visibility: private` | **只允许出现在私有仓库** | 与公开构建冲突：公开仓库出现即视为泄漏，CI 报错 |
| `aliases` | 可选 | string[] | `aliases: [指针, pointer]` | 改过标题/路径的页面 | 与搜索关键词重叠，但 aliases 参与跳转与反链解析 |
| `related` | 可选 | string[] | `/c/notes/ch06` | 需要「必读」关系的页面 | 与正文链接冲突：正文链接是叙述，related 是「如果只读一篇，读它」 |
| `references` | 可选 | string[] | `https://…` | Research/Build | 与 `related` 冲突：references 是外部证据，related 是站内知识 |
| `source` | 可选 | string | `upstream: stm32-tutorial` | 上游内容 | 与 `pageClass` 部分重叠，但语义不同（来源 vs 样式） |

**结论**：12 个候选字段中，真正需要「必需」的只有 `type` 与 `domain`；`visibility` 只存在于私有侧；其余按需。**不引入** `slug`、`order`、`weight`、`category`（与目录/侧栏重复）、`summary`（与 description 重复）。

### 3.4 三个完整示例

**示例 A：课程笔记（Learn / note）**

```yaml
---
title: 第六章 指针
description: 从地址模型出发，讲清指针、数组、字符串与函数指针的关系。
type: note
domain: learn
tags: [pointer, memory, c]
created: 2026-11-18
updated: 2026-12-02
aliases: [指针]
related:
  - /stm32/v0-language-build/03-volatile-const-ub
references:
  - https://en.cppreference.com/w/c/language/pointer
---
```

正文结构不变：学习目标 → 重点难点 → 分节讲解 → 易错点速览。`related` 只放「读完这章必须继续读的那一篇」，不放同类推荐。

**示例 B：论文阅读记录（Research / paper-note）**

```yaml
---
title: RISC-V 向量扩展的编程模型
description: 读 Vikram 2023 论文，整理向量长度无关编程与 vsetvli 的取舍。
type: paper-note
domain: research
tags: [riscv, vector, isa]
created: 2026-12-09
updated: 2026-12-09
status: seedling
aliases: []
references:
  - https://doi.org/10.1145/xxxxxxx
related:
  - /c/notes/ch06
  - /stm32/v1-drivers/09-gpio
---
```

**示例 C：工程实验记录（Build / lab-log）**

```yaml
---
title: DMA 双缓冲串口收发的时序验证
description: 用逻辑分析仪验证半满/全满中断与缓冲区切换的真实时序。
type: lab-log
domain: build
tags: [dma, uart, oscilloscope]
created: 2026-12-09
updated: 2026-12-09
status: growing
references:
  - RM0090 §10.3
related:
  - /stm32/v1-drivers/14-dma
  - /c/notes/ch07
---
```

> 三个示例都刻意保持「扁平 + 少量键」；没有任何嵌套或数组对象。

### 3.5 与 VitePress 的兼容性

- 全部字段都是普通 YAML，VitePress 会原样透传到 `pageData.frontmatter`，不认识的字段不会报错、不会渲染。
- `title` / `description` 直接生效；`type` / `domain` / `status` 等**只作为数据**，供构建期脚本与未来的索引页使用，不改现有渲染。
- `lastUpdated: false` 保持不变；不用 git 时间替代 `updated`。
- 不新增 `markdown` 插件即可读取这些字段；若未来生成索引页，用 `createContentLoader`（VitePress 内置）即可，不需要新依赖。

### 3.6 生成型内容的特殊处理（关键约束）

| 内容 | 生成方 | 结论 |
| --- | --- | --- |
| `c/pta/**`（343 题解 + 3 总览） | `output/pta` 的上游脚本（`build_md.py` → `append_md.py` → `build_index.py`），再由 `sync-content.ps1` 复制进 `docs/` | **不能手改**：下次同步整目录会被覆盖。元数据要么写进上游生成器，要么由构建期脚本按路径推断（`type: quiz`、`domain: learn`、题集/题型从目录解析）。 |
| `c/notes/**` | 手工维护（来自课件整理） | 可逐步补 frontmatter；但 ch01–ch07 是长文，建议先补 `type/domain` 两个键。 |
| `stm32/**` | 上游教程 + 本站 `stm32-markdown.mjs` 插件增强 | 已有 `pageClass/platforms`；补 `type: note`、`domain: learn` 由 manifest 生成最稳妥（在 `data/stm32-manifest.json` 加字段）。 |

**这一条决定路线图顺序**：T3.1 先做「手写内容 + 构建期推断」，不碰生成链；等上游生成器改造评估通过后再给 PTA 落库元数据。

### 3.7 校验规则（建议的构建期守门）

1. `type` / `domain` / `status` 必须在枚举内；
2. `related` 路径必须存在（相对 `docs/` 解析）；每条不超过 5 条；
3. `references` 必须是 `http(s)://`；
4. `updated >= created`；
5. `tags` ≤ 5 且无重复；
6. 公开构建内**出现 `visibility` 字段即失败**（见 §6）；
7. 不强制存量文件通过（只校验「声明了字段的文件」）。

### 3.8 不采用的做法

- 不引入 `category` / `weight` / `order`（与目录、侧栏重复）。
- 不用 `summary`（与 description 重复）。
- 不用 `related: true` 之类的布尔开关。
- 不做「全站一次性补字段」的批量迁移。

---

## 4. 知识关联体系设计

### 4.1 四层关联模型

| 层 | 载体 | 方向 | 维护成本 | 何时用 |
| --- | --- | --- | --- | --- |
| L1 正文链接 | Markdown `[文字](/path)` | 有向、可叙述 | 低（写正文时顺手） | 默认手段；「详见第 6 章」这类 |
| L2 显式 `related` | frontmatter | 有向、强关系 | 低（≤5 条） | 正文里写不进去的「必读」关系 |
| L3 反向链接 | 构建期生成 | 自动推导 | 零（脚本） | 「谁引用了我」；先落 JSON，后续再上 UI |
| L4 索引（MOC / 概念） | 新增 Markdown 页 | 聚合 | 中（人工策展） | 跨章节 / 跨课程的知识入口 |

> 原则：**L1 是主干，L2 是补充，L3 是派生，L4 是策展。** 不新增第五层（如运行时图谱）。

### 4.2 显式 `related` 的规则

- 数量：0–5；超过 5 条说明该页应该升级成概念页或 MOC。
- 方向：只写「读这篇的人下一步该读什么」，不写「谁引用了我」（后者由 L3 自动生成）。
- 理由：每条关联必须在正文或注释里能说清「为什么」；说不清就删。
- 粒度：优先页级（`/c/notes/ch06`），不链到锚点（锚点会变，页级稳定）。

### 4.3 反向链接：构建期生成，而不是运行时组件

- 方案：构建脚本扫描全部 Markdown 的站内链接，输出 `docs/.vitepress/data/backlinks.json`（`目标路由 → [{来源, 锚文本}]`），并生成一张 `docs/knowledge/backlinks.md` 索引页（按目标分组）。
- 不做的：运行时请求、客户端组件、内存图结构。
- 局限（如实说明）：没有 Vue 组件就无法在每篇文章底部渲染「反向链接」区块；本阶段只保证数据与索引页，文章内嵌留到允许新增组件的阶段（需用户确认）。

### 4.4 概念页：什么时候建、怎么建

- 位置：`docs/concepts/<slug>.md`（新增目录，不动旧内容）。
- 建页门槛：同一概念被 **≥3 个** 页面引用（正文或 `related`），且这些引用来自 **≥2 个课程/领域**。
- 概念页职责：定义 + 「出现在」（反链摘要）+ 「前置 / 延伸」（curated）。**不复制课程正文**，只做导航与最小定义。
- 反例：为每个术语建页（会退化成词典）、为每章建页（与目录重复）。

### 4.5 前置知识 / 延伸阅读

- 前置：写在概念页的 `prerequisites` 段落（普通列表），或课程章节的「学习目标」里（已有）。
- 延伸：概念页的 `further` 列表 + 论文笔记的 `references`。
- 不在每章页脚强塞「推荐阅读」——没有可靠数据时宁可不写（延续 T2 的原则）。

### 4.6 跨领域关联

- 表达方式：L1 链接 + L2 `related` + 概念页的「跨域」小节；**不建跨域目录**。
- 首个跨域连接建议（真实、可验证，不是自动推荐）：
  - `c/notes/ch06`（指针）→ `stm32/v0-language-build/03-volatile-const-ub`（volatile / 内存模型）；
  - `stm32/v1-drivers/14-dma`（DMA 双缓冲）→ `c/notes/ch04`（数组）与 `ch06`（指针）；
  - `c/pta/数据结构…/编程题/…链表题` → `c/notes/ch06` 与 `ch07`（结构体）。

### 4.7 关联质量守则（避免低质量关联）

1. 不自动生成「相似文章」推荐；宁可没有。
2. `related` 每条必须能回答「为什么读它」；答不出就删。
3. 反链只做「谁引用了」，不做「你可能也喜欢」。
4. 概念页必须有门槛（≥3 引用、≥2 来源）。
5. 每季度（或每个大版本）跑一次「孤儿页 / 死链 / 无理由 related」体检。

### 4.8 关联示例（必交）

**示例一：同课程、跨章**

```text
/c/notes/ch06（指针）
  ├─ L1 正文：「指针与数组」→ /c/notes/ch04#44-一维数组（已有写法）
  ├─ L2 related: /c/notes/ch07（结构体与指针）
  └─ L4 概念页 /concepts/pointer：出现在 ch04 / ch06 / ch07 / PTA 链表题
```

**示例二：跨课程 / 跨领域**

```text
/stm32/v1-drivers/14-dma（Build 视角的工程章节，主领域 Learn）
  ├─ L1 正文：「缓冲区就是一段数组」→ /c/notes/ch04（数组）
  ├─ L2 related: /c/notes/ch06（指针与地址）
  └─ L4 概念页 /concepts/dma-buffer：
        定义（半满/全满/双缓冲）
        出现在：14-dma、PTA 双缓冲题、未来 lab-log
        further：RM0090 §10.3
```

这两条都不复制内容，只增加「一条链接 + 一个概念聚合页」。

---

## 5. 知识索引体系设计

### 5.1 五类能力的必要性与成本

| 能力 | 必要性 | 实现方式（Markdown 优先） | 成本 | 现在做？ |
| --- | --- | --- | --- | --- |
| Concepts 概念索引 | 高（当前最大缺口） | `docs/concepts/*.md` + 一张总索引页 | 中（需策展） | **P1** |
| Topics 主题索引 | 中 | `docs/topics/*.md`（MOC：按主题聚合跨课页面） | 中 | **P1**（先做 3 个） |
| Maps of Content | 高 | 现有两个课程总览即 MOC；再加领域入口 | 低 | **P0**（复用现有） |
| Backlinks 反向链接 | 中 | 构建期 JSON + 一张索引页 | 低（脚本） | **P2** |
| Related 相关知识推荐 | 低 | `related` 人工 + 概念页「出现在」 | 低 | **P2**（仅人工） |

### 5.2 优先级

- **P0（T3.1 内）**：`type/domain/description` 落到「手写内容 + 构建期推断」；首页四域卡片不动。
- **P1（T3.2）**：3 个跨域主题 MOC + 3–5 个概念页（阈值达标者）。
- **P2（T3.3）**：backlinks JSON + 索引页；`related` 全站 ≤20 条。
- **P3（以后）**：文章内嵌反链（需组件）、自动推荐（不做）。

### 5.3 每类索引的形态

- 概念页：短定义（≤150 字）+「出现在」列表 +「前置 / 延伸」。
- 主题 MOC：一段导语 + 分组链接（按课程或按难度），**不复制正文**。
- 反链索引页：按目标页分组，标注来源页与锚文本。
- 领域入口页（`/learn/` 等）：本期**不建**，用首页四域卡片承担；等 Research/Build 有内容再建。

### 5.4 搜索的定位

搜索（Local Search）解决「知道关键词」的检索；索引解决「不知道关键词、但知道想学什么」的发现。两者不互相替代，索引页要能被搜索到（`description` 写好）。

---

## 6. 公开与私人内容隔离

### 6.1 威胁模型

1. 私人内容被误提交进公开仓库（git 历史泄漏，删文件也删不掉）。
2. 私人内容被构建进 `dist/` 并发布。
3. 私人页面被公开页面链接，导致 404 或暴露标题。
4. 私人内容被「隐藏样式」伪装成不公开（最危险）。

### 6.2 三层隔离

| 层 | 措施 | 说明 |
| --- | --- | --- |
| 仓库层 | 私人内容放**独立仓库** `rysta-private`（或 `docs/` 之外的私有目录，且该目录被 `.gitignore` 且不在本仓库中） | 公开仓库的 `git log` 永远不出现私人正文 |
| 构建层 | 公开站只构建 `docs/`；私人仓库有独立构建配置，**不共享** `docs/` | 物理上不存在「同一个 dist 里混着私有页」 |
| 发布层 | 人工审核 + CI 守卫 | 见 6.4 |

**禁止**：`docs/private/` + CSS 隐藏、`visibility: private` + 前端过滤、私有内容用 `public/` 下的静态 HTML。

### 6.3 发布流程（promote）

```text
rysta-private（草稿/实验/未公开）
   │  1. 人工挑选 + 脱敏检查（密钥、路径、个人信息）
   │  2. 复制为公开副本（不是软链、不是 submodule）
   ▼
公开仓库 docs/<domain>/<slug>.md
   │  3. frontmatter 去掉 visibility，补 type/domain/description
   │  4. 人工 review（读者视角：是否可公开、是否会被误读）
   │  5. CI：守卫脚本 + 构建 + 链接检查
   ▼
PR / 合并 / 部署
```

审核清单（人工，5 条）：是否含个人信息/密钥；是否含未公开数据；是否引用了私有路径；结论是否可公开；`related` 是否只指向公开页。

### 6.4 公开 → 私有的引用

- 公开页**不链接**私有页（会 404）。
- 需要提及时，用文字描述（「另有一份未公开的实验记录」），不加链接、不写私有路径。
- 私有页可以链接公开页（单向安全）。

### 6.5 隔离示例（必交）

```text
rysta-private/
└── notes/
    └── 2026-12-dma-debug.md        # visibility: private，status: seedling
        └── 只允许链接 https://…/stm32/v1-drivers/14-dma（公开）

公开仓库 docs/research/dma-buffer-note.md   # 审核后的公开副本
        related: [/stm32/v1-drivers/14-dma]
```

### 6.6 CI 守卫（建议脚本 `scripts/check-publication.mjs`）

构建前检查，任一条命中即失败：

1. `docs/**` 中存在 `visibility:` 字段；
2. 任何 md 含 `private/` 或 `rysta-private` 路径；
3. 文件名匹配 `*.private.*`、`*-draft-*`；
4. `docs/` 中出现未在 `.gitignore` 里的 `.env` / 密钥样式文件；
5. `related` 指向不存在的页面（复用 §3.7 校验）。

---

## 7. 推荐的未来目录结构

### 7.1 原则

1. **URL 不变**：`/c/**`、`/stm32/**` 原样保留；新增目录只增不改。
2. **课程仍是容器**：领域是元数据，不是目录。
3. **索引与研究内容独立**：`docs/knowledge/`（MOC / 概念索引 / 反链）、`docs/research/`、`docs/build/`、`docs/journal/` 按需创建，空目录不建。

### 7.2 目标树（增量，不搬迁）

```text
docs/
├── index.md
├── c/                    # 不变（Learn）
│   ├── index.md
│   ├── notes/  topics/  pta/
├── stm32/                # 不变（Learn）
│   ├── index.md  onramp/  v0…v7/  appendix/  cheatsheets/  guides/
├── concepts/             # 新增：概念页（门槛制）
├── topics/               # 新增：跨域主题 MOC
├── research/             # 新增（有内容才建）：论文笔记 / 调研
├── build/                # 新增（有内容才建）：项目 / 实验日志
├── journal/              # 新增（有内容才建）：复盘
└── knowledge/            # 新增：索引产物（backlinks.md 等）
```

### 7.3 现有目录 → 逻辑目录映射表（必交）

| 现有路径 | 内容 | 领域 | 类型 | 目标位置 | 动作 |
| --- | --- | --- | --- | --- | --- |
| `/c/notes/ch01–ch07` | 7 章笔记 | learn | note | 原位 | 补 `type/domain/tags` |
| `/c/notes/appendix-a` | 易错点总表 | learn | note | 原位 | 补字段；在概念页被引用 |
| `/c/notes/extras` | 速查索引 | learn | index | 原位 | 补字段；与 `topics/` 明确分工 |
| `/c/topics/*` | 3 张速查 | learn | cheatsheet | 原位（未来可在 `topics/` 建主题页指向它） | 补字段 |
| `/c/pta/**` | 343 题解 + 3 总览 | learn | quiz / index | 原位 | **构建期推断**，不手改 |
| `/stm32/onramp,v0–v7` | 47 章 | learn | note | 原位 | manifest 里加 `type/domain` |
| `/stm32/appendix/*` | 6 附录 | learn | note | 原位 | 同上 |
| `/stm32/cheatsheets/*` | 4 表 + README | learn | cheatsheet / index | 原位 | README 后续并入总览或侧栏 |
| `/stm32/guides/clion-cubemx` | 指南 | learn | guide | 原位 | 补字段；被 `build/` 项目页引用 |
| `/DESIGN.md`、`/REDESIGN_AUDIT` | 项目文档 | meta | doc | 原位 | 排除出知识索引 |
| （无） | 概念页 | learn/research/build 交叉 | concept | `docs/concepts/` | 新建（门槛制） |
| （无） | 主题 MOC | 跨域 | index | `docs/topics/` | 新建 3 个 |

---

## 8. 渐进式路线图（T3.1–T3.5）

> 每阶段独立可回滚；未通过确认不进入下一阶段。

### T3.1 内容分类与元数据规范（先做，风险最低）

- **目标**：让「类型 + 领域」成为可查询的数据，不改渲染。
- **具体改动**：
  1. 新增 `docs/.vitepress/data/taxonomy.ts`（枚举 + 校验函数）；
  2. 给 9 个 C 笔记 + 3 个专题 + 两个总览补 `type/domain/description`（14 个文件，手写）；
  3. STM32 的 `type/domain` 在 manifest（`data/stm32-manifest.json`）里加，由 `genStm32Sidebar` / 页面 frontmatter 生成时写入；
  4. PTA 先做「构建期推断」（脚本按路径判定 `quiz` + 题集/题型），不改生成器；
  5. 新增校验脚本 `scripts/check-metadata.mjs`（只校验已声明字段）。
- **涉及文件**：`docs/c/notes/*.md`（9）、`docs/c/topics/*.md`（3）、`docs/c/index.md`、`docs/stm32/index.md`、`docs/.vitepress/data/stm32-manifest.json`、`docs/.vitepress/data/taxonomy.ts`（新）、`scripts/check-metadata.mjs`（新）。
- **风险**：低。PTA 若手改会被同步覆盖（已规避）。
- **验收**：构建通过；14 个文件字段齐全且枚举合法；PTA 推断结果=343 quiz + 3 index。
- **人工确认**：需要（枚举值 + 字段集）。

### T3.2 概念索引与主题索引

- **目标**：建立第一批「跨课程」入口。
- **具体改动**：3 个主题 MOC（如「内存与地址」「中断与并发」「工具链与构建」）+ 3–5 个概念页（门槛：≥3 引用、≥2 来源）。
- **涉及文件**：`docs/topics/*.md`（新 3）、`docs/concepts/*.md`（新 3–5）、两个课程总览的 `related` 补充（≤10 处）。
- **风险**：概念页泛滥 / 内容重复。控制：门槛 + 不复制正文。
- **验收**：每个新页有 `type/domain/description`；所有链接可达；无重复正文段落（抽查）。
- **人工确认**：需要（概念清单）。

### T3.3 反向链接与知识关联

- **目标**：让「谁引用了我」可见（先索引页，后文章内嵌）。
- **具体改动**：`scripts/gen-backlinks.mjs` 扫描 → `docs/.vitepress/data/backlinks.json` + `docs/knowledge/backlinks.md`；`related` 全站补 ≤20 条（仅真实关系）。
- **涉及文件**：脚本（新）、`docs/knowledge/backlinks.md`（新）、若干 md 的 `related`。
- **风险**：反链噪声（题解→总览的批量链接）。控制：只统计「正文/related 的显式链接」，排除自动生成的题集表格链接。
- **验收**：反链索引页构建通过；抽查 3 个页面的反链正确；`related` 均有理由。
- **人工确认**：需要（是否上文章内嵌 UI = 需组件，另议）。

### T3.4 公开/私人内容管理

- **目标**：把 §6 的流程固化为可执行规范。
- **具体改动**：私有仓库骨架（若用户同意）；`scripts/check-publication.mjs` + CI 步骤；发布 checklist 文档。
- **涉及文件**：`.github/workflows/deploy.yml`（加一步）、脚本（新）、`docs/knowledge/publishing.md`（新）。
- **风险**：中（涉及仓库边界与 CI）。若用户暂不建私有仓库，此阶段只落「守门脚本 + 文档」，不建仓。
- **验收**：守卫脚本对 3 个反例（私有字段、私有路径、草稿命名）均报错；对现有仓库零误报。
- **人工确认**：**必须**（仓库拆分是不可逆决策）。

### T3.5 知识检索与综合能力的基础准备

- **目标**：为「综合」（跨页归纳）打基础，仍不引入 AI。
- **具体改动**：`docs/knowledge/index.md`（知识总索引：四域 + 概念 + 主题 + 反链入口）；搜索按钮/占位文案微调（可选）；为未来「综合页」（synthesis）定义模板。
- **涉及文件**：`docs/knowledge/index.md`（新）、可选 `docs/.vitepress/config.mts` 导航项。
- **风险**：低。
- **验收**：索引页可达、无死链；导航项若加则移动端可用。
- **人工确认**：需要（是否加导航项）。

---

## 9. 成本与风险

### 9.1 成本估算（人日）

| 阶段 | 设计 | 实现 | 测试 | 合计 |
| --- | ---: | ---: | ---: | ---: |
| T3.1 元数据 | 0.5 | 1.0 | 0.5 | 2.0 |
| T3.2 概念/主题 | 1.0 | 1.5 | 0.5 | 3.0 |
| T3.3 反链 | 0.5 | 1.0 | 0.5 | 2.0 |
| T3.4 公私隔离 | 0.5 | 1.0 | 0.5 | 2.0 |
| T3.5 综合准备 | 0.5 | 0.5 | 0.5 | 1.5 |

### 9.2 风险表

| 风险 | 概率 | 影响 | 缓解 |
| --- | --- | --- | --- |
| 元数据写一半荒废 | 中 | 中 | 只对「新内容 + 14 个手写页」要求；其他按需 |
| 概念页泛滥 | 中 | 中 | ≥3 引用 + ≥2 来源门槛；每版复审 |
| PTA 元数据被同步覆盖 | 高（若手改） | 高 | 构建期推断 or 改上游生成器（需评估） |
| 反链噪声 | 中 | 低 | 只统计显式链接，排除生成表格 |
| 私有内容泄漏 | 低 | **高** | 独立仓库 + CI 守卫 + 人工 checklist |
| 关联变成「谁都不看的索引」 | 中 | 中 | 索引页必须有导语与使用场景；不追求数量 |
| 上游 STM32 教程更新冲突 | 中 | 中 | 字段加在 manifest，不散写进每章正文 |

### 9.3 与现有架构的冲突（必须先报告，不自行决定）

1. **PTA 是生成内容**：任何手写 frontmatter 都会被 `sync-content.ps1` 覆盖。→ 需要二选一：改上游生成器（跨仓库），或构建期推断。**建议先推断，后评估生成器改造。**
2. **STM32 内容来自上游教程**：逐章写 frontmatter 会与上游更新产生合并冲突。→ 元数据放 manifest。
3. **不允许新增 Vue 组件**：文章内嵌反链 UI 在本阶段不可实现；只能做索引页 + JSON。
4. **URL 冻结**：不能为了领域分类重排目录；领域只能是元数据。

---

## 10. 暂时不应该做的事情

1. 不引入 Neo4j / SQLite / 向量库 / 任何图或检索服务。
2. 不做运行时双向链接插件（需要组件与 hydration）。
3. 不做 AI 自动生成关联 / 自动摘要 / 自动标签。
4. 不重排 URL、不迁移课程目录、不把 `/c/` 与 `/stm32/` 合并。
5. 不为每个术语建概念页；不建空的 `research/` `build/` `journal/`。
6. 不一次性给 422 个文件补 frontmatter。
7. 不在公开仓库里放私有内容（含 `.gitignore` 里的临时目录）。
8. 不做「标签层级」（`a/b/c`）——标签保持扁平。

---

## 11. 需要用户决策的关键问题

1. **元数据范围**：T3.1 只补 14 个手写页 + 构建期推断，是否接受？还是要求全量补齐（不建议）。
2. **PTA 元数据路线**：先构建期推断（零风险），还是直接改 `output/pta` 生成器（跨仓库、需重新同步）？
3. **私有仓库**：是否现在就建 `rysta-private`，还是 T3.4 只落守门脚本与流程文档？
4. **概念页命名**：`docs/concepts/` 中文 slug 还是英文 slug？（建议英文 slug + 中文标题，便于链接稳定）
5. **反向链接 UI**：是否允许在 T4 阶段新增一个轻量 Vue 组件来渲染「反向链接」？（本阶段不做）
6. **索引页入口**：`docs/knowledge/` 是否加入顶部导航？

---

## 附录 A：本次审计的数据口径与命令

- 文件统计：`docs/**/*.md`（含索引页，不含 `public/`）。
- 链接统计：`tools/` 下自写扫描器按「Markdown 链接 + 站内路径解析」统计；资产引用单列；构建期全量链接检查以 T2.5 的 `linkcheck` 为准（147,376 条、0 断链、0 锚点错误）。
- 跨域链接：分别匹配 `c/**` 中的 `/stm32/` 与 `stm32/**` 中的 `/c/`，结果为 0。
- 入链/孤立：只统计正文 Markdown 链接，不含侧栏（侧栏由 config 生成，不落 Markdown）。
- 弱连接词统计：`参见 / 见第 / 回顾 / 上一章 / 下一章 / 前文 / 后文` 在 `c/notes/**` 的出现文件数。

## 附录 B：字段速查（贴给未来的自己）

```yaml
# 最小可用（Learn 课程页）
type: note
domain: learn
```

```yaml
# 研究页
type: paper-note
domain: research
status: seedling
references: [https://example.org/paper]
```

```yaml
# 工程页
type: lab-log
domain: build
status: growing
related: [/stm32/v1-drivers/14-dma]
```
