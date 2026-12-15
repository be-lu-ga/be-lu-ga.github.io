---
title: Transformer：用注意力替换循环
description: 完全基于自注意力的序列模型，把任意两位置间的最长依赖路径压缩为常数，代价是序列长度的平方复杂度。
type: paper-note
domain: research
authors: [Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit 等]
venue: NeurIPS 2017
year: '2017'
tags: [注意力, 序列建模, 并行]
status: growing
created: 2026-12-12
updated: 2026-12-15
related:
  - /research/ai-core/resnet
  - /research/ai-core/flash-attention
  - /projects/micrograd
  - /learn/linear-algebra/
---

# Transformer

> 一句话定位：把序列建模从“逐时间步递推”改成“一次性全对全加权”，换来训练并行度与常数级依赖路径，付出的是 $O(n^2)$ 的代价。

<div class="paper-ref" aria-label="原始文献信息">
<p class="paper-ref-label">原始文献</p>
<dl class="paper-ref-list">
<div class="paper-ref-row"><dt>Original Paper</dt><dd>Attention Is All You Need</dd></div>
<div class="paper-ref-row"><dt>Authors</dt><dd>Ashish Vaswani、Noam Shazeer、Niki Parmar、Jakob Uszkoreit 等</dd></div>
<div class="paper-ref-row"><dt>Venue</dt><dd>NeurIPS 2017（Advances in Neural Information Processing Systems 30）</dd></div>
<div class="paper-ref-row"><dt>Year</dt><dd>2017</dd></div>
<div class="paper-ref-row"><dt>DOI / arXiv</dt><dd><a href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noopener">arXiv:1706.03762</a>（NeurIPS 官方未单独分配 DOI）</dd></div>
<div class="paper-ref-row"><dt>Figures</dt><dd>Figure 1（编码器—解码器整体架构）、Figure 2（缩放点积注意力与多头注意力）。</dd></div>
<div class="paper-ref-row"><dt>Implementation</dt><dd>官方 Tensor2Tensor 实现：<a href="https://github.com/tensorflow/tensor2tensor" target="_blank" rel="noopener">tensorflow/tensor2tensor</a>。</dd></div>
</dl>
</div>

## 核心问题与瓶颈

### 循环网络的三个硬伤

在 Transformer 之前，序列任务的主流是 RNN / LSTM / GRU。它们有三个结构性限制：

1. **串行依赖**：第 $t$ 步必须等第 $t-1$ 步算完，训练时无法在时间维并行。
2. **长程路径长**：相距 $n$ 的两个位置，信息要经过 $O(n)$ 次变换，梯度与信息都易衰减。
3. **固定容量状态**：所有历史被压进一个隐状态向量，长序列信息瓶颈明显。

卷积网络能并行，但感受野随层数线性增长，任意两位置的最短路径是 $O(\log_k n)$。

### 目标

既要并行，又要短路径。注意力机制天然满足：任意两位置直接计算相关性，路径长度为 1。

## 关键机制与直觉推导

### 缩放点积注意力

把输入线性投影成查询、键、值三组向量：

$$
Q = XW^Q,\quad K = XW^K,\quad V = XW^V
$$

注意力输出为：

$$
\text{Attention}(Q,K,V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

直觉：

- $QK^\top$ 给出每个位置与所有位置的相似度分数；
- 除以 $\sqrt{d_k}$ 控制点积方差，避免 softmax 进入饱和区导致梯度消失；
- softmax 归一化成权重，再对 $V$ 加权求和——**每个输出位置都是全序列的加权平均**。

### 多头

把 $d_{\text{model}}$ 维切成 $h$ 个子空间，各自做注意力再拼接：

$$
\text{MultiHead}(X) = \text{Concat}(\text{head}_1,\dots,\text{head}_h)W^O
$$

不同头可以关注不同关系（局部、句法、指代），这比单一注意力更稳。

### 一个子层的数据流

```
x ──▶ LayerNorm ──▶ 多头自注意力 ──▶ (+) ──▶ LayerNorm ──▶ FFN ──▶ (+) ──▶ y
│                                      ▲                        ▲
└──────────────────────────────────────┴────────────────────────┘
                 残差短路（与 ResNet 同源）
```

- **位置编码**：注意力本身对顺序无感，必须注入位置信息。原论文用正弦函数：

$$
PE_{(pos,2i)} = \sin\!\left(\frac{pos}{10000^{2i/d}}\right),\quad
PE_{(pos,2i+1)} = \cos\!\left(\frac{pos}{10000^{2i/d}}\right)
$$

- **掩码**：解码器用上三角掩码，阻止位置 $t$ 看到未来。

### 复杂度对比

| 层类型 | 每层复杂度 | 最长路径 | 并行度 |
| --- | --- | --- | --- |
| 自注意力 | $O(n^2 d)$ | $O(1)$ | 全序列并行 |
| 循环 | $O(n d^2)$ | $O(n)$ | 时间步串行 |
| 卷积 | $O(k n d^2)$ | $O(\log_k n)$ | 并行 |

当 $n < d$ 时自注意力更便宜；$n$ 很大时平方项成为主导——这正是 [FlashAttention](/research/ai-core/flash-attention) 要处理的瓶颈。

## 实验结论与边界

### 论文报告的结果

- WMT 2014 英德翻译 **28.4 BLEU**，比此前最好结果高约 2 BLEU；英法 **41.8 BLEU**。
- 大模型在 8 块 P100 上训练约 3.5 天；base 模型约 12 小时——训练成本远低于同期的循环架构。
- 在英语句法分析等任务上也有竞争力，说明结构不只适用于翻译。

### 边界与局限

- **平方复杂度**：序列翻倍，注意力矩阵变四倍，显存与算力同时吃紧。
- **无内置归纳偏置**：不像卷积自带局部性、平移不变性，需要更多数据或更强正则。
- **位置编码外推弱**：原始正弦编码在超出训练长度时表现下降，后续才有旋转位置编码等改进。
- **可解释性有限**：注意力权重不等于因果解释，不能直接当“模型在看哪里”的证据。
- **推理仍是自回归**：生成阶段逐 token 解码，延迟受限于串行采样。

## 与本站知识网络的连接

- 反向传播与自动微分：[micrograd](/projects/micrograd)——注意力里的 softmax、矩阵乘都能拆成基本算子求导。
- 从零实现：[AI from First Principles](/projects/ai-from-first-principles)——用张量搭一个最小注意力块。
- 结构对照：[ResNet](/research/ai-core/resnet)——残差短路在 Transformer 中同样是训练深层堆叠的关键。
- 性能瓶颈：[FlashAttention](/research/ai-core/flash-attention)——把 $O(n^2)$ 的显存访问从 HBM 拉回片上。
- 数学基础：[线性代数复习](/learn/linear-algebra/)——$QK^\top$ 打分、按权重汇总 $V$ 与多头投影，都是矩阵乘法、分块运算与线性变换的连续应用。
