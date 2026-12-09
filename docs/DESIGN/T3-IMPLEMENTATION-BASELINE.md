# T3 实施基线报告（T3-IMPLEMENTATION-BASELINE）

> 阶段：T3 实施前 · 第 1 节「基线检查」（只读）
> 状态：**PASS WITH NOTES**（可进入 T3.1，但有两项需要你确认的前置决策，见第 9 节）
> 基线提交：分支 `feature/rysta-2.0`，HEAD `0d1ebb0`，工作区仅有未跟踪的 `docs/DESIGN/`（T3 设计报告与本文件）。
> 本报告不产生任何业务代码、内容或 URL 修改。

---

## 1. 架构概况

### 1.1 技术栈与构建链路

| 项 | 现状 |
|---|---|
| 框架 | VitePress 1.6.4 + Vue 3.5 + TypeScript（仅 config） |
| Markdown | 标准 md + 自定义容器 + `markdown-it-mathjax3` |
| 本机 | Node v24.22.0 / npm 11.19.1 |
| CI | GitHub Actions，Node **20**，`npm ci` → `npm run build:docs` |
| 本地完整构建 | `npm run build`（先 `sync` 拉取内容，再 `build:docs`） |
| CI 构建 | 只跑 `build:docs`（`sync-content.ps1` 依赖本机 `D:\日常学习` 与 `output/pta`） |
| 部署 | `push main` → `upload-pages-artifact(docs/.vitepress/dist)` → GitHub Pages |
| 产物 | 424 个 html（423 条路由 + `404`），181.9 MB |

### 1.2 页面与路由基线

当前构建共 **423 条内容路由**（`/404` 不计），导出清单保存在 `_tmp/t3/urls.txt`，用于 T3 各阶段的 URL 稳定性对比。

| 区域 | 路由数 | 说明 |
|---|---:|---|
| `/c/**` | 359 | 9 笔记 + 3 专题 + 346 PTA + 1 总览 |
| `/stm32/**` | 60 | 47 章 + 6 附录 + 总览 + 4 速查 + README + 1 指南 |
| 站点根 | 4 | `/`、`/DESIGN`、`/DESIGN/T3-KNOWLEDGE-ARCHITECTURE`、`/REDESIGN_AUDIT` |

> 说明：`docs/.vitepress/archive/**` 不在构建范围（VitePress 不扫描 `.vitepress` 下的 md），因此不计入路由。
> 本报告文件（`/DESIGN/T3-IMPLEMENTATION-BASELINE`）是在上述基线构建之后新增的，会使路由数变为 424；T3.1 之后的 URL diff 以「本报告 + 后续新增页面」的清单为准。

### 1.3 目录结构（与 T3 相关的部分）

```
docs/
├── .vitepress/
│   ├── config.mts               295 行（siteTitle、nav、sidebar、search、markdown 插件）
│   ├── plugins/stm32-markdown.mts
│   ├── data/                    stm32-manifest.json(15.6KB)、scenes.json(6.3KB)
│   └── theme/                   index.ts、tokens.css、foundation.css、style.css、stm32.css
├── c/{index.md, notes/9, topics/3, pta/346}
├── stm32/{index.md, 10 个内容目录, cheatsheets/4, guides/1, README.md}
├── public/                      brand/、figures/、images/、scenes/ 等静态资源
├── index.md                     Rysta 首页
├── DESIGN.md / REDESIGN_AUDIT.md
└── DESIGN/                      T3 设计报告 + 本基线报告
```

没有 `scripts/`、`data/`（站点级）、`knowledge/`、`concepts/`、`topics/`（站点级）目录；这些将在 T3.1–T3.5 新建。

---

## 2. 元数据现状

### 2.1 Frontmatter 覆盖率

| 区域 | 文件数 | 带 frontmatter | 现有键 |
|---|---:|---:|---|
| `/stm32/**` | 60 | 60 | `title`、`pageClass: stm32`、`platforms`，个别 `description` |
| 站点首页 | 1 | 1 | `layout: home` |
| C 语言笔记 | 9 | 0 | — |
| C 语言专题 | 3 | 0 | — |
| C 语言 / STM32 总览 | 2 | 1（`stm32/index.md`） | `title`、`pageClass` |
| PTA 题解 | 346 | 0 | —（生成物，不手改） |
| **合计** | **421** | **61** | 覆盖率 **14.5%** |

结论：除 STM32 正文外，绝大多数页面没有任何元数据；`type`、`domain`、`description`、`status` 目前全站为 0。

### 2.2 需要补 `type` / `domain` / `description` 的手写页面（14 个）

| # | 文件 | 当前 frontmatter | 对应 URL |
|---:|---|---|---|
| 1 | `docs/c/notes/ch01.md` … `ch07.md`（7 个） | 无 | `/c/notes/ch01` … `/c/notes/ch07` |
| 8 | `docs/c/notes/appendix-a.md` | 无 | `/c/notes/appendix-a` |
| 9 | `docs/c/notes/extras.md` | 无 | `/c/notes/extras` |
| 10–12 | `docs/c/topics/{format-spec,math-func,string-func}.md` | 无 | `/c/topics/*` |
| 13 | `docs/c/index.md` | 无 | `/c/index`（`/c/` 同样可访问） |
| 14 | `docs/stm32/index.md` | `title`、`pageClass` | `/stm32/index` |

> 首页 `docs/index.md` 的 `layout: home` 保持不变，不在 14 个之列。

---

## 3. STM32 manifest 结构

`docs/.vitepress/data/stm32-manifest.json` 是 STM32 目录与章节的**唯一数据源**：

```jsonc
{
  "title": "通往单片机之路",
  "subtitle": "...",
  "version": "...",
  "language": "zh-CN",
  "parts": [
    { "id": "v1-drivers", "title": "卷1 · 裸机驱动", "goal": "...",
      "chapters": [
        { "id": "gpio", "title": "GPIO", "file": "v1-drivers/09-gpio",
          "status": "stable", "platforms": ["F407", "F103"] }
      ] }
  ],
  "appendices": [ { "id": "cheatsheet-hal", "title": "...", "file": "cheatsheets/HAL速查表", "status": "stable" } ]
}
```

- **规模**：9 个 part、47 章、6 篇附录；章节键为 `id/title/file/status/platforms`。
- **读取方**：只有 `docs/.vitepress/config.mts`（第 26–33 行的内联类型断言）。
- **写入方**：仓库内没有任何脚本生成该文件；`tools/import-stm32.mjs` 只改写并写出 md（第 157、198 行），不写 manifest。
- 因此新增 `type` / `domain` 字段不会与上游同步脚本冲突，但需要同步扩展 `config.mts` 的内联类型断言，否则 TS 断言会拒绝额外字段（现行写法只声明了部分键，多余字段在断言处会报错风险）。

---

## 4. PTA 推断链

PTA 页面是生成物，T3 不修改生成链，只在**解析层**识别它们：

1. `docs/c/pta/` 下有 `index.md` 的一级目录 = 题集（当前 3 个：`2026新增作业集` 16 个 md、`计算导论与程序设计2026习题集` 104 个 md、`数据结构实验指导C语言版` 226 个 md，合计 346 个 md）。
2. 题集 `index.md` → `type: index`；其余 343 个 md → `type: quiz`。
3. 路由 = 文件路径去 `.md`（与 `config.mts` 的 `linkOf` 一致），例如 `/c/pta/数据结构实验指导C语言版/编程题/练习3-3-简单计算器`。
4. 生成链路在仓库外（`D:\日常学习\计算导论与程序设计\output\pta` → `sync-content.ps1`），本阶段**不得**改动它。

---

## 5. 构建期数据加载能力

- `config.mts` 运行在 Node 侧（VitePress 构建时），可以直接 `import` JSON / TS / MJS 数据；现有 `stm32-manifest.json` 就是这样被消费的。
- 主题（`theme/index.ts`）运行在浏览器侧，**不能读文件系统**；任何派生数据必须在构建期算好、以模块或 JSON 形式注入，或在构建钩子里生成静态文件。
- 现有 `data/scenes.json` 供 `StickScene` 组件使用，说明「JSON 数据 → 组件」路径已跑通。
- 没有现成的「构建时生成数据文件」脚本；`vite.build.minify: false`、`ignoreDeadLinks: true`（后者会掩盖坏链，检查器必须独立实现）。

---

## 6. 现有脚本复用评估

| 脚本/资产 | 作用 | 能否复用 |
|---|---|---|
| `tools/import-stm32.mjs` | 上游 STM32 正文导入 + 链接改写 | 一次性工具，不涉及 T3；不改 |
| `tools/import-stm32-assets.mjs` | 图片/动画资源导入 | 同上 |
| `sync-content.ps1` | 本机内容同步（笔记/PTA/HTML） | T3 不碰 |
| `_tmp/t2.4/linkcheck.mjs` | 构建产物链接与锚点检查（读 dist，0 broken） | 可提炼为 `scripts/check-links.mjs` |
| `node_modules` 现有依赖 | 无 yaml、无测试框架、无 tsx | 意味着 frontmatter 解析与校验要手写 |
| CI Node 20 | 不支持原生 TS 执行（`--experimental-strip-types` 从 22.6 起） | 决策点，见第 8 节 |

---

## 7. 预期修改文件清单（T3.1 范围）

**新增**
- `docs/.vitepress/data/taxonomy.*`（domain / type / status 枚举 + 校验函数 + 统一记录类型）
- `docs/.vitepress/data/metadata.ts`（或同目录解析层：手写 frontmatter + PTA 路径推断 + STM32 manifest → 统一记录）
- `scripts/check-metadata.mjs`（12 项校验）
- `docs/DESIGN/T3-IMPLEMENTATION-BASELINE.md`（本文件）

**修改**
- `docs/.vitepress/config.mts`：引入 taxonomy（manifest 内联类型断言同步扩展）
- `docs/.vitepress/data/stm32-manifest.json`：53 个条目（47 章 + 6 附录）增加 `type` / `domain`
- 13 个手写页面补 `type` / `domain` / `description`（14 个中 `stm32/index.md` 已有 frontmatter，只补字段）
- `package.json`：新增 `check:metadata` 脚本（不新增依赖）

**不改**
- 全部 `/c/**`、`/stm32/**` 内容与 URL；PTA 生成链；首页视觉；顶部导航；部署配置（T3.4 才动 deploy.yml）。

---

## 8. 冲突与风险

| # | 风险 | 影响 | 处置 |
|---|---|---|---|
| 1 | **`T3-ARCHITECTURE-DECISIONS.md` 不存在**（全工作区递归搜索无结果） | 九项 ADR 决策的枚举取值缺少权威落盘，T3.1 的 `status` / `type` 取值只能从对话摘要推断 | **需要你确认**：补交该文件，或确认以任务书中的描述为准 |
| 2 | `taxonomy.ts` 与 Node 20 脚本的执行冲突 | `scripts/check-metadata.mjs` 无法 `import` `.ts`（CI/本机均无 tsx）；任务书同时禁止「.mjs / .ts 双版本」 | 见第 9 节的两个方案，**需要你选择** |
| 3 | 无 YAML 依赖 | 手写 frontmatter 解析器要覆盖引号、数组、多行、CRLF、中文冒号 | 限定 T3 支持子集并在报告中写明；解析失败必须显式报错而非静默跳过 |
| 4 | 给 13 个页面加 `title` | VitePress 会用 frontmatter `title` 覆盖浏览器标题（正文 H1 不变） | 只在缺少时补 `description`，`title` 沿用 H1 文案；如不希望改标签页标题，可不加 `title` |
| 5 | manifest 类型断言 | 加字段后若断言不同步，`config.mts` 类型报错（构建仍可能通过） | 同步改断言并加一条正反测试 |
| 6 | `ignoreDeadLinks: true` | 构建不报坏链，URL 回归只能靠独立检查器 | T3.1 交付前跑 `check-metadata` + 链接检查 + URL diff（对 `_tmp/t3/urls.txt`） |
| 7 | 基线路由新增 1 条 | `/DESIGN/T3-KNOWLEDGE-ARCHITECTURE` 是设计报告页，已计入 423 条基线 | 报告写明，后续 URL diff 以本清单为基线 |

---

## 9. 推荐实施路径

1. **先解阻断**：确认 ADR 文件来源（第 8 节风险 1）。
2. **定 taxonomy 运行时方案**（二选一，请你拍板）：
   - **A（推荐）**：单一来源 `docs/.vitepress/data/taxonomy.mjs`（JSDoc 标注类型）。`config.mts` 与 `scripts/*.mjs` 都能直接 import，CI Node 20 无需新依赖；代价是文件名不是 `.ts`。
   - **B**：保留 `taxonomy.ts`，CI 升级 Node 22+（部署配置变更，超出 T3.1「不改部署方式」的边界，且 `check-metadata` 需在 CI 跑才有效）。
3. T3.1 顺序：taxonomy → 解析层 → manifest 字段 → 14 页 frontmatter → `check-metadata.mjs` 正反测试 → `npm run build:docs` + 链接检查 + URL diff → 基线报告与测试报告。
4. 每个阶段完成即停，等你确认后再进下一阶段。

**请确认两项**：① `T3-ARCHITECTURE-DECISIONS.md` 是否补交；② taxonomy 采用方案 A 还是 B。
