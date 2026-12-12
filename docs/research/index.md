---
title: Research · 论文与技术调研
description: Rysta 的论文精读入口：芯片体系结构、AI 核心架构、端侧 TinyML 三条线，按固定结构读机制、结论与边界。
type: index
domain: research
tags: [论文, 体系结构, AI, TinyML]
status: seedling
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/architecture/
  - /research/ai-core/
  - /research/tinyml/
  - /knowledge/maps/computer-organization-map
  - /projects/micrograd
---

# Research · 论文与技术调研

> 这里不放“论文摘要合集”，只放**能讲清机制、能指出边界**的精读记录。每篇都回答同一个问题：它把什么瓶颈挪开了，代价是什么，什么时候会失效。

## 收录标准

- **与主线相关**：芯片与体系结构、AI 核心架构、端侧 AI / TinyML 三条线之一，且能落到本站的课程、项目或知识节点上。
- **读过原文**：结论以论文正文、图表和实验设置为准，不转述二手解读；关键数字注明测试条件。
- **有机制与边界**：必须画得出数据流或写出核心公式，也必须写清失效场景；只有“效果很好”的论文不收。
- **可被连接**：至少能内链到一个课程页、项目页或知识页，否则先留在本地笔记里。

## 怎么读

1. **先核对原始文献**：标题下的「原始文献」区给出原题、作者、发表处、DOI/arXiv、图表出处与实现仓库；引用结论前先确认版本与图号。
2. **再读定位**：每页开头的一句话引用块，判断这篇论文值不值得现在读。
3. **然后读瓶颈与机制**：先看“为什么现有方案不够”，再看作者用什么机制换掉了瓶颈；公式与架构表是这一节的主干。
4. **最后读边界**：重点看“什么场景有效、局限在哪”，并顺着内链回到课程或项目里验证。

## 芯片与体系结构

从“通用 CPU 还能不能继续变快”到“专用加速器如何把数据搬动成本压下去”。

| 论文 | 年份 | 核心问题 | 关联 |
| --- | --- | --- | --- |
| [体系结构的黄金时代](/research/architecture/golden-age-arch) | 2019 | 后 Dennard 时代，通用处理器还能靠什么继续提升 | [计算机组成](/knowledge/maps/computer-organization-map)、[Nand2Tetris](/projects/nand2tetris) |
| [Roofline 模型](/research/architecture/roofline) | 2009 | 一个 kernel 到底受算力还是带宽限制 | [内存与地址空间](/knowledge/topics/memory-and-address-space)、[通信与 DMA](/knowledge/topics/communication-and-buffers) |
| [TPU v1 剖析](/research/architecture/tpu-v1) | 2017 | 推理负载用什么架构能把能效做上去 | [AI 原理](/projects/ai-from-first-principles)、[FemtoRV](/projects/learn-fpga) |

## AI 核心架构

从“深了会退化”到“注意力如何取代循环”，再到“注意力本身如何被 IO 成本卡住”。

| 论文 | 年份 | 核心问题 | 关联 |
| --- | --- | --- | --- |
| [ResNet](/research/ai-core/resnet) | 2016 | 网络加深后训练误差反而变大，如何让深层网络可优化 | [AI 原理](/projects/ai-from-first-principles)、[micrograd](/projects/micrograd) |
| [Transformer](/research/ai-core/transformer) | 2017 | 去掉循环与卷积后，序列建模靠什么建立长程依赖 | [micrograd](/projects/micrograd)、[AI 原理](/projects/ai-from-first-principles) |
| [FlashAttention](/research/ai-core/flash-attention) | 2022 | 注意力的瓶颈在显存读写而不是 FLOPs，如何少搬数据 | [内存与地址空间](/knowledge/topics/memory-and-address-space) |

## 端侧 AI / TinyML

从“模型能不能塞进 KB 级内存”到“模型与推理引擎必须一起设计”。

| 论文 | 年份 | 核心问题 | 关联 |
| --- | --- | --- | --- |
| [MCUNet](/research/tinyml/mcunet) | 2020 | 微控制器只有几百 KB 内存，深度学习如何落地 | [嵌入式系统全景](/knowledge/maps/embedded-systems-map)、[UICRM](/projects/uicrm-embedded) |

## 维护约定

- 写作模板放在 `docs/research/_template.md`，已加入 `srcExclude`，不构建、不检索、不进反链；新增论文页复制模板后改 frontmatter 与正文。
- 论文页统一 `type: paper-note`、`domain: research`，书目字段用 `authors` / `venue` / `year`（ADR-16）。
- 每篇正文在「H1 + 一句话定位」之后必须保留「原始文献」区（`.paper-ref`），七个字段不留空；图号以所用论文版本为准，重绘要写明「本地重绘」。
- 新增方向先在本页加一节表格，再在 `config.mts` 的 `/research/` 侧栏补一项，避免“页在、入口不在”。
