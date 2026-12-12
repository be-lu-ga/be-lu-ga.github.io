---
title: Roofline 模型：把性能上限画成一张图
description: 用计算强度把算力屋顶与带宽屋顶放在同一张图上，判断 kernel 是计算受限还是访存受限，并给出优化方向。
type: paper-note
domain: research
authors: [Samuel Williams, Andrew Waterman, David Patterson]
venue: Communications of the ACM（SC 2008 扩展版）
year: '2009'
tags: [性能模型, 访存, 优化]
status: growing
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/architecture/tpu-v1
  - /research/ai-core/flash-attention
  - /knowledge/topics/memory-and-address-space
  - /knowledge/topics/communication-and-buffers
---

# Roofline 模型

> 一句话定位：不要用一个峰值 FLOPS 数字评价程序，而要看它“每搬一个字节能做多少次运算”——Roofline 把算力上限和带宽上限画在同一张图上，直接指出瓶颈在哪里。

<div class="paper-ref" aria-label="原始文献信息">
<p class="paper-ref-label">原始文献</p>
<dl class="paper-ref-list">
<div class="paper-ref-row"><dt>Original Paper</dt><dd>Roofline: An Insightful Visual Performance Model for Multicore Architectures</dd></div>
<div class="paper-ref-row"><dt>Authors</dt><dd>Samuel Williams、Andrew Waterman、David Patterson</dd></div>
<div class="paper-ref-row"><dt>Venue</dt><dd>Communications of the ACM, Vol. 52, No. 4, pp. 65–76</dd></div>
<div class="paper-ref-row"><dt>Year</dt><dd>2009</dd></div>
<div class="paper-ref-row"><dt>DOI / arXiv</dt><dd><a href="https://doi.org/10.1145/1498765.1498785" target="_blank" rel="noopener">10.1145/1498765.1498785</a></dd></div>
<div class="paper-ref-row"><dt>Figures</dt><dd>Figure 1a–1b（Roofline 模型示意与处理器实例）；本站的屋顶图与脊点推导据原文重绘，未复制原图。</dd></div>
<div class="paper-ref-row"><dt>Implementation</dt><dd>论文无官方代码；<a href="https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html" target="_blank" rel="noopener">NVIDIA Nsight Compute Profiling Guide</a> 提供可操作的 Roofline 分析流程。</dd></div>
</dl>
</div>

## 核心问题与瓶颈

### 峰值指标会骗人

厂商公布的峰值 FLOPS 只在“数据已经在寄存器里、且指令完美填满流水线”时成立。真实 kernel 往往大部分时间在等数据：从 DRAM 到缓存、从缓存到寄存器。于是出现两种常见误判：

- 程序只跑到峰值的一小部分，就被判定为“实现太差”，但实际瓶颈是带宽。
- 一味增加并行度或指令级优化，性能却不动，因为屋顶根本不是算力。

### 优化缺少方向感

没有模型时，优化靠试：换循环顺序、加缓存分块、上 SIMD。Roofline 的价值是先把问题分类，再给出该类问题的可行上限，让“还差多少”变成可计算的量。

## 关键机制与直觉推导

### 两个屋顶

设：

- $\pi$：平台可持续的峰值浮点性能（FLOP/s）
- $\beta$：可持续的内存带宽（Byte/s）
- $I = F / B$：计算强度（每字节内存流量对应的浮点运算数，FLOP/Byte）

则可达性能的上界为：

$$
P = \min(\pi,\ \beta \cdot I)
$$

两条线在图上相交，交点就是**脊点**（ridge point）：

$$
I_{\text{ridge}} = \frac{\pi}{\beta}
$$

- $I < I_{\text{ridge}}$：落在斜线段，性能 $=\beta I$，**带宽受限**。加算力没用，减少字节数或提高复用才有用。
- $I > I_{\text{ridge}}$：落在水平段，性能 $=\pi$，**计算受限**。这时才值得做向量化、专用指令、更高并行度。

### 一张示意

```
性能
  ▲
π │        ┌──────────────── 计算受限
  │       /
  │      /  ← 斜率 = β
  │     /
  │    /
  └────┴────────────────────▶ 计算强度 I
     I_ridge
```

### 三条优化路径

| 方向 | 做法 | 对图的影响 |
| --- | --- | --- |
| 提高计算强度 $I$ | 循环分块、算子融合、片上复用、寄存器阻塞 | 点向右移，脱离带宽屋顶 |
| 提高有效带宽 $\beta$ | 合并访存、对齐、预取、减少写分配 | 斜线变陡，脊点左移 |
| 提高峰值 $\pi$ | 向量化、FMA、专用矩阵指令 | 水平线抬高 |

真实机器还有**多层屋顶**：不同指令端口（如只走 FMA 与走 load/store 的差异）、不同存储层（L1 / L2 / DRAM 各自的带宽）。所以一张 Roofline 常常画多条线，取最紧的那条作为实际上限。

### 例题：为什么矩阵乘要分块

朴素矩阵乘每做一次乘加，平均要从内存取两个操作数。分块后，一个块在被换出前被复用 $O(\sqrt{M})$ 次，计算强度随块尺寸上升。把工作集压进缓存，点就移到脊点右侧——这正是 [FlashAttention](/research/ai-core/flash-attention) 在同一逻辑下的不同层次实现。

## 实验结论与边界

### 论文的结论

- 在多种多核平台上，Roofline 能解释现有 kernel 的性能位置，并预测优化后的上限。
- 对未优化 kernel，模型指出的差距可以通过分块、软件预取、SIMD 等手段收窄；对已经贴着屋顶的 kernel，继续调优收益有限。

### 边界与局限

- **只给上界，不给时间**：它不预测实际耗时，也不建模启动开销、流水线气泡、同步与调度。
- **稳态假设**：假设访存与计算可重叠、带宽可持续；短 kernel 或强突发访问会偏离。
- **忽略延迟与冲突**：缓存冲突、DRAM 行冲突、NUMA 远端访问都会让实际斜线低于 $\beta$。
- **对不规则负载解释力弱**：稀疏、控制密集、分支多的 kernel 难以用一个 $I$ 概括，需要分阶段建模。
- **多屋顶要人挑**：模型本身不告诉你该看哪条线，选错约束会得出错误结论。

## 与本站知识网络的连接

- 存储层次与地址：[内存与地址空间](/knowledge/topics/memory-and-address-space)——Roofline 的 $\beta$ 是这套层次的综合结果。
- 数据搬运：[通信与缓冲区](/knowledge/topics/communication-and-buffers)——从“搬多少字节”而不是“算多少次”审视流水线。
- 案例：[TPU v1](/research/architecture/tpu-v1) 用 256×256 阵列把脊点推到极高，再用片上缓冲把常见算子留在计算受限区。
- 反向案例：[FlashAttention](/research/ai-core/flash-attention) 不减少浮点运算，而是减少 HBM 字节数，从而在 Roofline 上整体左移负载点。
