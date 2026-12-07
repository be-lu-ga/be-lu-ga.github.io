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
├── stm32/                # STM32 教程（派生，见下节）
│   ├── index.md          # 课程总览（手写）
│   ├── onramp/ … v7-delivery/  # 47 章正文
│   ├── appendix/         # 6 篇附录
│   └── cheatsheets/      # 4 份速查表
├── public/{anim,arch,figures,images,scenes}/  # STM32 正文的图与手绘动画
└── .vitepress/           # 站点配置与主题
```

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

导入脚本做这些事：把相对 `.md` 链接改写成 `/stm32/…` 站内路由、把越界链接指回上游仓库、
给每页注入 `pageClass: stm32`（好让书版排版只作用在这一区）、修掉会被 markdown-it-attrs
吃掉的花括号标题，并按正文引用清单拷贝图片（不做整目录搬运）。

配套文件：`docs/.vitepress/plugins/stm32-markdown.mts`（图注 / 表格横滚 / 图片尺寸 / 手绘动画）、
`docs/.vitepress/theme/components/{QuizBank,StickScene}.vue`、`docs/.vitepress/data/{quizzes,scenes.json,stm32-manifest.json}`。
这些同样来自上游（CC BY 4.0），只加了作用域隔离。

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
