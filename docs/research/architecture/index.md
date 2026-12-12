---
title: 芯片与体系结构 · 论文方向
description: 从通用处理器的增长极限到专用加速器：黄金时代、Roofline 与 TPU v1 三篇论文的阅读顺序与关联课程。
type: index
domain: research
tags: [体系结构, 加速器, Roofline]
status: seedling
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/architecture/golden-age-arch
  - /research/architecture/roofline
  - /research/architecture/tpu-v1
  - /knowledge/maps/computer-organization-map
---

# 芯片与体系结构

> 这一条线只回答三个问题：通用处理器为什么慢下来了、一个 kernel 到底被什么卡住、专用加速器靠什么把能效做上去。

## 阅读顺序

1. [体系结构的黄金时代](/research/architecture/golden-age-arch)——先建立“为什么需要新架构”的判断框架。
2. [Roofline 模型](/research/architecture/roofline)——拿到一把尺子，判断瓶颈在算力还是带宽。
3. [TPU v1 剖析](/research/architecture/tpu-v1)——看一个真实的专用架构如何把 Roofline 上的位置挪到更有利的区域。

## 三篇论文

| 论文 | 年份 | 一句话贡献 | 先修 |
| --- | --- | --- | --- |
| [体系结构的黄金时代](/research/architecture/golden-age-arch) | 2019 | 指出后 Dennard 时代的出路是领域专用架构与软硬件协同设计 | 计算机组成、指令流水线 |
| [Roofline 模型](/research/architecture/roofline) | 2009 | 用算术强度把算力上限与带宽上限画进同一张图 | 缓存层次、浮点运算 |
| [TPU v1 剖析](/research/architecture/tpu-v1) | 2017 | 用脉动阵列与片上缓冲把推理能效提高一个数量级 | Roofline、矩阵乘法 |

## 与本站的连接

- 运行机制与因果链：[计算机组成与运行原理](/knowledge/maps/computer-organization-map)。
- 数据搬运与缓冲：[通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)、[内存与地址空间](/knowledge/topics/memory-and-address-space)。
- 动手验证：[Nand2Tetris](/projects/nand2tetris) 从门电路搭到 CPU，[Learn-FPGA / FemtoRV](/projects/learn-fpga) 用 Verilog 写一个 RISC-V 核。
