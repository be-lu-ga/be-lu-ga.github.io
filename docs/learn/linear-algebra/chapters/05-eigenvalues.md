---
title: "05 特征值与特征向量"
description: "系统梳理特征值、特征向量、相似对角化、正交矩阵与实对称矩阵正交对角化，并逐题解析第 41–50 页历年真题。"
type: note
domain: learn
tags: [线性代数, 特征值, 特征向量, 相似对角化, 实对称矩阵]
created: 2026-12-15
updated: 2026-12-16
---

# 05 特征值与特征向量

本专题对应《线性代数考点汇总》第 41–50 页，按原书顺序整理定义、求法、性质、相似对角化、正交矩阵、施密特正交化与实对称矩阵的正交对角化，并保留全部 13 道真题及折叠解答。

## 一、特征值与特征向量：概念、求法与性质

### 1. 定义

设 $A$ 为 $n$ 阶方阵。若存在数 $\lambda$ 与非零列向量 $x$，使 $Ax=\lambda x$，则称 $\lambda$ 为 $A$ 的一个特征值，$x$ 为 $A$ 的属于特征值 $\lambda$ 的特征向量。

- 特征向量必须非零；零向量对任何 $\lambda$ 都满足 $0=\lambda\cdot0$，但不作为特征向量。
- 特征值不要求非零。$\lambda=0$ 是特征值等价于 $Ax=0$ 有非零解，即 $A$ 不可逆。
- 等式等价于齐次方程组 $(\lambda E-A)x=0$，其中 $E$ 为 $n$ 阶单位矩阵。属于 $\lambda$ 的全部特征向量，就是该方程组的全部非零解向量。

::: warning 易错
特征向量非零，但特征值可以为零。当 $\lambda=0$ 时，属于它的特征向量是 $Ax=0$ 的非零解；不要因为看到 $Ax=0$ 就漏掉零特征值。
:::

### 2. 特征多项式与特征方程

齐次方程组 $(\lambda E-A)x=0$ 有非零解，当且仅当系数行列式为零：$|\lambda E-A|=0$。称 $f(\lambda)=|\lambda E-A|$ 为 $A$ 的特征多项式，称 $|\lambda E-A|=0$ 为 $A$ 的特征方程。它是 $n$ 次多项式，最高次项系数为 $1$，在复数域内恰有 $n$ 个根（重根按重数计）。

### 3. 基本求法

1. 解特征方程 $|\lambda E-A|=0$，求出全部特征值，注意重根及重数。
2. 对每个不同的特征值 $\lambda_i$，求 $(\lambda_iE-A)x=0$ 的基础解系。若基础解系为 $\xi_1,\ldots,\xi_t$，则属于 $\lambda_i$ 的全部特征向量为 $k_1\xi_1+\cdots+k_t\xi_t$，其中 $k_1,\ldots,k_t$ 不全为零。
3. 几何重数为 $n-r(\lambda_iE-A)$，即基础解系中向量的个数。上（下）三角矩阵与对角矩阵的特征值就是主对角线上的元素。

::: tip 记忆
求特征值抓“特征方程”，求特征向量抓“齐次方程组的非零解”。上三角、下三角、对角矩阵的主对角线元素直接给出特征值。
:::

### 4. 核心性质与常用结论

#### （1）同一特征值与不同特征值的线性组合

- **同一特征值：**若 $x_1,\ldots,x_t$ 都属于 $\lambda$，则对不全为零的 $k_1,\ldots,k_t$，有 $A(\sum k_jx_j)=\lambda\sum k_jx_j\neq0$，故其非零线性组合仍是属于 $\lambda$ 的特征向量。
- **不同特征值：**属于不同特征值的特征向量线性无关。设 $Ax_1=\lambda_1x_1$，$Ax_2=\lambda_2x_2$，$\lambda_1\neq\lambda_2$，若 $c_1x_1+c_2x_2=0$，左乘 $A$ 得 $c_1\lambda_1x_1+c_2\lambda_2x_2=0$。第一式乘 $\lambda_2$ 后相减，得 $c_1(\lambda_1-\lambda_2)x_1=0$。由 $x_1\neq0$ 与 $\lambda_1\neq\lambda_2$ 得 $c_1=0$，进而 $c_2=0$。多个特征值的情形由归纳法即得。
- **推论：**属于不同特征值的两个特征向量之和，不是 $A$ 的特征向量。若 $A(x_1+x_2)=\lambda(x_1+x_2)$，则 $(\lambda_1-\lambda)x_1+(\lambda_2-\lambda)x_2=0$。由线性无关得 $\lambda=\lambda_1=\lambda_2$，矛盾。

#### （2）代数重数与几何重数

若 $\lambda_0$ 是特征方程 $k$ 重根，即代数重数为 $k$，则属于 $\lambda_0$ 的线性无关特征向量个数（几何重数）为 $n-r(\lambda_0E-A)$，且 $1\le n-r(\lambda_0E-A)\le k$。几何重数是解空间 $N(\lambda_0E-A)$ 的维数；可对角化的关键，是每个特征值的几何重数都达到代数重数。

#### （3）特征值的和、积、秩与可逆性

设 $A$ 在复数域内计重数的全部特征值为 $\lambda_1,\ldots,\lambda_n$。比较 $|\lambda E-A|=\lambda^n-(\operatorname{tr}A)\lambda^{n-1}+\cdots+(-1)^n|A|$ 与 $\prod_{i=1}^n(\lambda-\lambda_i)$ 的系数，得

$$
\operatorname{tr}(A)=\sum_{i=1}^n a_{ii}=\sum_{i=1}^n\lambda_i,\qquad |A|=\prod_{i=1}^n\lambda_i.
$$

由此可得：$A$ 可逆 $\iff |A|\neq0\iff$ 全部特征值都不为零。若 $A$ 可相似对角化，则 $A\sim\Lambda$，故 $r(A)=r(\Lambda)$，即秩等于非零特征值按重数计算的总个数；实对称矩阵必可对角化，因此该结论总成立。一般矩阵只能得到 $r(A)\ge$ 非零特征值按代数重数计的总个数，不能直接取等号。

#### （4）转置矩阵的特征值

因为 $(\lambda E-A)^T=\lambda E-A^T$，所以 $|\lambda E-A^T|=|(\lambda E-A)^T|=|\lambda E-A|$。故 $A^T$ 与 $A$ 的特征多项式相同、特征值及重数相同，但对应的特征向量一般不同。

#### （5）由定义直接判定

若对某个非零向量直接验证出 $Ax=sx$，则 $s$ 是特征值，$x$ 是对应的特征向量。特别地，若 $A$ 每行元素之和均为 $s$，取 $x=(1,\ldots,1)^T$，则 $Ax=sx$，故 $s$ 是一个特征值。

### 真题 1｜特征向量的线性运算

**题干：** 设 $\lambda_1=1,\lambda_2=-1$ 是方阵 $A$ 的两个特征值，$\alpha_1,\alpha_2$ 分别是属于 $\lambda_1,\lambda_2$ 的特征向量，则下列说法正确的是（　）．
A. $k\alpha_1$ 一定是 $A$ 的特征向量，其中 $k$ 是任意常数
B. $\alpha_1-\alpha_2$ 一定是 $A$ 的特征向量
C. $\alpha_1+\alpha_2$ 一定是 $A$ 的特征向量
D. $\alpha_1+\alpha_2$ 一定是 $A^2$ 的特征向量

**年份卷别标签：** 2025–2026 B 卷 · 一（1）

<details>
<summary>查看解答</summary>

**解答：** 逐项对照定义与线性无关性质。

- A 错：当 $k=0$ 时 $k\alpha_1=0$，不是特征向量；$k\neq0$ 时才是。
- B、C 错：由 $\lambda_1\neq\lambda_2$，知 $\alpha_1,\alpha_2$ 线性无关，且 $A(\alpha_1+\alpha_2)=\alpha_1-\alpha_2$，$A(\alpha_1-\alpha_2)=\alpha_1+\alpha_2$。若 $\alpha_1+\alpha_2$ 是特征向量，设 $A(\alpha_1+\alpha_2)=\lambda(\alpha_1+\alpha_2)$，比较 $\alpha_1,\alpha_2$ 的系数得 $\lambda=1$ 且 $\lambda=-1$，矛盾；对 $\alpha_1-\alpha_2$ 同理也得 $\lambda=1$ 且 $\lambda=-1$，矛盾。
- D 对：$A^2\alpha_1=1^2\alpha_1=\alpha_1$，$A^2\alpha_2=(-1)^2\alpha_2=\alpha_2$，故 $A^2(\alpha_1+\alpha_2)=\alpha_1+\alpha_2$。由 $\alpha_1,\alpha_2$ 线性无关知 $\alpha_1+\alpha_2\neq0$，所以它是 $A^2$ 属于特征值 $1$ 的特征向量。

故选 **D**。

</details>

### 真题 2｜线性无关的充要条件

**题干：** 设 $\lambda_1,\lambda_2$ 是矩阵 $A$ 的两个不同特征值，对应的特征向量分别为 $\beta_1,\beta_2$，那么 $\beta_1,A(\beta_1+\beta_2)$ 线性无关的充要条件是（　）．
A. $\lambda_1=0$
B. $\lambda_2=0$
C. $\lambda_1\neq0$
D. $\lambda_2\neq0$

**年份卷别标签：** 2025–2026 A 卷 · 一（7）

<details>
<summary>查看解答</summary>

**解答：** $A(\beta_1+\beta_2)=\lambda_1\beta_1+\lambda_2\beta_2$。设 $k_1,k_2$ 满足

$$
k_1\beta_1+k_2A(\beta_1+\beta_2)=(k_1+k_2\lambda_1)\beta_1+k_2\lambda_2\beta_2=0.
$$

因 $\lambda_1\neq\lambda_2$，故 $\beta_1,\beta_2$ 线性无关，上式等价于

$$
\begin{cases}k_1+k_2\lambda_1=0,\\ k_2\lambda_2=0.\end{cases}
$$

该方程组只有零解 $k_1=k_2=0$，当且仅当 $\lambda_2\neq0$。故充要条件是 $\lambda_2\neq0$，选 **D**。

</details>

### 5. 矩阵多项式的特征值

设 $f(x)=a_mx^m+\cdots+a_1x+a_0$，$A\alpha=\lambda\alpha$ 且 $\alpha\neq0$。反复左乘 $A$ 得 $A^k\alpha=\lambda^k\alpha$（$k\ge1$），再按多项式线性组合，得

$$
f(A)\alpha=f(\lambda)\alpha.
$$

因此，若 $f(\lambda)\neq0$，则 $\alpha$ 仍是 $f(A)$ 的特征向量，对应特征值为 $f(\lambda)$。进一步，若 $A$ 的全部特征值为 $\lambda_1,\ldots,\lambda_n$（计重数），则 $f(A)$ 的全部特征值为 $f(\lambda_1),\ldots,f(\lambda_n)$，重数对应不变（将 $A$ 在复数域上相似化为上三角矩阵即可看出）。若 $f(A)=O$，则 $f(\lambda)\alpha=0$，由 $\alpha\neq0$ 必有 $f(\lambda)=0$；这给出了特征值的候选范围，但只是必要条件。

::: warning 易错
当 $f(\lambda)=0$ 时，$f(A)\alpha=0$，此时 $\alpha$ 不是 $f(A)$ 的特征向量（特征向量必须非零）。另外，$f(A)=O$ 只说明特征值都是 $f$ 的根，不能反推 $f$ 的每个根都是特征值：如 $f(x)=(x-1)(x-2)$，$A=E$，则 $f(A)=O$，但 $2$ 不是 $A$ 的特征值。
:::

### 真题 3｜由矩阵多项式求行列式

**题干：** 设 $A$ 为三阶矩阵，$|A+E|=0,|A-E|=0,|A-2E|=0$，$B=A^2-A+E$，其中 $E$ 为三阶单位矩阵，则 $|B|=\underline{\qquad}$．

**年份卷别标签：** 2023–2024 B 卷 · 一（2）

<details>
<summary>查看解答</summary>

**解答：** 三个行列式为零分别表明 $-1,1,2$ 是 $A$ 的特征值。$A$ 为三阶方阵，且这三个数互不相同，所以 $-1,1,2$ 就是全部特征值。令 $f(x)=x^2-x+1$，则 $B=f(A)$ 的三个特征值为 $f(-1)=3$，$f(1)=1$，$f(2)=3$。于是 $|B|=3\cdot1\cdot3=9$。

</details>

### 6. 逆矩阵与伴随矩阵的特征值

设 $A$ 可逆（$n\ge2$），$A\alpha=\lambda\alpha$ 且 $\alpha\neq0$。此时必有 $\lambda\neq0$。左乘 $A^{-1}$，由 $\alpha=\lambda A^{-1}\alpha$ 得

$$
A^{-1}\alpha=\frac1\lambda\alpha,\qquad
A^*\alpha=|A|A^{-1}\alpha=\frac{|A|}{\lambda}\alpha.
$$

两个等式对应的特征向量都是同一个 $\alpha$，故可在同一向量上计算 $A$ 与 $A^*$ 的线性组合的作用，例如 $A+A^*$ 属于该向量的特征值为 $\lambda+\dfrac{|A|}{\lambda}$。

::: warning 易错
此处 $A^*$ 表示伴随矩阵，不是共轭转置。公式 $A^*=|A|A^{-1}$ 及除以 $\lambda$ 都要求 $A$ 可逆；使用前先确认 $|A|\neq0$。
:::

### 真题 4｜伴随矩阵与线性组合的特征值

**题干：** 已知矩阵 $A$ 有特征值 $\lambda=2$，$|A|=-3$，$A^*$ 是 $A$ 的伴随矩阵，则 $A+A^*$ 必有特征值 $\mu=\underline{\qquad}$．

**年份卷别标签：** 2017–2018 A 卷 · 一（7）

<details>
<summary>查看解答</summary>

**解答：** 设 $Ax=2x$，$x\neq0$。由 $|A|=-3\neq0$ 知 $A$ 可逆，且 $A^*=|A|A^{-1}$，故

$$
(A+A^*)x=Ax+|A|A^{-1}x=2x+(-3)\cdot\frac12x=\frac12x.
$$

因为 $x\neq0$，所以 $\mu=\dfrac12$。

</details>

## 二、相似矩阵与相似对角化

### 1. 相似矩阵及其不变量

设 $A,B$ 为 $n$ 阶方阵。若存在可逆矩阵 $P$，使 $P^{-1}AP=B$，则称 $A$ 与 $B$ 相似，记作 $A\sim B$。

- **相似不变量：**若 $A\sim B$，则 $|\lambda E-B|=|\lambda E-P^{-1}AP|=|P^{-1}(\lambda E-A)P|=|\lambda E-A|$，故特征多项式相同，特征值及重数相同。进一步，$|A|=|B|$，$\operatorname{tr}(A)=\operatorname{tr}(B)$，$r(A)=r(B)$；且对任意数 $\lambda$，由 $\lambda E-B=P^{-1}(\lambda E-A)P$ 得 $r(\lambda E-A)=r(\lambda E-B)$。特征值相同只是相似的必要条件，不充分。
- **运算保持：**若 $A\sim B$，则对任意多项式 $f$ 有 $f(A)\sim f(B)$；可逆时 $A^{-1}\sim B^{-1}$，$A^*\sim B^*$；特别地，若 $A$ 可逆，则 $AB=A(BA)A^{-1}$，故 $AB\sim BA$。

::: warning 易错
特征值相同（甚至特征多项式相同）不能推出相似。例如 $E_2=\begin{pmatrix}1&0\\0&1\end{pmatrix}$ 与 $J_2=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ 的特征值都是 $1,1$，但 $E_2$ 只与自身相似，不可能与 $J_2$ 相似。
:::

### 2. 相似对角化的判定条件

若存在可逆矩阵 $P$ 使 $P^{-1}AP=\Lambda$ 为对角矩阵，则称 $A$ 可相似对角化。在讨论的数域内，以下条件等价：

1. $A$ 可相似对角化；
2. $A$ 有 $n$ 个线性无关的特征向量；
3. 对每个特征值 $\lambda_i$，几何重数等于代数重数：若 $\lambda_i$ 是 $k_i$ 重特征值，则 $n-r(\lambda_iE-A)=k_i$，即 $r(\lambda_iE-A)=n-k_i$。

事实上，令 $P=(p_1,\ldots,p_n)$，则 $P^{-1}AP=\Lambda\iff AP=P\Lambda\iff Ap_i=\lambda_i p_i$。故可对角化等价于能取到 $n$ 个线性无关的特征向量；而各特征子空间维数之和为 $n$，等价于每个特征子空间维数都等于代数重数。

**常用充分条件：**若 $A$ 有 $n$ 个互不相同的（实）特征值，则必可对角化。这并非必要条件，有重特征值时只要几何重数等于代数重数也可对角化。

### 3. 相似对角化与求高次幂的步骤

1. 解 $|\lambda E-A|=0$，求出全部特征值及代数重数。
2. 对每个不同的 $\lambda_i$，求 $(\lambda_iE-A)x=0$ 的基础解系。
3. 检验全部特征值能否取到 $n$ 个线性无关的特征向量（或逐个检验 $r(\lambda_iE-A)=n-k_i$）。若能，按列排成 $P=(p_1,\ldots,p_n)$，否则不可对角化。
4. 将对应特征值按相同列顺序排成 $\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_n)$，则 $AP=P\Lambda\iff P^{-1}AP=\Lambda$。
5. 对正整数 $k$，由 $A=P\Lambda P^{-1}$ 得

$$
A^k=P\Lambda^kP^{-1}=P\operatorname{diag}(\lambda_1^k,\ldots,\lambda_n^k)P^{-1}.
$$

若 $\Lambda^k$ 为数量矩阵或 $E$，还可进一步化简。特别提醒：$P$ 的列顺序必须与 $\Lambda$ 的对角元顺序一一对应。

::: tip 记忆
“特征向量按列拼 $P$，特征值同序写 $\Lambda$”。判断对角化看每个重根的几何重数是否等于代数重数；求 $A^k$，先对角化，再算 $\Lambda^k$。
:::

### 真题 5｜由相似关系读特征向量

**题干：** 设 $A$ 是三阶矩阵，$P$ 是三阶可逆矩阵，且 $P^{-1}AP=\begin{pmatrix}1&0&0\\0&1&0\\0&0&2\end{pmatrix}$，$P=(\alpha_1,\alpha_2,\alpha_3)$，$Q=(\alpha_1+\alpha_2,\alpha_2,\alpha_3)$，那么 $Q^{-1}AQ=$（　）．
A. $\operatorname{diag}(1,2,1)$
B. $\operatorname{diag}(1,1,2)$
C. $\operatorname{diag}(2,1,2)$
D. $\operatorname{diag}(2,2,1)$

**年份卷别标签：** 2025–2026 A 卷 · 一（8）

<details>
<summary>查看解答</summary>

**解答：** 由 $AP=P\operatorname{diag}(1,1,2)$ 按列读出 $A\alpha_1=\alpha_1$，$A\alpha_2=\alpha_2$，$A\alpha_3=2\alpha_3$。于是 $A(\alpha_1+\alpha_2)=\alpha_1+\alpha_2$，且 $Q$ 是 $P$ 经可逆列变换所得，仍可逆。故

$$
AQ=(A(\alpha_1+\alpha_2),A\alpha_2,A\alpha_3)=(\alpha_1+\alpha_2,\alpha_2,2\alpha_3)=Q\operatorname{diag}(1,1,2),
$$

从而 $Q^{-1}AQ=\operatorname{diag}(1,1,2)$。故选 **B**。

</details>

### 真题 6｜由对角化关系求线性组合

**题干：** 设 $A$ 为 $3$ 阶矩阵，$P=(\alpha_1,\alpha_2,\alpha_3)$ 为可逆矩阵，使得 $P^{-1}AP=\begin{pmatrix}1&0&0\\0&2&0\\0&0&0\end{pmatrix}$，则 $A(\alpha_1+\alpha_2+\alpha_3)=$（　）．
A. $\alpha_1+\alpha_2+\alpha_3$
B. $2\alpha_2+\alpha_3$
C. $\alpha_1+2\alpha_2$
D. $\alpha_1+\alpha_2$

**年份卷别标签：** 2025–2026 B 卷 · 一（5）

<details>
<summary>查看解答</summary>

**解答：** 由 $AP=P\operatorname{diag}(1,2,0)$ 得 $A\alpha_1=\alpha_1$，$A\alpha_2=2\alpha_2$，$A\alpha_3=0$。相加得

$$
A(\alpha_1+\alpha_2+\alpha_3)=A\alpha_1+A\alpha_2+A\alpha_3=\alpha_1+2\alpha_2.
$$

故选 **C**。

</details>

### 真题 7｜含参数矩阵的对角化讨论

**题干：** 设 $A=\begin{pmatrix}0&0&1\\a&1&b\\1&0&0\end{pmatrix}$，讨论 $A$ 是否可以对角化．

**年份卷别标签：** 2012–2013 A 卷 · 第六题（8 分）

<details>
<summary>查看解答</summary>

**解答：** 将 $|\lambda E-A|$ 按第 $2$ 列展开：

$$
|\lambda E-A|=\begin{vmatrix}\lambda&0&-1\\-a&\lambda-1&-b\\-1&0&\lambda\end{vmatrix}
=(\lambda-1)\begin{vmatrix}\lambda&-1\\-1&\lambda\end{vmatrix}
=(\lambda-1)(\lambda^2-1)=(\lambda-1)^2(\lambda+1).
$$

特征值为 $\lambda_1=\lambda_2=1$，$\lambda_3=-1$。单特征值 $-1$ 必有 $1$ 个线性无关的特征向量，故 $A$ 可对角化当且仅当二重特征值 $1$ 对应 $2$ 个线性无关特征向量，即 $r(E-A)=3-2=1$。对 $E-A$ 作初等行变换：

$$
E-A=\begin{pmatrix}1&0&-1\\-a&0&-b\\-1&0&1\end{pmatrix}
\longrightarrow
\begin{pmatrix}1&0&-1\\0&0&-(a+b)\\0&0&0\end{pmatrix},
$$

最后一步分别作 $r_2+ar_1$ 与 $r_3+r_1$。当 $a+b=0$ 时 $r(E-A)=1$，$A$ 可以对角化；当 $a+b\neq0$ 时 $r(E-A)=2$，几何重数 $1<2$，$A$ 不能对角化。故 $A$ 可对角化当且仅当 $a+b=0$。

</details>

### 真题 8｜由相似确定参数并求过渡矩阵

**题干：** 已知矩阵 $A=\begin{pmatrix}2&0&a\\a&0&2\\0&4&b\end{pmatrix}$ 与 $B=\begin{pmatrix}2&0&0\\0&c&0\\0&0&2\end{pmatrix}$ 相似．
（1）求 $a,b,c$ 的值．
（2）求可逆矩阵 $P$，使 $P^{-1}AP=B$．

**年份卷别标签：** 2023–2024 B 卷 · 第五题（14 分）

<details>
<summary>查看解答</summary>

**解答：**

**（1）求参数。** 因 $A\sim B$，两矩阵的特征多项式相同，即 $|\lambda E-A|=|\lambda E-B|$。将 $|\lambda E-A|$ 沿第一行展开：

$$
|\lambda E-A|=\begin{vmatrix}\lambda-2&0&-a\\-a&\lambda&-2\\0&-4&\lambda-b\end{vmatrix}
=(\lambda-2)\left[\lambda(\lambda-b)-8\right]-4a^2
=(\lambda-2)(\lambda^2-b\lambda-8)-4a^2.
$$

而 $|\lambda E-B|=(\lambda-2)^2(\lambda-c)$，故对任意 $\lambda$ 恒有

$$
(\lambda-2)(\lambda^2-b\lambda-8)-4a^2=(\lambda-2)^2(\lambda-c).
$$

令 $\lambda=2$ 得 $-4a^2=0$，即 $a=0$。代回并约去 $(\lambda-2)$，得

$$
\lambda^2-b\lambda-8=(\lambda-2)(\lambda-c)=\lambda^2-(2+c)\lambda+2c.
$$

比较系数得 $-b=-(2+c)$，$-8=2c$，解得 $a=0$，$b=-2$，$c=-4$。

**（2）求可逆矩阵 $P$。** 代入参数，得 $A=\begin{pmatrix}2&0&0\\0&0&2\\0&4&-2\end{pmatrix}$，$B=\operatorname{diag}(2,-4,2)$。

当 $\lambda=2$ 时，对增广矩阵 $(2E-A\mid0)$ 作初等行变换：

$$
\left(\begin{array}{ccc|c}0&0&0&0\\0&2&-2&0\\0&-4&4&0\end{array}\right)
\longrightarrow
\left(\begin{array}{ccc|c}0&1&-1&0\\0&0&0&0\\0&0&0&0\end{array}\right).
$$

方程化为 $x_2-x_3=0$，$x_1,x_3$ 自由。取基础解系 $p_1=(1,0,0)^T$，$p_3=(0,1,1)^T$，二者都属于特征值 $2$。

当 $\lambda=-4$ 时，$(-4E-A)x=0$ 的系数矩阵为

$$
-4E-A=\begin{pmatrix}-6&0&0\\0&-4&-2\\0&-4&-2\end{pmatrix},
$$

方程化为 $x_1=0$，$2x_2+x_3=0$。取 $x_2=1$，得 $p_2=(0,1,-2)^T$，属于特征值 $-4$。

按 $B=\operatorname{diag}(2,-4,2)$ 的对角元顺序排成

$$
P=(p_1,p_2,p_3)=\begin{pmatrix}1&0&0\\0&1&1\\0&-2&1\end{pmatrix}.
$$

因为 $|P|=1\cdot(1\cdot1-1\cdot(-2))=3\neq0$，所以 $P$ 可逆；按列构造有 $AP=P\operatorname{diag}(2,-4,2)=PB$，故 $P^{-1}AP=B$。

</details>

### 真题 9｜相似对角化与矩阵的高次幂

**题干：** 设矩阵 $A=\begin{pmatrix}1&-2&-2\\2&-3&-2\\-2&2&1\end{pmatrix}$．
（1）求可逆阵 $P$，使得 $P^{-1}AP=\Lambda$ 为对角阵．
（2）求 $A^k$．

**年份卷别标签：** 2008–2009 A 卷 · 第六题（12 分）

<details>
<summary>查看解答</summary>

**（1）求 $P$ 与 $\Lambda$。** 在 $\lambda E-A$ 中，第 $1$ 行与第 $3$ 行的对应项之和均为 $(\lambda+1,0,\lambda+1)$。先作 $r_1+r_3$ 并提出公因式 $(\lambda+1)$，再作 $c_3-c_1$ 后展开：

$$
\begin{aligned}
|\lambda E-A|
&=\begin{vmatrix}\lambda-1&2&2\\-2&\lambda+3&2\\2&-2&\lambda-1\end{vmatrix}
=(\lambda+1)\begin{vmatrix}1&0&0\\-2&\lambda+3&4\\2&-2&\lambda-3\end{vmatrix}\\
&=(\lambda+1)\left[(\lambda+3)(\lambda-3)+8\right]=(\lambda+1)(\lambda^2-1)=(\lambda+1)^2(\lambda-1).
\end{aligned}
$$

故特征值为 $\lambda_1=\lambda_2=-1$，$\lambda_3=1$。当 $\lambda=-1$ 时，对 $-E-A$ 作初等行变换：

$$
-E-A=\begin{pmatrix}-2&2&2\\-2&2&2\\2&-2&-2\end{pmatrix}
\longrightarrow\begin{pmatrix}1&-1&-1\\0&0&0\\0&0&0\end{pmatrix},
$$

即 $x_1-x_2-x_3=0$，取基础解系 $p_1=(1,0,1)^T$，$p_2=(1,1,0)^T$。

当 $\lambda=1$ 时，对 $E-A$ 作初等行变换：

$$
E-A=\begin{pmatrix}0&2&2\\-2&4&2\\2&-2&0\end{pmatrix}
\longrightarrow\begin{pmatrix}1&-1&0\\0&1&1\\0&0&0\end{pmatrix},
$$

解得 $x_1=x_2$，$x_3=-x_2$，取基础解系 $p_3=(1,1,-1)^T$。按列拼成

$$
P=\begin{pmatrix}1&1&1\\0&1&1\\1&0&-1\end{pmatrix},
\qquad P^{-1}AP=\Lambda=\operatorname{diag}(-1,-1,1).
$$

**（2）求 $A^k$。** 由 $A=P\Lambda P^{-1}$ 得 $A^k=P\Lambda^kP^{-1}$，其中 $\Lambda^k=\operatorname{diag}((-1)^k,(-1)^k,1)$。

- 当 $k$ 为奇数时，$\Lambda^k=\Lambda$，故 $A^k=P\Lambda P^{-1}=A$。
- 当 $k$ 为偶数时，$\Lambda^k=E$，故 $A^k=PEP^{-1}=E$。

综上，对正整数 $k$，$A^k=A$（$k$ 为奇数），$A^k=E$（$k$ 为偶数）。

</details>

## 三、正交矩阵、施密特正交化与实对称矩阵

### 1. 正交矩阵

设 $Q$ 为 $n$ 阶实方阵，若 $Q^TQ=QQ^T=E$，则称 $Q$ 为正交矩阵。它满足：

- $Q^T=Q^{-1}$；
- $|Q|=\pm1$，因为 $|Q|^2=|Q^T||Q|=|E|=1$；
- $Q$ 的各列（各行）向量都是单位向量且两两正交。事实上，$Q^TQ$ 的对角元为各列内积 $(q_j,q_j)$，非对角元为 $(q_i,q_j)$，它们分别等于 $1$ 和 $0$。反之，若 $n$ 个列向量构成标准正交向量组，则 $Q$ 必为正交矩阵。

### 真题 10｜正交矩阵必含特征值 $-1$

**题干：** 已知 $A$ 为 $n$ 阶正交矩阵，$|A|=-1$．求证 $-1$ 是矩阵 $A$ 的特征值．

**年份卷别标签：** 2023–2024 A 卷 · 第七题（8 分）

<details>
<summary>查看解答</summary>

**证明：** 要证 $-1$ 是特征值，等价于证 $|(-1)E-A|=0$，也即 $|A+E|=0$。由 $A$ 正交，$AA^T=E$。将单位矩阵替换为 $AA^T$，提取左公因子后取行列式：

$$
|A+E|=|A+AA^T|=|A(E+A^T)|=|A|\,|(A+E)^T|=-|A+E|.
$$

移项得 $2|A+E|=0$，故 $|A+E|=0$。于是 $|(-1)E-A|=|-(A+E)|=(-1)^n|A+E|=0$，所以 $-1$ 是 $A$ 的特征值。

</details>

### 2. 施密特（Schmidt）正交化

对 $\mathbb R^n$ 中线性无关的向量组 $\alpha_1,\ldots,\alpha_s$，用标准内积 $(\alpha,\beta)=\alpha^T\beta$ 逐次减去当前向量在已正交化方向上的投影，得到与原点组等价的非零正交向量组 $\beta_1,\ldots,\beta_s$：

$$
\beta_1=\alpha_1,\qquad
\beta_k=\alpha_k-\sum_{j=1}^{k-1}\frac{(\alpha_k,\beta_j)}{(\beta_j,\beta_j)}\beta_j\quad(k=2,\ldots,s).
$$

以 $s=3$ 为例，$\beta_2=\alpha_2-\frac{(\alpha_2,\beta_1)}{(\beta_1,\beta_1)}\beta_1$，$\beta_3=\alpha_3-\frac{(\alpha_3,\beta_1)}{(\beta_1,\beta_1)}\beta_1-\frac{(\alpha_3,\beta_2)}{(\beta_2,\beta_2)}\beta_2$。随后单位化 $q_i=\frac{\beta_i}{\|\beta_i\|}$，即得标准正交向量组。正交化不改变张成的子空间；由于原向量组线性无关，所得的 $\beta_i$ 均非零。

### 真题 11｜用施密特方法求正交向量组

**题干：** 设 $\alpha_1=(1,-1,1,-1)$，$\alpha_2=(-1,2,0,1)$，$\alpha_3=(-1,1,0,0)$，利用施密特正交化方法，求与 $\alpha_1,\alpha_2,\alpha_3$ 等价的正交向量组 $\beta_1,\beta_2,\beta_3$，其中 $\beta_1=\alpha_1$．

**年份卷别标签：** 2018–2019 A 卷 · 第六题（10 分）

<details>
<summary>查看解答</summary>

**解答：** 取 $\beta_1=\alpha_1=(1,-1,1,-1)$。计算得 $(\beta_1,\beta_1)=4$，$(\alpha_2,\beta_1)=(-1)\cdot1+2\cdot(-1)+0\cdot1+1\cdot(-1)=-4$，故

$$
\beta_2=\alpha_2-\frac{(\alpha_2,\beta_1)}{(\beta_1,\beta_1)}\beta_1=(-1,2,0,1)-\frac{-4}{4}(1,-1,1,-1)=(0,1,1,0).
$$

再算得 $(\beta_2,\beta_2)=2$，$(\alpha_3,\beta_1)=-2$，$(\alpha_3,\beta_2)=1$，代入

$$
\begin{aligned}
\beta_3
&=\alpha_3-\frac{(\alpha_3,\beta_1)}{(\beta_1,\beta_1)}\beta_1-\frac{(\alpha_3,\beta_2)}{(\beta_2,\beta_2)}\beta_2\\
&=(-1,1,0,0)-\frac{-2}{4}(1,-1,1,-1)-\frac12(0,1,1,0)
=-\frac12(1,0,0,1).
\end{aligned}
$$

故所求为 $\beta_1=(1,-1,1,-1)$，$\beta_2=(0,1,1,0)$，$\beta_3=-\frac12(1,0,0,1)$。三者两两正交且均非零，并与 $\alpha_1,\alpha_2,\alpha_3$ 等价。

</details>

### 3. 实对称矩阵的核心性质

设 $A$ 为 $n$ 阶实对称矩阵，即 $A^T=A$。

1. **特征值全为实数，特征向量可取实向量。**
2. **属于不同特征值的特征向量必正交。** 若 $Ax=\lambda x$，$Ay=\mu y$，$x,y\neq0$ 且 $\lambda\neq\mu$，则

$$
\lambda x^Ty=(Ax)^Ty=x^TA^Ty=x^TAy=\mu x^Ty,
$$

由 $\lambda\neq\mu$ 得 $x^Ty=0$，即 $x\perp y$。
3. **对每个 $k$ 重特征值 $\lambda$，有 $r(\lambda E-A)=n-k$。** 即恰有 $k$ 个线性无关特征向量，几何重数等于代数重数。
4. **必可相似对角化，且存在正交矩阵 $Q$ 使 $Q^TAQ=Q^{-1}AQ=\Lambda$ 为实对角矩阵。** 反之，若存在正交矩阵 $Q$ 使 $Q^TAQ=\Lambda$ 为实对角阵，则 $A=Q\Lambda Q^T$，从而 $A^T=Q\Lambda^TQ^T=Q\Lambda Q^T=A$，故 $A$ 必为实对称矩阵。
5. **非零特征值按重数计算的总个数等于 $r(A)$。** 由 $Q^TAQ=\Lambda$ 及 $Q$ 可逆，$r(A)=r(\Lambda)$，而 $r(\Lambda)$ 就是非零对角元的个数。

::: tip 记忆
实对称矩阵“三个一定”：特征值一定为实数、一定可对角化、不同特征值的特征向量一定正交。它的每个重根都有与重数相同个数的线性无关特征向量，秩等于非零特征值按重数计的总个数。
:::

### 真题 12｜幂等实对称矩阵的行列式

**题干：** 已知 $n$ 阶实对称矩阵 $A$ 满足 $A^2=A$，且 $A$ 的秩 $r(A)=r$，则 $|A-3E|=\underline{\qquad}$．

**年份卷别标签：** 2020–2021 A 卷 · 一（7）

<details>
<summary>查看解答</summary>

**解答：** 由 $A^2-A=O$，对任一特征值 $\lambda$ 及相应特征向量 $x\neq0$，有 $0=(A^2-A)x=(\lambda^2-\lambda)x$，故 $\lambda=0$ 或 $1$。

$A$ 实对称，必可相似对角化，且非零特征值按重数计算的总个数等于 $r(A)=r$，所以 $A$ 有 $r$ 个特征值 $1$ 和 $n-r$ 个特征值 $0$。于是 $A-3E$ 有 $r$ 个特征值 $-2$ 和 $n-r$ 个特征值 $-3$，全部特征值相乘得

$$
|A-3E|=(-2)^r(-3)^{n-r}=(-1)^n2^r3^{n-r}.
$$

</details>

### 4. 实对称矩阵的正交对角化步骤

1. 解 $|\lambda E-A|=0$，求出全部特征值及重数。
2. 对每个不同的 $\lambda_i$，求 $(\lambda_iE-A)x=0$ 的基础解系；若 $\lambda_i$ 为 $k_i$ 重根，实对称矩阵必能取得 $k_i$ 个线性无关特征向量。
3. 只对同一重特征值对应的基础解系作施密特正交化；不同特征值的特征向量已经自动正交。
4. 将正交化后的全部 $\beta_i$ 单位化为 $q_i=\beta_i/\|\beta_i\|$，按特征值对应顺序排成 $Q=(q_1,\ldots,q_n)$。则 $Q^TAQ=Q^{-1}AQ=\Lambda$，且对角元顺序与 $Q$ 的列顺序一致。

::: warning 易错
实对称矩阵的不同特征子空间自动正交，但同一个重特征值的基础解系未必正交。施密特正交化应在每个重特征值自己的特征子空间内完成，之后再统一单位化；若只把特征向量直接归一化而不对重根的基础解系正交化，得到的列向量不一定两两正交，$Q$ 也就不是正交矩阵。
:::

### 真题 13｜实对称矩阵的特征值与正交对角化

**题干：** 设 $A=\begin{pmatrix}1&-2&2\\-2&-2&4\\2&4&-2\end{pmatrix}$．
（1）求 $A$ 的特征值和特征向量．
（2）求正交矩阵 $Q$，使得 $Q^TAQ$ 为对角矩阵．

**年份卷别标签：** 2020–2021 A 卷 · 第四题（14 分）

<details>
<summary>查看解答</summary>

**（1）求特征值和特征向量。** 对特征行列式作 $r_2+r_3$ 并提出公因式 $(\lambda-2)$，再作 $c_3-c_2$，最后按第 $2$ 行展开：

$$
\begin{aligned}
|\lambda E-A|
&=\begin{vmatrix}\lambda-1&2&-2\\2&\lambda+2&-4\\-2&-4&\lambda+2\end{vmatrix}
=(\lambda-2)\begin{vmatrix}\lambda-1&2&-4\\0&1&0\\-2&-4&\lambda+6\end{vmatrix}\\
&=(\lambda-2)\left[(\lambda-1)(\lambda+6)-8\right]
=(\lambda-2)(\lambda^2+5\lambda-14)=(\lambda-2)^2(\lambda+7).
\end{aligned}
$$

特征值为 $\lambda_1=\lambda_2=2$，$\lambda_3=-7$。

当 $\lambda=2$ 时，$2E-A=\begin{pmatrix}1&2&-2\\2&4&-4\\-2&-4&4\end{pmatrix}\longrightarrow\begin{pmatrix}1&2&-2\\0&0&0\\0&0&0\end{pmatrix}$，即 $x_1+2x_2-2x_3=0$。取 $(x_2,x_3)=(1,0)$、$(0,1)$，得基础解系 $\xi_1=(-2,1,0)^T$，$\xi_2=(2,0,1)^T$。属于 $2$ 的全部特征向量为 $k_1\xi_1+k_2\xi_2$（$k_1,k_2\in\mathbb R$ 不全为零）。

当 $\lambda=-7$ 时，$-7E-A=\begin{pmatrix}-8&2&-2\\2&-5&-4\\-2&-4&-5\end{pmatrix}\longrightarrow\begin{pmatrix}1&0&\frac12\\0&1&1\\0&0&0\end{pmatrix}$，即 $x_1=-\frac12x_3$，$x_2=-x_3$。取 $x_3=2$，得基础解系 $\xi_3=(-1,-2,2)^T$。属于 $-7$ 的全部特征向量为 $k_3\xi_3$（$k_3\in\mathbb R$，$k_3\neq0$）。

**（2）求正交矩阵 $Q$。** 不同特征值的特征向量已正交，只需对二重特征值 $2$ 的 $\xi_1,\xi_2$ 正交化。取 $\beta_1=\xi_1=(-2,1,0)^T$，计算得 $(\xi_2,\beta_1)=-4$，$(\beta_1,\beta_1)=5$，故

$$
\beta_2=\xi_2-\frac{(\xi_2,\beta_1)}{(\beta_1,\beta_1)}\beta_1=(2,0,1)^T-\frac{-4}{5}(-2,1,0)^T=\frac15(2,4,5)^T.
$$

单位化：$q_1=\frac{\beta_1}{\|\beta_1\|}=\left(-\frac{2}{\sqrt5},\frac{1}{\sqrt5},0\right)^T$，$q_2=\frac{\beta_2}{\|\beta_2\|}=\left(\frac{2}{3\sqrt5},\frac{4}{3\sqrt5},\frac{5}{3\sqrt5}\right)^T$，$q_3=\frac{\xi_3}{\|\xi_3\|}=\left(-\frac13,-\frac23,\frac23\right)^T$。按 $\lambda=2,2,-7$ 的顺序把 $q_1,q_2,q_3$ 按列排成

$$
Q=\begin{pmatrix}-\frac{2}{\sqrt5}&\frac{2}{3\sqrt5}&-\frac13\\\frac{1}{\sqrt5}&\frac{4}{3\sqrt5}&-\frac23\\0&\frac{5}{3\sqrt5}&\frac23\end{pmatrix},
\qquad Q^TAQ=Q^{-1}AQ=\operatorname{diag}(2,2,-7).
$$

</details>

## 易错与检查

1. **先查定义边界。** 特征向量必须非零，特征值可以为零；同一特征值的非零线性组合仍是特征向量，不同特征值的特征向量之和一般不是特征向量。$A^*$ 在本专题中是伴随矩阵，使用 $A^*=|A|A^{-1}$ 前要先确认 $A$ 可逆。
2. **分清特征值与矩阵多项式。** 由 $A\alpha=\lambda\alpha$ 得 $f(A)\alpha=f(\lambda)\alpha$；若 $f(\lambda)=0$，则 $f(A)\alpha=0$，不能把对应的非零向量称为 $f(A)$ 的特征向量。$f(A)=O$ 只能说明特征值都是 $f$ 的根，不能说明 $f$ 的根都是特征值。
3. **相似看多项式，对角化看重数。** 相似必定特征多项式、迹、行列式、秩以及各 $r(\lambda E-A)$ 都相同，但这些相同不足以推出相似。可对角化的判据是每个特征值的几何重数 $n-r(\lambda_iE-A)$ 等于代数重数 $k_i$；有 $n$ 个不同特征值只是充分条件。
4. **对角化求幂要对齐顺序。** 由 $AP=P\Lambda$ 得 $A^k=P\Lambda^kP^{-1}$，$P$ 的列必须是线性无关的特征向量，并与 $\Lambda$ 的对角元一一对应。求出 $P$ 后可用 $AP=P\Lambda$ 或 $P^{-1}AP=\Lambda$ 验算。
5. **正交对角化要查正交性。** 实对称矩阵不同特征值的特征向量已正交，同一重特征值的基础解系要先施密特正交化再单位化；最后检查 $Q$ 的列两两正交且模长为 $1$。常用校验：特征值之和等于迹，特征值之积等于行列式；实对称矩阵的秩等于非零特征值按重数计的总个数。

## 关联阅读

- [线性代数总览](../index.md)
- [专题一：矩阵运算、抽象行列式与高次幂](../topics/01-matrix-operations.md)
- [专题五（选学）：线性空间、线性变换与欧氏空间](../topics/05-linear-spaces-and-transformations.md)：换基下的矩阵、正交补与实对称矩阵的正交特征基。
- [Transformer 论文精读](../../../research/ai-core/transformer.md)

实对称矩阵的正交对角化（谱定理）是主成分分析等方法的基础：协方差矩阵是实对称半正定矩阵，可以正交对角化，特征向量给出主方向。Transformer 中的注意力权重矩阵一般不是对称矩阵，不能直接把它当作协方差矩阵作正交对角化；两者的联系应落实在对矩阵分解的理解上，而不是形式类比。
