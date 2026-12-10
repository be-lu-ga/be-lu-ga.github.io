---
type: project
domain: learn
status: seedling
description: 从单个神经元写到 tiny GPT 与扩散模型：28 课 + 14 个可运行项目，每个结论都有测试代码支撑，配套 Docusaurus 课程站。
tags: [开源项目, 深度学习, Transformer, 从零实现, 课程]
related:
  - /projects/micrograd
  - /c/notes/ch03
source: https://github.com/Isfhan/ai-from-first-principles
references:
  - https://github.com/Isfhan/ai-from-first-principles
  - https://github.com/Isfhan/ai-from-first-principles/tree/main/aifp
created: 2026-12-10
updated: 2026-12-10
---

# 项目：AI from First Principles

> **一句话定位**：不是「调 API 教程」，而是把神经网络、注意力、GPT、扩散模型逐个用 NumPy/原生 Python 写出来——每个结论都对应一段被测试覆盖的代码。

## 1. 基本信息

| 项目 | 说明 |
| --- | --- |
| 仓库 | [Isfhan/ai-from-first-principles](https://github.com/Isfhan/ai-from-first-principles) |
| 形态 | 课程站（Docusaurus）+ pip 包（`aifp/`）+ Notebook + 测试 |
| 语言 | Python 3.11+；站点构建用 Bun |
| License | MIT（© 2026 AI From First Principles contributors） |
| 规模 | 约 1.1 MB、新项目（2026-12-06 最后推送；2026-12-10 核验） |
| 难度 | ★★★（会 Python 即可入门；28 课全跟完需要持续投入） |
| 学习状态 | 计划中（2026-12-10 建档，尚未开始） |

## 2. 项目解决的问题

AI 学习的两极都不理想：一边是「会调 `model.fit()` 但不知道梯度从哪来」，另一边是论文公式与代码对不上。本项目的做法是**三层递进 + 全程可运行**：

1. **神经网络层**：单个神经元 → 反向传播 → 训练循环 → 卷积；
2. **LLM 层**：tokenizer → 注意力 → Transformer → 约 1M 参数 tiny GPT（几分钟可训）；
3. **多模态/扩散层**：CLIP 式对比学习、扩散模型、小型多模态模型。

官方 README 的承诺是「every claim backed by tested code」——这句话比任何目录都更能说明它的定位：**可验证，而不是可信**。

## 3. 架构与目录结构

```text
ai-from-first-principles/
├── website/        # Docusaurus 课程站：docs/ 下的 MDX 课程（28 课）
├── aifp/           # 可安装的 Python 包（各模块的实现）
│   ├── foundations/        # 张量、损失、优化器
│   ├── neural_networks/    # 层、网络、训练循环
│   ├── tokenizer/          # 分词
│   ├── attention/          # 缩放点积注意力、多头
│   ├── transformer/        # 块与模型
│   ├── tiny_llm/           # 小 GPT 训练脚本
│   └── diffusion/ multimodal/ vision/
├── notebooks/      # 配套 Notebook（每课可交互）
├── datasets/       # 数据
├── tests/          # pytest：公式/实现的行为测试
├── scripts/        # 训练/评估入口
├── checkpoints/    # 训练产物（不入库）
└── research/       # 进阶材料
```

**分层**：`aifp/` 是「可 import 的实现」，`website/docs/` 是「讲解」，`notebooks/` 是「动手」，`tests/` 是「正确性锚点」。四者一一对应是本项目最值得学的工程组织。

## 4. 关键机制

### 4.1 从标量到批量的梯度

`aifp/neural_networks/network.py` 的 `Layer` 用矩阵运算实现一层全连接：

- 初始化：`W = rng.normal(0, sqrt(2/n_inputs), (n_inputs, n_outputs))`，`b = zeros`；
- 前向：`x @ W + b`，再过激活函数；
- 反向：`grad_weights = x.T @ grad_pre`、`grad_bias = grad_pre.sum(axis=0)`、`grad_input = grad_pre @ W.T`。

**这三行就是反向传播的全部**。对照 [micrograd](/projects/micrograd) 的标量闭包版本，能看清「向量化」只是把逐元素循环换成矩阵乘，链式法则没变。

### 4.2 注意力：先写 25 行，再谈多头

`aifp/attention/self_attention.py` 的 `scaled_dot_product_attention`：

1. `scores = Q @ K.T / sqrt(d_k)`；
2. 用 `np.triu(ones, k=1)` 生成因果掩码，掩码位置置 `-inf`；
3. `softmax` 后 `@ V`；
4. 返回 `(output, weights)`——**权重单独返回**，供可视化与调试。

因果掩码保证「第 t 个 token 只能看 0..t」，这是 GPT 与 BERT 的分水岭。

### 4.3 tiny GPT：预训练但不复刻原图

`aifp/tiny_llm/model.py` 的 `CausalSelfAttention` 用一个 `qkv_proj = Linear(embed_dim, 3*embed_dim)` 一次算出 Q/K/V，再用 `out_proj` 投影输出；`causal_mask` 注册为 buffer。文件头注释明确说明：**故意采用 pre-norm + GELU**（与 2017 原论文的 post-norm + ReLU 不同），并在 README/课程里解释原因。

`aifp/tiny_llm/train.py` 是完整训练入口：默认 `batch-size 16`、`context-length 64`、`max-steps 300`、`lr 3e-4`、`vocab-size 300`，`--text` 可换自有语料，checkpoint 存 `checkpoints/tiny_llm.pt`。

## 5. 源码导读

### 5.1 `aifp/neural_networks/network.py`

- `class Layer(n_inputs, n_outputs, activation, rng)`；
- `forward` / `gradients` / `backward` 三段式；
- 阅读要点：**先用一个 2→2 的极小例子手算梯度**，再对照代码；否则矩阵转置很容易看晕。

### 5.2 `aifp/attention/self_attention.py`

- `causal_mask` 与 `scaled_dot_product_attention`；
- `class SelfAttention` 持有 `W_query/W_key/W_value`；
- 阅读要点：注意 `-inf` 的位置——放在 softmax **之前**；以及 `sqrt(d_k)` 缩放为什么必要（否则点积随维度增大，softmax 饱和）。

### 5.3 `aifp/tiny_llm/train.py`

- argparse 参数、数据加载、训练循环、checkpoint 保存；
- 阅读要点：`MIN_CHARACTERS = 5000` 与 `GOOD_CHARACTERS = 200000` 是「语料够不够」的经验阈值；`--max-steps 300` 是「几分钟出结果」的默认值，不是收敛值。

### 5.4 `aifp/tiny_llm/model.py`

- `CausalSelfAttention`：QKV 合并投影 + 因果掩码 + 输出投影；
- 块结构：pre-norm → attention → 残差；pre-norm → MLP（GELU）→ 残差；
- 阅读要点：**残差与 LayerNorm 的位置**决定训练稳定性；对照本站 [C 语言 ch03 数值类型](/c/notes/ch03) 的 float/double 精度，能理解为什么小模型也要注意数值稳定性。

### 5.5 `website/docs/`（28 课）与 `tests/`

- 课程按模块组织，每课配 Notebook 与测试；
- 阅读要点：**先读 tests 再读实现**——测试名往往就是「这一课要证明的结论」。

## 6. 学习路径

**前置**：Python（类、NumPy 基础）；一点点微积分与线代（不要求，但会加速）；[C 语言 ch03 数值类型与运算](/c/notes/ch03) 帮助理解浮点精度与溢出。

**推荐路径**：

1. **跑通环境**：`pip install -e .` → `pytest` 全绿，确认测试基线；
2. **按模块推进**：neural_networks → attention → transformer → tiny_llm，每模块都「先读测试 → 跑 Notebook → 关掉源码重写关键函数」；
3. **先小后大**：tiny GPT 用默认参数训 300 步，观察 loss 曲线与生成文本；再换 `--text` 用自己的语料；
4. **进阶**：扩散/多模态模块留到前两层完全吃透之后。

## 7. 适合谁 / 不适合谁

- **适合**：想真正理解 Transformer 内部计算的人；被「调包」卡住、想补底层的人；喜欢「测试驱动学习」的人。
- **不适合**：想快速做产品/微调现成模型的人（这里没有大模型工程与部署）；不想写代码只想看视频的人（项目是代码密集型的）。

## 8. 与本站知识网络的关联

| 关系 | 节点 | 理由 |
| --- | --- | --- |
| 项目关联（上游） | [micrograd](/projects/micrograd) | micrograd 给「标量 autograd」的极简模型；本项目的 `Layer.gradients` 是它的矩阵版本，先微后宏更顺。 |
| 前置 | [C 语言 ch03 数值类型与运算](/c/notes/ch03) | 浮点表示、精度损失、整数溢出是理解 softmax/log/梯度爆炸的前置直觉。 |
| 主题相似 | [内存与地址空间](/knowledge/topics/memory-and-address-space) | 小模型的参数量/激活值内存估算，与「栈堆布局」共享同一套「字节账」思维（非直接知识关系，仅计算视角相似）。 |

## 9. 延伸阅读

- 仓库主页（含 28 课目录与运行方式）：<https://github.com/Isfhan/ai-from-first-principles>
- `aifp/` 包源码：<https://github.com/Isfhan/ai-from-first-principles/tree/main/aifp>
- 课程站源码（Docusaurus）：<https://github.com/Isfhan/ai-from-first-principles/tree/main/website>
- 配套 micrograd（标量 autograd）：<https://github.com/karpathy/micrograd>
- Attention Is All You Need（原论文）：<https://arxiv.org/abs/1706.03762>

> **待核实**：仓库较新（2026-12 仍在推送），28 课/14 项目的清单可能继续增加；开始前以 `website/docs/` 的当前目录与 `tests/` 实际覆盖为准，不要照搬网上二手总结。