---
type: project
domain: learn
status: seedling
description: Karpathy 的极简自动微分引擎：约 100 行标量反向传播 + 约 50 行神经网络库，是理解深度学习底层最直接的入口。
tags: [开源项目, 自动微分, 神经网络, Python, 从零实现]
related:
  - /c/notes/ch05
  - /projects/ai-from-first-principles
  - /learn/linear-algebra/
source: https://github.com/karpathy/micrograd
references:
  - https://github.com/karpathy/micrograd
  - https://github.com/karpathy/micrograd/blob/master/demo.ipynb
created: 2026-12-10
updated: 2026-12-15
---

# 项目：micrograd

> **一句话定位**：用约 100 行 Python 实现「标量版 PyTorch」——每个变量是一个 `Value` 节点，`backward()` 沿计算图反向走一遍就得到全部梯度。

## 1. 基本信息

| 项目 | 说明 |
| --- | --- |
| 仓库 | [karpathy/micrograd](https://github.com/karpathy/micrograd) |
| 作者 | Andrej Karpathy |
| 语言 | Python（核心 `micrograd/engine.py` + `micrograd/nn.py`） |
| License | MIT（© 2020 Andrej Karpathy） |
| 规模 | 约 1.9 万 stars（2026-12-10 核验） |
| 难度 | ★★☆（会 Python 即可；不要求线代/微积分基础，但懂导数会快很多） |
| 学习状态 | 计划中（2026-12-10 建档，尚未开始） |
| 装依赖 | `pip install micrograd`，或直接读源码（无第三方运行时依赖） |

## 2. 项目解决的问题

框架（PyTorch/TensorFlow）把反向传播藏在 `loss.backward()` 后面。micrograd 用**标量**而不是张量，把两件事显式化：

1. **计算图**：每个 `Value` 记住产生它的子节点与运算类型（`_children`、`_op`）；
2. **反向传播**：对图做拓扑排序后逆序调用每个节点的 `_backward()`，用链式法则把梯度累加到 `grad`。

标量的好处是**每个节点都能打印、能画图**（`trace_graph.ipynb` 用 graphviz 出图）；代价是慢——它只用于教学，不用于训练。

## 3. 架构与目录结构

```text
micrograd/
├── micrograd/
│   ├── __init__.py
│   ├── engine.py     # Value 类：forward/backward、算子、topo sort
│   └── nn.py         # Module / Neuron / Layer / MLP
├── test/
│   └── test_engine.py  # 与 PyTorch 对拍
├── demo.ipynb          # 在 moon 数据集上训练 2 层 MLP
├── trace_graph.ipynb   # 把计算图导出成 graphviz
└── README.md
```

**分层**：`engine.py` 不依赖 `nn.py`；`nn.py` 只是把 `Value` 组织成神经元与层。测试用 PyTorch 当「标准答案」，逐算子对拍梯度。

## 4. 关键机制

### 4.1 Value 节点与局部梯度

每个算子在 forward 时顺便定义 `_backward` 闭包，闭包捕获输入节点，把「输出梯度 × 局部导数」累加回输入：

```text
# engine.py（结构示意）
class Value:
    def __init__(self, data, _children=(), _op=''):
        self.data, self.grad = data, 0.0
        self._backward = lambda: None
        self._prev = set(_children)

    def __add__(self, other):
        out = Value(self.data + other.data, (self, other), '+')
        def _backward():
            self.grad += out.grad      # d(a+b)/da = 1
            other.grad += out.grad
        out._backward = _backward
        return out
```

关键细节：**`+=` 而不是 `=`**——一个节点可能被多条路径使用（如 `x*x`），梯度必须累加。

### 4.2 拓扑排序保证「下游先算完」

`backward()` 先收集所有祖先节点，用 DFS 后序排出拓扑序，再逆序调用 `_backward()`。这样每个节点的 `grad` 在传播前已经收齐所有贡献。

### 4.3 nn.py：从 Value 到 MLP

`Neuron` 持有一组 `Value` 权重与偏置，`forward` 做 `tanh(Σ w·x + b)`（或 ReLU）；`Layer` 是神经元列表；`MLP` 是层列表。`parameters()` 把所有 `Value` 摊平，交给优化器做最简单的 SGD。

## 5. 源码导读

### 5.1 `micrograd/engine.py`（约 100 行）

- `class Value`：`data`、`grad`、`_backward`、`_prev`、`_op`；
- 支持的运算：`+ - * / **`（含 `__radd__` 等反向算子）、`tanh`、`exp`、`relu`；
- `backward()`：拓扑排序 + 逆序传播；
- 阅读顺序：先读 `__add__` 与 `__mul__` 的闭包，再看 `backward()` 的排序逻辑，最后看 `tanh`（它同时用到「输出值」与「局部导数 `1 - t²`」）。

### 5.2 `micrograd/nn.py`（约 50 行）

- `Module`：`zero_grad()`、`parameters()`；
- `Neuron(nin)`：权重 `uniform(-1,1)` 初始化，`forward(x)` 返回激活后的 `Value`；
- `Layer(nin, nout)`、`MLP(nin, [..])`：逐层 `forward`；
- 阅读要点：**注意 `Value` 与 `float` 的混用边界**——`2*x` 依赖 `__rmul__`，这是 Python 运算符重载的细节坑。

### 5.3 `demo.ipynb`（可运行的教学闭环）

- 在 `sklearn.datasets.make_moons` 生成的二维两类数据上训练 2 层 MLP（隐层 2×16）；
- 损失用 max-margin（hinge）形式，优化器是最朴素的 SGD；
- 每个 epoch 打印 loss 与准确率，最后画决策边界；
- 读完 engine 后跑这个 notebook，是「公式 → 代码 → 结果」最短的验证路径。

### 5.4 `test/test_engine.py`（对拍）

用 PyTorch 的同构网络做梯度对照，逐个算子检查 `grad`。**这是本仓库最值得抄的工程习惯**：先有可对拍的标准答案，再改实现。

## 6. 学习路径

**前置**：Python 基础（函数、类、闭包）；[C 语言 ch05 函数](/c/notes/ch05) 可帮助理解「闭包捕获变量」与「调用栈」的直觉，但不是必需。

**推荐三步**：

1. **跑通**：`pip install micrograd` → 在 `demo.ipynb` 里训练一次，观察 loss 下降；
2. **手写**：关掉源码，自己实现 `Value` 的 `+`、`*`、`tanh` 与 `backward()`，用 `test_engine.py` 对拍；
3. **扩展**：加 `exp`/`relu`/`**`，或把标量换成 1×N 数组（这一步就逼近 PyTorch 的 `Tensor` 了）。

## 7. 适合谁 / 不适合谁

- **适合**：想搞懂「反向传播到底在算什么」的人；准备读 `ai-from-first-principles`、nanoGPT 一类项目但被 autograd 卡住的人。
- **不适合**：想直接训练模型的人（micrograd 慢且只支持标量）；想要完整深度学习工程实践的人（无 GPU、无 DataLoader、无分布式）。

## 8. 与本站知识网络的关联

| 关系 | 节点 | 理由 |
| --- | --- | --- |
| 前置 | [C 语言 ch05 函数](/c/notes/ch05) | `_backward` 闭包捕获输入节点、`backward()` 递归遍历，都需要「函数是一等对象、可持有环境」的直觉；C 的函数指针/栈帧是很好的对照。 |
| 项目关联 | [AI from First Principles](/projects/ai-from-first-principles) | 本仓库是「标量 autograd」；aifp 把它推进到张量、注意力与 tiny GPT，是同一条从零实现路线的上一站与下一站。 |
| 主题相似 | [内存与地址空间](/knowledge/topics/memory-and-address-space) | 计算图节点是「堆上对象互相引用」的典型例子；对照 C 的指针/栈堆模型，能看清 Python 对象图的底层成本。 |
| 数学基础 | [线性代数复习](/learn/linear-algebra/) | 先用标量计算图跑通反向传播，再把链式法则扩展到矩阵乘法与线性层；复习矩阵运算、秩与线性变换，为读懂张量网络打底。 |

## 9. 延伸阅读

- 仓库主页（含 README 与安装说明）：<https://github.com/karpathy/micrograd>
- `demo.ipynb`（moon 数据集训练）：<https://github.com/karpathy/micrograd/blob/master/demo.ipynb>
- `trace_graph.ipynb`（计算图可视化）：<https://github.com/karpathy/micrograd/blob/master/trace_graph.ipynb>
- Karpathy 的 microgpt gist（把同一思路扩到单文件 GPT-2 式训练，2026-02 博客）：<https://gist.github.com/karpathy/8627fe009c40f57531cb18360106ce95>

README 里提到的 `microgpt` gist 与仓库本体是两份独立材料；学习时先完成标量引擎，再看 gist，否则容易被单文件里的工程细节淹没。
