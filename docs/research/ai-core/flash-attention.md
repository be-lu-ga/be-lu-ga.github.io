---
title: FlashAttention：不减少计算，只减少搬运
description: 通过分块与在线 softmax 把注意力计算留在片上 SRAM，避免把 N×N 矩阵写回 HBM，实现精确注意力的显著加速。
type: paper-note
domain: research
authors: [Tri Dao, Daniel Y. Fu, Stefano Ermon, Atri Rudra, Christopher Ré]
venue: NeurIPS 2022
year: '2022'
tags: [注意力, 显存, IO 优化]
status: growing
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/ai-core/transformer
  - /research/architecture/roofline
  - /knowledge/topics/memory-and-address-space
---

# FlashAttention

> 一句话定位：标准注意力把 $N \times N$ 的分数矩阵写进 HBM 再读回来，真正贵的不是浮点运算而是数据搬运；FlashAttention 用分块和在线 softmax 把整个计算压在 SRAM 里完成。

<div class="paper-ref" aria-label="原始文献信息">
<p class="paper-ref-label">原始文献</p>
<dl class="paper-ref-list">
<div class="paper-ref-row"><dt>Original Paper</dt><dd>FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness</dd></div>
<div class="paper-ref-row"><dt>Authors</dt><dd>Tri Dao、Daniel Y. Fu、Stefano Ermon、Atri Rudra、Christopher Ré</dd></div>
<div class="paper-ref-row"><dt>Venue</dt><dd>NeurIPS 2022（Advances in Neural Information Processing Systems 35）</dd></div>
<div class="paper-ref-row"><dt>Year</dt><dd>2022</dd></div>
<div class="paper-ref-row"><dt>DOI / arXiv</dt><dd><a href="https://arxiv.org/abs/2205.14135" target="_blank" rel="noopener">arXiv:2205.14135</a></dd></div>
<div class="paper-ref-row"><dt>Figures</dt><dd>Figure 1（分块计算与 HBM 访问对比）、Figure 2（前向与反向运行时间）。</dd></div>
<div class="paper-ref-row"><dt>Implementation</dt><dd>官方 CUDA 实现：<a href="https://github.com/Dao-AILab/flash-attention" target="_blank" rel="noopener">Dao-AILab/flash-attention</a>。</dd></div>
</dl>
</div>

## 核心问题与瓶颈

### 注意力的真实成本

[Transformer](/research/ai-core/transformer) 的注意力需要：

$$
S = QK^\top,\qquad P = \text{softmax}(S),\qquad O = PV
$$

注意 $S$ 与 $P$ 都是 $N \times N$。标准实现（如早期 PyTorch）会把它们物化到 HBM，产生三类开销：

1. **显存占用**：$O(N^2)$，序列一长就 OOM。
2. **HBM 读写**：$S$、$P$ 各写一次、读多次，总访问量远超 $O(Nd)$ 的输入输出。
3. **kernel 启动与中间张量**：softmax、mask、dropout 各自成 kernel，反复往返。

用 [Roofline](/research/architecture/roofline) 的语言：注意力在长序列、小 head 维度时落在**带宽受限区**，FLOPs 并不是唯一瓶颈。

### 一个被忽略的事实

GPU 的 SRAM（共享内存/寄存器）带宽比 HBM 高一个数量级以上，容量却只有几十到几百 KB。标准实现把所有中间结果都放在 HBM，等于主动放弃了这块最快的存储。

## 关键机制与直觉推导

### 分块计算

把 $Q$ 切成行块、$K/V$ 切成列块，每次只把一个 $Q$ 块与一个 $K/V$ 块载入 SRAM：

```
for each Q-block (size Bq):
    load Q_i into SRAM
    for each K/V-block (size Bk):
        load K_j, V_j into SRAM
        compute S_ij = Q_i K_j^T        # 只在 SRAM 中
        update running max / sum        # 在线 softmax
        accumulate O_i += P_ij V_j
    write O_i back to HBM once
```

$S_{ij}$ 与 $P_{ij}$ 从不落回 HBM，HBM 访问量从 $O(N^2)$ 降到接近 $O(Nd)$ 的量级（以块数计为 $O(N^2 d^2 / M)$，$M$ 为 SRAM 容量）。

### 在线 softmax

难点在于：softmax 需要全行最大值与归一化因子，而分块时只能看到一部分列。解法是维护运行中的统计量：

$$
m_i^{(j)} = \max\left(m_i^{(j-1)},\ \max_k S_{ik}^{(j)}\right)
$$

$$
\ell_i^{(j)} = e^{m_i^{(j-1)}-m_i^{(j)}}\,\ell_i^{(j-1)} + \sum_k e^{S_{ik}^{(j)}-m_i^{(j)}}
$$

每当最大值更新，就把已累积的输出按指数比例缩放。这样只需一遍扫描即可得到与整行 softmax 完全一致的结果——**数值上精确，不是近似**。

### 反向传播用重算换显存

标准反向需要保存 $P$（$O(N^2)$）。FlashAttention 在反向时用 SRAM 中的 $Q,K,V$ 块**重新计算** $S$ 与 $P$，只保存 $O(N)$ 的统计量（$m$、$\ell$）。这多花了一些 FLOPs，但把显存从平方级降到线性级，且省下的 HBM 流量远大于重算成本。

### 与标准实现的对比

| 维度 | 标准注意力 | FlashAttention |
| --- | --- | --- |
| $N\times N$ 矩阵 | 写入 HBM | 只在 SRAM 中存在 |
| HBM 访问 | $O(N^2)$ | $O(N^2d^2/M)$ |
| 显存 | $O(N^2)$ | $O(N)$ |
| 数值结果 | 精确 | 精确（在线 softmax） |
| 反向 | 存 $P$ | 重算 $P$ |
| 额外代价 | — | 重算 FLOPs、手写 kernel |

## 实验结论与边界

### 论文报告的结果

- 在 BERT-large、GPT-2 等模型上取得约 **2×–4×** 的端到端训练加速，显存下降约 **5×–20×**。
- 可训练序列长度从 1K 扩展到 **16K** 量级，并在长程任务上把此前接近随机的基线显著提升。
- 加速在序列越长、head 维度越小、越接近带宽受限时越明显。

### 边界与局限

- **复杂度不变**：仍是 $O(N^2)$ 计算与 $O(N^2)$ 的片上工作量，只是搬运变少；序列极长时算力仍是墙。
- **kernel 专用**：针对 head 维度、dtype、GPU 架构做了特化，换硬件或换形状需要重新调优。
- **重算有代价**：FLOPs 增加，在计算受限场景收益会被抵消。
- **不是稀疏/线性注意力**：它保持精确注意力，不改变模型表达能力，也不解决“注意力是否必要”的问题。
- **工程门槛**：需要 CUDA/Triton 级实现，普通使用者主要通过框架集成受益。

## 与本站知识网络的连接

- 量化视角：[Roofline 模型](/research/architecture/roofline)——先判断负载落在哪个屋顶，再决定优化搬运还是优化计算。
- 存储层次：[内存与地址空间](/knowledge/topics/memory-and-address-space)——SRAM 与 HBM 的容量/带宽差异是全部收益的来源。
- 上游结构：[Transformer](/research/ai-core/transformer)——注意力的 $O(N^2)$ 复杂度在这里第一次被当作工程瓶颈正面处理。