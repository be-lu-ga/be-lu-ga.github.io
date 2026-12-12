---
title: ResNet：用残差连接让深度重新变得可优化
description: 深层普通网络出现“退化”而非过拟合，ResNet 用恒等短路把拟合目标改为残差，使上百层网络可稳定训练。
type: paper-note
domain: research
authors: [Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun]
venue: CVPR 2016
year: '2016'
tags: [卷积网络, 残差, 优化]
status: growing
created: 2026-12-12
updated: 2026-12-12
related:
  - /research/ai-core/transformer
  - /projects/ai-from-first-principles
  - /projects/micrograd
---

# ResNet

> 一句话定位：加深网络变差，不是过拟合，而是优化变难；把“学目标映射”改成“学目标与输入的差”，一条恒等短路就恢复了可训练性。

<div class="paper-ref" aria-label="原始文献信息">
<p class="paper-ref-label">原始文献</p>
<dl class="paper-ref-list">
<div class="paper-ref-row"><dt>Original Paper</dt><dd>Deep Residual Learning for Image Recognition</dd></div>
<div class="paper-ref-row"><dt>Authors</dt><dd>Kaiming He、Xiangyu Zhang、Shaoqing Ren、Jian Sun</dd></div>
<div class="paper-ref-row"><dt>Venue</dt><dd>CVPR 2016（IEEE 计算机视觉与模式识别会议）</dd></div>
<div class="paper-ref-row"><dt>Year</dt><dd>2016</dd></div>
<div class="paper-ref-row"><dt>DOI / arXiv</dt><dd><a href="https://doi.org/10.1109/CVPR.2016.90" target="_blank" rel="noopener">10.1109/CVPR.2016.90</a>；<a href="https://arxiv.org/abs/1512.03385" target="_blank" rel="noopener">arXiv:1512.03385</a></dd></div>
<div class="paper-ref-row"><dt>Figures</dt><dd>Figure 2（残差块）与 Figure 4（ImageNet 训练误差）；CVPR 正式版与 arXiv 版图号略有差异，此处按 arXiv:1512.03385 标注。</dd></div>
<div class="paper-ref-row"><dt>Implementation</dt><dd>作者官方 Caffe 实现：<a href="https://github.com/KaimingHe/deep-residual-networks" target="_blank" rel="noopener">KaimingHe/deep-residual-networks</a>。</dd></div>
</dl>
</div>

## 核心问题与瓶颈

### 退化问题

论文的出发点是反直觉的实验结果：把普通卷积网络从 20 层加深到 56 层，**训练误差反而更高**。

- 如果是过拟合，训练误差应更低、验证误差更高；这里训练误差本身就升了。
- 如果是梯度消失，BatchNorm 已让前向/反向信号保持健康，但退化依旧。

所以问题出在**优化难度**：让一堆非线性层去逼近恒等映射，比让它们逼近零映射更难。而一个更深的网络，理论上至少可以通过“多余层学成恒等”而不差于浅层网络——实际却做不到。

### 为什么“学恒等”很难

设目标映射为 $\mathcal{H}(x)$。一层层堆叠的卷积要精确学出 $\mathcal{H}(x)=x$，需要所有权重与偏置协同到特定值，这在有限精度与非凸优化下很脆弱。深度越大，这种协同越难。

## 关键机制与直觉推导

### 残差学习

不让堆叠层直接拟合 $\mathcal{H}(x)$，而让它们拟合残差：

$$
\mathcal{F}(x) = \mathcal{H}(x) - x
$$

于是原映射变为：

$$
y = \mathcal{F}(x,\{W_i\}) + x
$$

若最优解接近恒等，网络只需把 $\mathcal{F}$ 压到 0——把权重推向 0 比协同逼近恒等容易得多。

### 短路连接

- $x$ 与 $\mathcal{F}(x)$ 维度一致时，直接逐元素相加，**不增加参数、不增加乘法**。
- 维度不一致时（通道数变化或下采样），用 $1\times1$ 卷积做线性投影：$y = \mathcal{F}(x) + W_s x$。

反向传播时，梯度可以沿短路直接回传：

$$
\frac{\partial \mathcal{L}}{\partial x} = \frac{\partial \mathcal{L}}{\partial y}\left(1 + \frac{\partial \mathcal{F}}{\partial x}\right)
$$

括号里的常数 1 提供了一条“无障碍”的梯度通道，缓解了深层链式相乘导致的衰减。

### 瓶颈结构

为控制深层网络的计算量，ResNet-50/101/152 使用 bottleneck 块：

```
输入 (256ch)
  │
  ├─ 1×1, 64   ── 降维
  ├─ 3×3, 64   ── 空间卷积
  ├─ 1×1, 256  ── 升维
  │
  └─(+ identity)─▶ 输出 (256ch)
```

三层里只有中间一层做空间卷积，参数量与 FLOPs 大幅下降，深度才能继续加。

### 与普通网络的对比

| 维度 | 普通深层网络 | ResNet |
| --- | --- | --- |
| 拟合目标 | $\mathcal{H}(x)$ | $\mathcal{F}(x)=\mathcal{H}(x)-x$ |
| 恒等映射的实现 | 需多层协同逼近 | 权重趋零即可 |
| 梯度通道 | 逐层链式相乘 | 短路提供常数项 |
| 额外参数 | 无 | 无（维度一致时） |
| 深度上限 | 数十层即退化 | 上百至上千层 |

## 实验结论与边界

### 论文报告的结果

- ImageNet 上，ResNet-152 单模型 top-5 错误率 **4.49%**，集成后 **3.57%**，取得 ILSVRC 2015 分类冠军。
- 在 COCO 检测与分割任务上同样领先，说明残差块是通用骨干而非分类专用技巧。
- CIFAR-10 上训练了 110 层残差网络；继续加到 1202 层时训练误差仍下降，但测试误差变差——**退化被解决后，过拟合重新成为约束**。

### 边界与局限

- **不免费的深度**：显存与计算随深度线性增长，训练成本高。
- **残差不是万能**：它改善的是优化路径，不改变表达能力上限；数据不足时更深仍会过拟合。
- **结构敏感**：短路放在激活前还是激活后（pre-activation）会影响效果，后续 ResNet v2 才把这点讲清楚。
- **依赖归一化**：原始配方与 BatchNorm 强绑定，小 batch 场景需要调整。

## 与本站知识网络的连接

- 反向传播与计算图：[micrograd](/projects/micrograd)——手写标量自动微分，直观看清“梯度沿短路回传”。
- 从零实现：[AI from First Principles](/projects/ai-from-first-principles)——卷积、池化与残差块的张量实现。
- 后续演化：[Transformer](/research/ai-core/transformer) 每个子层同样采用“子层输出 + 输入”的残差结构，思想一脉相承。