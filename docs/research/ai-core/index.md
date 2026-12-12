---
title: AI 核心架构 · 论文方向
description: 从 ResNet 的可优化性、Transformer 的注意力机制到 FlashAttention 的 IO 优化：三篇改变主流的架构论文。
type: index
domain: research
tags: [深度学习, 注意力, 训练]
status: seedling
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/ai-core/resnet
  - /research/ai-core/transformer
  - /research/ai-core/flash-attention
  - /projects/ai-from-first-principles
---

# AI 核心架构

> 这一条线看三件事：网络能不能被优化、序列依赖怎么建模、注意力的真实瓶颈在哪里。三篇论文分别改写了这三个问题的默认答案。

## 阅读顺序

1. [ResNet](/research/ai-core/resnet)——理解“加深”为什么会失效，以及残差连接如何改变优化问题。
2. [Transformer](/research/ai-core/transformer)——看自注意力如何用一次矩阵乘建立任意两位置的连接。
3. [FlashAttention](/research/ai-core/flash-attention)——把注意力从“数学公式”拉回“显存层次”，理解 IO 才是瓶颈。

## 三篇论文

| 论文 | 年份 | 一句话贡献 | 先修 |
| --- | --- | --- | --- |
| [ResNet](/research/ai-core/resnet) | 2016 | 用恒等短路把“学映射”改成“学残差”，让上百层网络可训练 | 反向传播、卷积 |
| [Transformer](/research/ai-core/transformer) | 2017 | 完全用注意力堆叠，去掉循环并缩短长程依赖路径 | 矩阵乘法、softmax |
| [FlashAttention](/research/ai-core/flash-attention) | 2022 | 通过分块与重算减少 HBM 读写，精确注意力显著加速 | 显存层次、注意力 |

## 与本站的连接

- 从零实现：[micrograd](/projects/micrograd) 手写反向传播与计算图，[AI from First Principles](/projects/ai-from-first-principles) 把张量、卷积与训练循环拆开实现。
- 数据搬运视角：[内存与地址空间](/knowledge/topics/memory-and-address-space)——FlashAttention 的收益本质上来自层次化存储。
- 体系结构视角：[Roofline 模型](/research/architecture/roofline)——注意力在 Roofline 上通常落在带宽受限区。
