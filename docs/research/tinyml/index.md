---
title: 端侧 AI / TinyML · 论文方向
description: 微控制器上的深度学习：从内存约束、模型搜索到推理引擎协同设计的 TinyML 阅读线。
type: index
domain: research
tags: [TinyML, 端侧, 微控制器]
status: seedling
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/tinyml/mcunet
  - /knowledge/maps/embedded-systems-map
  - /projects/uicrm-embedded
---

# 端侧 AI / TinyML

> 云端模型按 MB 甚至 GB 计内存，微控制器只有几百 KB。这一条线关注的不是“把模型压小”，而是**在内存、算力、功耗三重约束下重新设计模型与推理引擎**。

## 阅读顺序

1. [MCUNet](/research/tinyml/mcunet)——先看它如何把“模型搜索”和“推理引擎”放进同一个优化回路。
2. 回到 [嵌入式系统全景](/knowledge/maps/embedded-systems-map)，把内存层次、中断与 DMA 的约束对齐到真实 MCU。
3. 对照 [UICRM-Embedded](/projects/uicrm-embedded) 的工程结构，判断哪些技巧能迁移到自己的板子上。

## 首批论文

| 论文 | 年份 | 一句话贡献 | 先修 |
| --- | --- | --- | --- |
| [MCUNet](/research/tinyml/mcunet) | 2020 | 用 TinyNAS 与 TinyEngine 联合搜索模型和推理引擎，在 320 KB SRAM 内跑 ImageNet | 卷积网络、定点量化 |

## 与本站的连接

- 微控制器基础：[STM32 嵌入式](/stm32/)——时钟、存储器映射、DMA 与中断。
- 系统约束：[嵌入式系统全景](/knowledge/maps/embedded-systems-map)、[中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)。
- 工程落地：[UICRM-Embedded](/projects/uicrm-embedded)、[机器人队培训](/rc-embedded/)。
