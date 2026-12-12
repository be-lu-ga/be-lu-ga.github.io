---
title: MCUNet：在 320 KB 内存里做 ImageNet
description: 把神经架构搜索与推理引擎放进同一个内存预算内联合设计，在微控制器上实现 70.7% 的 ImageNet top-1 准确率。
type: paper-note
domain: research
authors: [Ji Lin, Wei-Ming Chen, Yujun Lin, John Cohn, Chuang Gan, Song Han]
venue: NeurIPS 2020
year: '2020'
tags: [TinyML, 神经架构搜索, 端侧推理]
status: growing
created: 2026-12-12
updated: 2026-12-12
related:
  - /knowledge/maps/embedded-systems-map
  - /projects/uicrm-embedded
  - /stm32/
  - /knowledge/topics/memory-and-address-space
---

# MCUNet

> 一句话定位：端侧 TinyML 的瓶颈不是参数量，而是**峰值内存**；MCUNet 让模型搜索和推理引擎共享同一个内存预算，在 320 KB SRAM、1 MB Flash 的微控制器上跑通 ImageNet 级分类。

<div class="paper-ref" aria-label="原始文献信息">
<p class="paper-ref-label">原始文献</p>
<dl class="paper-ref-list">
<div class="paper-ref-row"><dt>Original Paper</dt><dd>MCUNet: Tiny Deep Learning on IoT Devices</dd></div>
<div class="paper-ref-row"><dt>Authors</dt><dd>Ji Lin、Wei-Ming Chen、Yujun Lin、John Cohn、Chuang Gan、Song Han</dd></div>
<div class="paper-ref-row"><dt>Venue</dt><dd>NeurIPS 2020（Advances in Neural Information Processing Systems 33）</dd></div>
<div class="paper-ref-row"><dt>Year</dt><dd>2020</dd></div>
<div class="paper-ref-row"><dt>DOI / arXiv</dt><dd><a href="https://arxiv.org/abs/2007.10319" target="_blank" rel="noopener">arXiv:2007.10319</a></dd></div>
<div class="paper-ref-row"><dt>Figures</dt><dd>Figure 1（参数量下降但峰值内存不降）、Figure 2（TinyNAS 与 TinyEngine 联合设计）、Figure 4（TinyEngine 推理效率）。</dd></div>
<div class="paper-ref-row"><dt>Implementation</dt><dd>官方仓库（含 TinyNAS 与 TinyEngine）：<a href="https://github.com/mit-han-lab/mcunet" target="_blank" rel="noopener">mit-han-lab/mcunet</a>。</dd></div>
</dl>
</div>

## 核心问题与瓶颈

### 微控制器的三层约束

以论文使用的 STM32F746（Cortex-M7）为例：

| 资源 | 容量 | 含义 |
| --- | --- | --- |
| SRAM | 320 KB | 权重、激活、中间张量、栈全部共享 |
| Flash | 1 MB | 存放模型权重与代码 |
| 主频 | 216 MHz | 算力比 GPU 低数个数量级 |

与云端推理不同，MCU 上没有操作系统级内存管理、没有大容量 DRAM、没有多级缓存。一次卷积的**峰值激活**就可能超过全部 SRAM，于是“模型能放下”与“推理能跑完”是两件事。

### 现有方案为什么不合适

- **MobileNetV2 等手工网络**：按手机/云端假设设计，深度可分离卷积的中间张量在 MCU 上依然过大。
- **通用剪枝/量化**：只压权重，不控制峰值激活；推理时的 im2col 展开还会临时申请数倍内存。
- **分离式设计**：模型搜完再交给推理引擎，引擎的内存约束无法反馈给搜索，错过更优解。

## 关键机制与直觉推导

### 整体思路

```
        ┌──────────────┐         ┌──────────────┐
        │   TinyNAS    │  模型   │  TinyEngine  │
        │ 内存约束搜索 │ ──────▶ │ 分块推理引擎 │
        └──────┬───────┘         └──────┬───────┘
               │  峰值内存反馈             │
               └──────────────────────────┘
                     联合设计
```

两个组件共享同一个内存模型：搜索阶段用推理引擎的真实内存占用作为约束，引擎针对搜出的结构做特化。

### TinyNAS：两阶段搜索

1. **先找缩放规律**：在较大模型上搜索，得到分辨率、宽度、深度各自对精度/内存的影响趋势，避免直接在极小空间里盲目搜。
2. **再在内存预算内特化**：把搜索空间限制在“峰值内存 ≤ 320 KB”的可行域，用内存感知的评估函数排序。

关键点是**优化目标里直接包含峰值内存**，而不是先搜精度再裁剪。这样搜索会主动偏好“早下采样、少残差、通道窄但深”的结构。

### TinyEngine：为小内存重写推理

| 技术 | 做法 | 收益 |
| --- | --- | --- |
| 分块推理（patch-based） | 把输出切成小块，逐块计算，块间复用感受野重叠区 | 峰值激活只与块大小有关，与整层尺寸无关 |
| 原地深度卷积 | 深度卷积输入输出复用同一缓冲 | 省一份特征图 |
| NHWC + int8 | 通道维连续，定点运算 | 访存合并、无浮点开销 |
| 免 im2col | 直接按卷积窗访存，不展开矩阵 | 避免数倍临时内存 |
| 算子融合 | Conv+BN+ReLU 合并 | 减少中间张量与访存 |

分块推理是核心：一整层 $H \times W \times C$ 的激活放不下，就只算 $h \times w$ 的输出块，把所需输入块（含 halo 重叠）载入 SRAM。**峰值内存从“整层”降到“一块 + 一圈重叠”**。

### 一个内存估算

设块大小 $h \times w$、通道 $C$、卷积核 $k$，则单块输入约：

$$
M_{\text{patch}} \approx (h+k-1)(w+k-1)\,C \times \text{bytes}
$$

只要 $M_{\text{patch}}$ 小于 SRAM 预算，整层就能分块跑完。块越大，重叠区占比越小、效率越高，但内存也越大——这是一条明确的权衡曲线。

## 实验结论与边界

### 论文报告的结果

- 在 320 KB SRAM、1 MB Flash 约束下，ImageNet top-1 达到 **70.7%**。
- 同内存预算下，比 MobileNetV2 高约 **2.2 个百分点**，推理快约 **4.4 倍**。
- 在视觉唤醒词等下游任务上同样优于手工网络，说明收益来自联合设计而非单一数据集调参。

### 边界与局限

- **搜索成本**：每个目标设备都要跑一次 NAS，算力与时间开销不小；跨设备迁移需要重新约束。
- **静态形状**：分块与内存规划假设输入尺寸固定，动态分辨率会破坏预算。
- **量化敏感**：int8 在极小模型上掉点明显，需要量化感知训练。
- **精度天花板**：70.7% 与云端模型仍有明显差距，安全关键场景需配合级联或拒绝机制。
- **算子覆盖有限**：引擎只实现常用算子，新结构（如动态路由、稀疏注意力）无法直接受益。
- **内存模型近似**：编译器栈、DMA 描述符、中断现场也占 SRAM，实际可用预算通常小于标称值。

## 与本站知识网络的连接

- 系统全景：[嵌入式系统全景](/knowledge/maps/embedded-systems-map)——把 SRAM/Flash 约束放回时钟、总线与外设的整体视图。
- 工程落地：[UICRM-Embedded](/projects/uicrm-embedded)——真实工程里的分层、缓冲与实时性取舍。
- 硬件基础：[STM32 嵌入式](/stm32/)——存储器映射、DMA 与中断，决定分块推理的搬运方式。
- 存储层次：[内存与地址空间](/knowledge/topics/memory-and-address-space)——MCU 没有 MMU，链接脚本直接决定变量落在哪块 RAM。