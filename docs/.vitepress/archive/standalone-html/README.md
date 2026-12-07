# 归档：已下线入口的单页 HTML

这里存放 4 个早期以「独立 HTML 单页」形式发布的页面。它们曾经放在 `docs/public/c/`，会随 VitePress 构建原样发布到站点根目录。

## 为什么移出 `docs/public/`

1. 入口已下线：导航、课程总览、题解页里都**没有任何链接**指向这 4 个文件（迁移前已逐个核对：`docs/**/*.md` 中 0 处引用）。
2. 白白增加产物体积：4 个文件合计约 4.0MB（其中 `知识点总目录.html` 3.4MB、`C语言复习笔记.html` 532KB），构建产物 `dist/c/` 因此多出 4 个入口不可达的页面。
3. 文件仍有价值，所以**保留而不删除**：`C语言复习笔记.html` 是 `/c/notes` 各章 Markdown 的转换来源（MathML 经 pandoc 变成 `$$…$$`，见 `docs/.vitepress/config.mts` 的 markdown.math 注释）；`知识点总目录.html` 是全站知识点索引。

## 发布规则

- `sync-content.ps1` 的 `$skipHtml` 已列出这 4 个文件名，同步时不会再复制回 `docs/public/c/`。
- 特殊情况下需要临时发布某一页：把它复制回 `docs/public/c/` 再构建即可（VitePress 会把 `public/` 下的非 Markdown 文件原样带进产物）。

## 来源（源目录，未改动）

| 文件 | 源路径 |
| --- | --- |
| `知识点总目录.html` | `D:\日常学习\计算导论与程序设计\知识点总目录.html` |
| `C语言复习笔记.html` | `D:\日常学习\计算导论与程序设计\C语言复习笔记.html` |
| `c_bit_mask_led.html` | `D:\日常学习\计算导论与程序设计\c_bit_mask_led.html` |
| `c_structured_programming.html` | `D:\日常学习\计算导论与程序设计\c_structured_programming.html` |
