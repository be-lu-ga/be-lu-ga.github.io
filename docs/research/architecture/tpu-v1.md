---
title: TPU v1：把推理做成一块脉动阵列
description: Google 第一代张量处理单元用 256×256 的 8 位 MAC 阵列与 28 MiB 片上存储，把神经网络推理从通用处理器的访存开销中解耦出来。
type: paper-note
domain: research
authors: [Norman P. Jouppi, Cliff Young, Nishant Patil, David Patterson 等]
venue: ISCA 2017
year: '2017'
tags: [TPU, 加速器, 脉动阵列]
status: growing
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/architecture/roofline
  - /research/architecture/golden-age-arch
  - /knowledge/maps/computer-organization-map
  - /projects/nand2tetris
---

# TPU v1 剖析

> 一句话定位：TPU v1 不是“更快的 CPU”，而是一块为推理定制的矩阵机器——用巨大的 MAC 阵列提供算力，用 28 MiB 片上存储把数据留在原地，用一条 CISC 指令流把整张计算图压进硬件。

<div class="paper-ref" aria-label="原始文献信息">
<p class="paper-ref-label">原始文献</p>
<dl class="paper-ref-list">
<div class="paper-ref-row"><dt>Original Paper</dt><dd>In-Datacenter Performance Analysis of a Tensor Processing Unit</dd></div>
<div class="paper-ref-row"><dt>Authors</dt><dd>Norman P. Jouppi、Cliff Young、Nishant Patil、David Patterson 等</dd></div>
<div class="paper-ref-row"><dt>Venue</dt><dd>ISCA 2017（第 44 届国际计算机体系结构年会）</dd></div>
<div class="paper-ref-row"><dt>Year</dt><dd>2017</dd></div>
<div class="paper-ref-row"><dt>DOI / arXiv</dt><dd><a href="https://doi.org/10.1145/3079856.3080246" target="_blank" rel="noopener">10.1145/3079856.3080246</a>；<a href="https://arxiv.org/abs/1704.04760" target="_blank" rel="noopener">arXiv:1704.04760</a></dd></div>
<div class="paper-ref-row"><dt>Figures</dt><dd>Figure 1（TPU 框图）、Figure 2（芯片版图）、Figure 4（脉动阵列数据流）、Figure 5（TPU roofline，脊点 1350 ops/byte）；本站数据流示意为据原文重绘。</dd></div>
<div class="paper-ref-row"><dt>Implementation</dt><dd>无官方开源硬件；代表性开源加速器复现为 <a href="https://github.com/apache/tvm-vta" target="_blank" rel="noopener">TVM VTA</a>（非论文官方实现）。</dd></div>
</dl>
</div>

## 核心问题与瓶颈

### 推理负载被通用性拖累

2015 年前后，数据中心里的神经网络推理大多跑在 CPU 或 GPU 上。两类通用处理器的面积与能耗有相当一部分花在推理用不到的地方：

- CPU：大缓存、乱序调度、分支预测、通用寄存器堆。
- GPU：为图形与通用并行设计，线程调度、寄存器文件、多级缓存仍然服务于“未知负载”。

推理的核心运算却极其规整：矩阵乘、卷积、激活。**规整的运算模式意味着可以用更简单的数据通路换更高的能效**。

### 带宽是真正的天花板

即便算力足够，推理也常被内存带宽卡住。用 [Roofline](/research/architecture/roofline) 的视角：

- 论文的 roofline 把一次 8 位 MAC 记作一次整数运算：700 MHz、65,536 个 MAC，峰值约 $46 \times 10^{12}$ ops/s，片外带宽约 $34$ GB/s；
- 脊点约为 $46 \times 10^{12} / 34 \times 10^{9} \approx 1350$ ops/byte（论文 Figure 5；若按一次 MAC 两次运算计，等价于约 2700 FLOP/byte）。

也就是说，每从 DRAM 取 1 字节，必须做约 1350 次乘加才能喂饱阵列。通用处理器的缓存层次无法稳定提供这个复用度，于是必须**把权重与中间结果留在片上**。

## 关键机制与直觉推导

### 整体结构

```
Host ──PCIe──▶ 指令队列
                 │
                 ▼
        ┌──────────────────┐
        │  Unified Buffer  │ 24 MiB（激活/中间结果）
        │  Accumulators    │  4 MiB（32-bit 部分和）
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐
        │ 256×256 MAC 阵列 │ 65,536 个 8-bit 乘加
        └────────┬─────────┘
                 ▼
              Activation（ReLU 等）
```

- **矩阵单元**：256×256 的 8 位乘法器阵列，每个时钟做 65,536 次乘加；输入 8 位、累加 32 位。
- **片上存储**：24 MiB 统一缓冲 + 4 MiB 累加器，合计 28 MiB，用来装激活、权重块与部分和。
- **控制**：主机通过 PCIe 下发指令，TPU 内部按 CISC 风格指令流执行，一条矩阵指令驱动整个阵列跑数百个周期。

### 脉动阵列为什么省

传统 SIMD 每条指令都要从寄存器堆取操作数；阵列越大，寄存器堆与连线开销越夸张。脉动阵列（systolic array）让数据在相邻 PE 之间**逐拍传递**：

```
      b0   b1   b2
a0 → [PE] [PE] [PE]
a1 → [PE] [PE] [PE]
a2 → [PE] [PE] [PE]
```

权重预先载入并驻留，激活从左侧流入、部分和向下流动。每个 PE 只与邻居通信，不需要全局寄存器堆与广播总线，**连线与能耗随阵列尺寸线性增长，而不是平方增长**。

### 计算强度怎么被拉高

一次 $256 \times 256$ 的矩阵乘，读入两个 $256 \times 256$ 的块（各 64 KiB），做 $256^3 \approx 1.67 \times 10^7$ 次乘加。计算强度约为：

$$
I \approx \frac{2 \times 256^3}{2 \times 256^2} = 256\ \text{ops/byte}
$$

这仍然低于脊点 1350，所以 TPU 进一步依赖**片上缓冲复用**：同一块权重服务多个 batch、同一块激活服务多个输出通道，把有效 $I$ 推到脊点以上。论文的关键结论也在这里——**加速器的收益来自“把数据搬得更少”，而不只是“算得更快”**。

### 与 CPU / GPU 的对比

| 维度 | CPU | GPU | TPU v1 |
| --- | --- | --- | --- |
| 设计目标 | 通用、低延迟 | 通用并行、图形与训练 | 推理专用 |
| 运算单元 | 少量宽 SIMD | 大量 SIMT 核 | 65,536 个 8-bit MAC |
| 数据复用 | 多级缓存 | 寄存器 + 共享内存 + 缓存 | 28 MiB 显式片上缓冲 |
| 控制方式 | 乱序、分支预测 | 线程束调度 | 主机下发 CISC 指令流 |
| 能效取向 | 灵活优先 | 吞吐优先 | 每瓦推理吞吐优先 |

## 实验结论与边界

### 论文报告的结果

- 对当时的推理负载，TPU 比同期 NVIDIA K80 GPU 快约 **15×–30×**。
- 每瓦性能（performance/Watt）约好 **30×–80×**。
- 覆盖 MLP、LSTM、CNN 等负载；性能优势在 batch 较大、矩阵形状规整时最明显。

### 边界与局限

- **只做推理**：int8 前向，不支持训练；精度与量化策略需在外部完成。
- **形状与静态图**：阵列按 256 的块工作，形状不规整时填充浪费；动态控制流不友好。
- **依赖大 batch**：batch 太小，权重加载与流水启动开销摊不薄。
- **稀疏与不规则运算不占优**：脉动阵列假设稠密矩阵。
- **编程模型受限**：需要编译器把计算图切块、排布到片上缓冲，生态门槛高。
- **不是通用替代**：控制密集、分支密集的负载仍应留在 CPU/GPU。

## 与本站知识网络的连接

- 量化尺子：[Roofline 模型](/research/architecture/roofline)——脊点计算正是本文的核心论证工具。
- 宏观背景：[体系结构的黄金时代](/research/architecture/golden-age-arch)——TPU 是 DSA 论证的代表案例。
- 计算机组成：[计算机组成与运行原理](/knowledge/maps/computer-organization-map)——对照流水线、存储层次与数据通路理解“专用”意味着什么。
- 亲手搭硬件：[Nand2Tetris](/projects/nand2tetris) 从 ALU 到 CPU；[Learn-FPGA](/projects/learn-fpga) 用 Verilog 描述数据通路。
