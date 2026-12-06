# 个人知识库

按课程组织的笔记、题解与复习资料，用 [VitePress](https://vitepress.dev) 构建。

## 内容结构

```
docs/
├── index.md              # 首页：课程卡片
├── c/                    # C 语言课程
│   ├── index.md          # 课程总览
│   ├── notes/            # 复习笔记 9 篇（ch01–ch07、附录 A、配套图解）
│   ├── topics/           # 速查专题（格式符 / 数学函数 / 字符串函数）
│   ├── pta/              # PTA 题解（派生，由 sync 从 output/pta 生成）
│   └── public/           # 独立 HTML 专题页与题面图片（派生）
└── .vitepress/           # 站点配置与主题
```

## 本机开发

```bash
npm install
npm run dev      # 先在 output/pta 同步题解，再启动 dev server（:5173）
npm run build    # 同步 + 构建
npm run preview  # 预览构建结果（:4173）
```

`sync-content.ps1` 依赖本机的 `D:\日常学习\计算导论与程序设计` 和 `../output/pta`，
**只在 Windows 本机可用**。CI 里跑的是 `npm run build:docs`（只构建，不同步）。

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

推送到 `main` 后由 GitHub Actions 自动构建并发布到 GitHub Pages。

仓库名是 `<用户名>.github.io`，站点部署在根路径（`/`），因此 `config.mts` 的 `base` 保持默认值即可 ——
站点里有大量 `/c/...` 绝对链接，只有根路径部署才不会失效。
若改用 `/<repo>/` 子路径发布，需要把 `base` 设为 `/<repo>/` 并相应调整这些绝对链接。
