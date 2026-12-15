---
title: "03 向量组"
description: "整理向量组的内积与线性相关性、极大无关组、等价、基与坐标变换、生成空间维数及历年真题。"
type: note
domain: learn
tags:
  - 线性代数
  - 向量组
  - 线性相关
  - 向量空间
created: 2026-12-15
updated: 2026-12-16
---

# 03 向量组

本篇覆盖《线性代数考点汇总》第 27–36 页。标题带 `*` 的小节为选学 / 拓展内容；除特别说明外，$\alpha_i,\beta_i$ 均为同维实列向量，$\mathrm{T}$ 表示转置。

## 向量的内积与线性相关性

### 内积、长度与正交

设 $\alpha=(a_1,\ldots,a_n)^{\mathrm T}$、$\beta=(b_1,\ldots,b_n)^{\mathrm T}$ 为 $n$ 维实列向量，定义内积

$$
(\alpha,\beta)=\alpha^{\mathrm T}\beta=\sum_{i=1}^{n}a_i b_i.
$$

- **长度与单位化**：$\|\alpha\|=\sqrt{(\alpha,\alpha)}$。当 $\alpha\ne0$ 时，$\frac{\alpha}{\|\alpha\|}$ 是与 $\alpha$ 同方向的单位向量。
- **正交**：若 $(\alpha,\beta)=0$，则称 $\alpha$ 与 $\beta$ 正交。零向量与任意同维向量正交；一个向量与自身正交当且仅当它是零向量。

### 线性组合与线性表示

若存在实数 $k_1,\ldots,k_s$，使

$$
\beta=\sum_{i=1}^{s}k_i\alpha_i,
$$

则称 $\beta$ 是 $\alpha_1,\ldots,\alpha_s$ 的线性组合，也称 $\beta$ 可由 $\alpha_1,\ldots,\alpha_s$ 线性表示。

### 线性相关与线性无关

对向量组 $\alpha_1,\ldots,\alpha_s$：

- 若存在**不全为零**的实数 $k_1,\ldots,k_s$，使 $\sum_{i=1}^{s}k_i\alpha_i=0$，则称向量组线性相关。
- 若只有当 $k_1=\cdots=k_s=0$ 时才有 $\sum_{i=1}^{s}k_i\alpha_i=0$，则称向量组线性无关。

### 判定与常用性质

将 $n$ 维列向量组排成 $n\times s$ 矩阵 $A=(\alpha_1,\ldots,\alpha_s)$，则 $\alpha_1,\ldots,\alpha_s$ 线性相关 $\iff r(A)<s$。

当 $s\ge2$ 时，线性相关还等价于：至少有一个向量可由其余 $s-1$ 个向量线性表示。由此得到以下常用判定：

- $n$ 个 $n$ 维向量线性相关 $\iff$ $\begin{vmatrix}\alpha_1&\cdots&\alpha_n\end{vmatrix}=0$。
- 任意 $s>n$ 个 $n$ 维向量必线性相关（特别地，$n+1$ 个 $n$ 维向量必线性相关）。
- 含零向量的向量组必线性相关；单个非零向量线性无关。

**部分与整体**：部分组线性相关，则整体线性相关；整体线性无关，则任一部分组线性无关。

**接长与截短**：线性无关的向量组，各向量增加对应分量后仍线性无关；线性相关的向量组，各向量截去对应分量后仍线性相关。

**扩维唯一表示**：若 $\alpha_1,\ldots,\alpha_m$ 线性无关，而 $\alpha_1,\ldots,\alpha_m,\beta$ 线性相关，则 $\beta$ 可由前者唯一线性表示。事实上，由相关性得 $\sum_{i=1}^{m}k_i\alpha_i+k\beta=0$ 且系数不全为零；若 $k=0$，与前者无关矛盾，故 $k\ne0$，于是 $\beta=-\sum_{i=1}^{m}\frac{k_i}{k}\alpha_i$。若有两种表示，相减即得前者的一个非零线性组合为零，与无关性矛盾。

::: warning 易错
- 线性相关要求存在**不全为零**的系数；全取零总能得到零组合，不能据此判相关。
- 整体无关可推出部分无关，但部分无关不能推出整体无关；接长、截短的推理方向不要写反。
- $\alpha$ 与自身正交则 $(\alpha,\alpha)=0$，而实向量的长度平方非负，故只能有 $\alpha=0$。
:::

::: tip 记忆
判相关先“作列矩阵、看秩是否少于列数”；判含零、超维、部分相关时可直接出结论。
:::

### 2020–2021 A 卷 · 第六题（12 分）

**题干**

已知向量组 $\alpha_1,\alpha_2,\ldots,\alpha_s$（$s\ge1$）线性无关，讨论向量组
$\alpha_1+\alpha_2,\ \alpha_2+\alpha_3,\ \ldots,\ \alpha_s+\alpha_1$ 的线性相关性。

<details>
<summary>查看解答</summary>

**解答**

约定下标循环。当 $s=1$ 时，待判组只有 $2\alpha_1$，线性无关；当 $s=2$ 时，两向量均为 $\alpha_1+\alpha_2$，线性相关。以下设 $s\ge3$，令 $k_1(\alpha_1+\alpha_2)+k_2(\alpha_2+\alpha_3)+\cdots+k_s(\alpha_s+\alpha_1)=0$。

按 $\alpha_1,\ldots,\alpha_s$ 重新合并，得 $(k_1+k_s)\alpha_1+(k_1+k_2)\alpha_2+\cdots+(k_{s-1}+k_s)\alpha_s=0$。

因 $\alpha_1,\ldots,\alpha_s$ 线性无关，各项系数均为零。由中间各式依次得
$k_2=-k_1,\ k_3=k_1,\ \ldots,\ k_s=(-1)^{s-1}k_1$，再代入首项关系 $k_1+k_s=0$，得到 $\bigl[1+(-1)^{s-1}\bigr]k_1=0$。

- 当 $s$ 为奇数时，$s-1$ 为偶数，括号内为 $2\ne0$，故 $k_1=0$，进而所有 $k_i=0$。此时向量组线性无关。
- 当 $s$ 为偶数时，$s-1$ 为奇数，括号内为 $0$。取 $k_i=(-1)^{i-1}$，即 $k_1=1,k_2=-1,\ldots,k_s=-1$，系数不全为零，故向量组线性相关。

**结论**：$s$ 为奇数时线性无关；$s$ 为偶数时线性相关。$s=1$ 时也符合该结论。

</details>

### 2019–2020 A 卷 · 第八题（6 分）

**题干**

已知向量组 $\alpha_1,\alpha_2,\ldots,\alpha_m$ 线性无关，
$\beta_i=\sum_{j=1}^{m}b_{ji}\alpha_j$（$i=1,2,\ldots,n$）。求证：如果 $\beta_1,\beta_2,\ldots,\beta_n$ 线性相关，那么 $r(B)<n$，其中 $B=(b_{ij})_{m\times n}$。

<details>
<summary>查看解答</summary>

**解答**

按列写成矩阵乘法：$(\beta_1,\beta_2,\ldots,\beta_n)=(\alpha_1,\alpha_2,\ldots,\alpha_m)B$。

因 $\beta_1,\ldots,\beta_n$ 线性相关，存在非零列向量 $x=(x_1,\ldots,x_n)^{\mathrm T}$，使 $(\beta_1,\beta_2,\ldots,\beta_n)x=(\alpha_1,\alpha_2,\ldots,\alpha_m)(Bx)=0$。

记 $Bx=(y_1,\ldots,y_m)^{\mathrm T}$，则 $\sum_{j=1}^{m}y_j\alpha_j=0$。由 $\alpha_1,\ldots,\alpha_m$ 线性无关，必有 $y_1=\cdots=y_m=0$，即 $Bx=0$。

于是 $B$ 的 $n$ 个列向量存在非零线性组合为零，故 $B$ 的列向量组线性相关，从而 $r(B)<n$。

</details>

## 极大线性无关组与向量组的秩

- **极大线性无关组**：若部分组 $\alpha_{i_1},\ldots,\alpha_{i_r}$ 线性无关，且向其中添入原向量组的任一其他向量后都变为线性相关，则称它是原向量组的一个极大线性无关组。
- **向量组的秩**：同一向量组的所有极大线性无关组所含向量个数相同，这个数称为向量组的秩，记作 $r(\alpha_1,\ldots,\alpha_s)$。
- **三秩相等定理**：矩阵 $A$ 的秩等于其行向量组的秩，也等于其列向量组的秩。
- **推论**：若 $r(\alpha_1,\ldots,\alpha_s)=r$，则其中任意 $r$ 个线性无关的向量都构成极大线性无关组。

### 用初等行变换求极大线性无关组与线性表示

将向量组按列排成矩阵 $A=(\alpha_1,\ldots,\alpha_s)$，作初等行变换化为行最简形 $B$：

1. $B$ 中各主元所在的列，对应原向量组的一个极大线性无关组。
2. 对其余非主元列，读出主元行上的数值。若主元列为 $j_1,\ldots,j_r$，非主元列 $k$ 的相应数值为 $c_1,\ldots,c_r$，则 $\alpha_k=c_1\alpha_{j_1}+\cdots+c_r\alpha_{j_r}$。

这里必须把原向量组按**列**排列并作**初等行变换**；列变换会改变列向量之间的线性关系，不能直接用来读表示系数。

### 2023–2024 A 卷 · 一（7）

**题干**

若向量组 $\alpha_1=(a,1,-1,1)^{\mathrm T}$、$\alpha_2=(1,1,b,a)^{\mathrm T}$、$\alpha_3=(1,a,-1,1)^{\mathrm T}$ 线性相关，且其中任意两个向量线性无关，则 $ab=\underline{\qquad}$。

<details>
<summary>查看解答</summary>

**解答**

三向量线性相关而任意两个线性无关，故 $\alpha_1,\alpha_3$ 构成一个极大线性无关组，$\alpha_2$ 可由它们唯一表示。设 $\alpha_2=\lambda\alpha_1+\mu\alpha_3$。

比较对应分量，得

$$
\begin{cases}
a\lambda+\mu=1,\quad \lambda+a\mu=1,\quad -\lambda-\mu=b,\quad \lambda+\mu=a.
\end{cases}
$$

后两式相加得 $a+b=0$，即 $b=-a$。前两式相加得 $(a+1)(\lambda+\mu)=2$。

代入 $\lambda+\mu=a$，得 $a(a+1)=2$，即 $(a-1)(a+2)=0$。

所以 $a=1$ 或 $a=-2$。若 $a=1$，则 $\alpha_1=\alpha_3=(1,1,-1,1)^{\mathrm T}$，与“任意两个向量线性无关”矛盾；故 $a=-2$，进而 $b=-a=2$。此时 $\lambda=\mu=-1$ 满足全部四式，且 $ab=(-2)\cdot2=-4$。

</details>

### 2020–2021 A 卷 · 第七题（6 分）

**题干**

设 $A=\alpha\alpha^{\mathrm T}+\beta\beta^{\mathrm T}$，其中 $\alpha,\beta$ 为 $3$ 维列向量，$\alpha^{\mathrm T},\beta^{\mathrm T}$ 分别为它们的转置。证明：

(1) $r(A)\le2$；

(2) 若 $\alpha,\beta$ 线性相关，则 $r(A)<2$。

<details>
<summary>查看解答</summary>

**解答**

(1) 对任一列向量 $\gamma$，矩阵 $\gamma\gamma^{\mathrm T}$ 的每一列都是 $\gamma$ 的实数倍，故 $r(\gamma\gamma^{\mathrm T})=r(\gamma)\le1$。由矩阵和的秩不等式，

$$
r(A)=r(\alpha\alpha^{\mathrm T}+\beta\beta^{\mathrm T})
\le r(\alpha\alpha^{\mathrm T})+r(\beta\beta^{\mathrm T})
=r(\alpha)+r(\beta)\le1+1=2.
$$

(2) 若 $\alpha,\beta$ 线性相关，且 $\beta=0$，则 $A=\alpha\alpha^{\mathrm T}$，从而 $r(A)=r(\alpha)\le1<2$。

若 $\beta\ne0$，则可设 $\alpha=k\beta$（$k\in\mathbb R$）。代入得 $A=(k\beta)(k\beta)^{\mathrm T}+\beta\beta^{\mathrm T}=(k^2+1)\beta\beta^{\mathrm T}$。

由于 $k$ 为实数，$k^2+1\ne0$，故 $r(A)=r(\beta\beta^{\mathrm T})=r(\beta)\le1<2$。

</details>

### 2023–2024 A 卷 · 第三题（12 分）

**题干**

已知向量组 $\alpha_1=(1,1,1,1)^{\mathrm T}$、$\alpha_2=(2,3,4,3)^{\mathrm T}$、$\alpha_3=(1,0,-1,0)^{\mathrm T}$、$\alpha_4=(1,3,6,4)^{\mathrm T}$。求向量组的一个极大线性无关组，并把不在该极大无关组中的向量用该极大线性无关组线性表示出来。

<details>
<summary>查看解答</summary>

**解答**

将四个列向量排成矩阵并作初等行变换：

$$
\begin{pmatrix}1&2&1&1\\1&3&0&3\\1&4&-1&6\\1&3&0&4\end{pmatrix}
\xrightarrow{r_2-r_1,\ r_3-r_1,\ r_4-r_1}
\begin{pmatrix}1&2&1&1\\0&1&-1&2\\0&2&-2&5\\0&1&-1&3\end{pmatrix}
\xrightarrow{r_3-2r_2,\ r_4-r_2}
\begin{pmatrix}1&2&1&1\\0&1&-1&2\\0&0&0&1\\0&0&0&1\end{pmatrix}.
$$

$$
\xrightarrow{r_4-r_3,\ r_2-2r_3,\ r_1-r_3}
\begin{pmatrix}1&2&1&0\\0&1&-1&0\\0&0&0&1\\0&0&0&0\end{pmatrix}
\xrightarrow{r_1-2r_2}
\begin{pmatrix}1&0&3&0\\0&1&-1&0\\0&0&0&1\\0&0&0&0\end{pmatrix}.
$$

主元位于第 $1,2,4$ 列，故 $\alpha_1,\alpha_2,\alpha_4$ 是一个极大线性无关组。第 $3$ 列对应的表示系数为 $3,-1,0$，所以 $\alpha_3=3\alpha_1-\alpha_2$。

直接回代可验证：$3\alpha_1-\alpha_2=3(1,1,1,1)^{\mathrm T}-(2,3,4,3)^{\mathrm T}=(1,0,-1,0)^{\mathrm T}=\alpha_3$。

</details>

### 2025–2026 A 卷 · 第四题（12 分）

**题干**

已知向量组
$\alpha_1=(1+a,1,1,1)^{\mathrm T}$，
$\alpha_2=(2,2+a,2,2)^{\mathrm T}$，
$\alpha_3=(3,3,3+a,3)^{\mathrm T}$，
$\alpha_4=(4,4,4,4+a)^{\mathrm T}$。

(1)（5 分）$a$ 为何值时，向量组线性相关？

(2)（7 分）当向量组线性相关时，求一个极大无关组，并把其余向量用该极大无关组线性表示。

<details>
<summary>查看解答</summary>

**解答**

(1) 四个 $4$ 维列向量线性相关，当且仅当 $\begin{vmatrix}\alpha_1&\alpha_2&\alpha_3&\alpha_4\end{vmatrix}=0$。矩阵每行元素之和均为 $a+10$。把第 $2,3,4$ 列加到第 $1$ 列并提出公因子，再用第 $1$ 行消去其余各行：

$$
\begin{vmatrix}1+a&2&3&4\\1&2+a&3&4\\1&2&3+a&4\\1&2&3&4+a\end{vmatrix}
=(a+10)
\begin{vmatrix}1&2&3&4\\1&2+a&3&4\\1&2&3+a&4\\1&2&3&4+a\end{vmatrix}
=(a+10)
\begin{vmatrix}1&2&3&4\\0&a&0&0\\0&0&a&0\\0&0&0&a\end{vmatrix}
=a^3(a+10).
$$

令其为零，得 $a=0$ 或 $a=-10$。故当且仅当 $a=0$ 或 $a=-10$ 时，向量组线性相关。

(2) 分两种情形求极大无关组。

当 $a=0$ 时，$\alpha_1=(1,1,1,1)^{\mathrm T}$，$\alpha_2,\alpha_3,\alpha_4$ 均为 $\alpha_1$ 的倍数，故 $\alpha_1$ 是一个极大线性无关组，且 $\alpha_2=2\alpha_1,\ \alpha_3=3\alpha_1,\ \alpha_4=4\alpha_1$。

当 $a=-10$ 时，对 $(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$ 作初等行变换：

$$
\begin{pmatrix}-9&2&3&4\\1&-8&3&4\\1&2&-7&4\\1&2&3&-6\end{pmatrix}
\xrightarrow{r_1-r_4,\ r_2-r_4,\ r_3-r_4}
\begin{pmatrix}-10&0&0&10\\0&-10&0&10\\0&0&-10&10\\1&2&3&-6\end{pmatrix}
\xrightarrow{-\frac{1}{10}r_1,\ -\frac{1}{10}r_2,\ -\frac{1}{10}r_3}
\begin{pmatrix}1&0&0&-1\\0&1&0&-1\\0&0&1&-1\\1&2&3&-6\end{pmatrix}.
$$

$$
\xrightarrow{r_4-r_1-2r_2-3r_3}
\begin{pmatrix}1&0&0&-1\\0&1&0&-1\\0&0&1&-1\\0&0&0&0\end{pmatrix}.
$$

由此得 $\alpha_1,\alpha_2,\alpha_3$ 是一个极大线性无关组，且 $\alpha_4=-\alpha_1-\alpha_2-\alpha_3$。

</details>

## 线性表示与向量组等价

### 单个向量的线性表示

设 $A=(\alpha_1,\ldots,\alpha_s)$，则 $\beta$ 可由 $\alpha_1,\ldots,\alpha_s$ 线性表示，当且仅当 $r(A)=r(A,\beta)$。

按秩还可细分：

- $r(A)=r(A,\beta)=s$：$\beta$ 可唯一线性表示；
- $r(A)=r(A,\beta)<s$：$\beta$ 有无穷多种线性表示；
- $r(A)<r(A,\beta)$：$\beta$ 不可线性表示。

### 向量组的线性表示与等价

设 $A=(\alpha_1,\ldots,\alpha_s)$、$B=(\beta_1,\ldots,\beta_t)$，则：

- **秩判别法**：$B$ 可由 $A$ 线性表示 $\iff r(A,B)=r(A)$，其中 $(A,B)$ 是两组列向量并排成的矩阵。
- **必要条件**：若 $B$ 可由 $A$ 线性表示，则 $r(B)\le r(A)$。这只是必要条件，不是充分条件。
- **以少表多**：若 $\beta_1,\ldots,\beta_t$ 可由 $\alpha_1,\ldots,\alpha_s$ 线性表示，且 $t>s$，则 $r(B)\le r(A)\le s<t$，故 $\beta_1,\ldots,\beta_t$ 必线性相关。等价地说，线性无关组若能由另一组线性表示，则它所含向量个数不超过后者。
- **等价**：若两组向量能相互线性表示，则称它们等价，其充要条件为 $r(A)=r(B)=r(A,B)$。

- **常用推论**：若 $r(A)=r(B)$，且其中一组能由另一组单向线性表示，则 $r(A,B)=r(A)=r(B)$，两组必等价。

::: warning 易错
$r(B)\le r(A)$ 只说明以少表多的必要性和秩的约束；仅有两组秩相等并不能推出等价，必须同时满足可相互线性表示（或 $r(A)=r(B)=r(A,B)$）。
:::

### 2025–2026 A 卷 · 一（5）

**题干**

设向量 $\beta$ 可由向量组 $\alpha_1,\alpha_2,\ldots,\alpha_m$ 线性表示，但不能由向量组 (I) $\alpha_1,\alpha_2,\ldots,\alpha_{m-1}$ 线性表示。已知向量组 (II) $\alpha_1,\alpha_2,\ldots,\alpha_{m-1},\beta$，那么（ ）。

A. $\alpha_m$ 不能由 (I) 线性表示，也不能由 (II) 线性表示

B. $\alpha_m$ 不能由 (I) 线性表示，但可以由 (II) 线性表示

C. $\alpha_m$ 可以由 (I) 线性表示，也可以由 (II) 线性表示

D. $\alpha_m$ 可以由 (I) 线性表示，但不能由 (II) 线性表示

<details>
<summary>查看解答</summary>

**解答**

由题意，存在实数 $k_1,\ldots,k_m$，使 $\beta=\sum_{i=1}^{m-1}k_i\alpha_i+k_m\alpha_m$。

因 $\beta$ 不能由 (I) 线性表示，必有 $k_m\ne0$。于是 $\alpha_m=\frac{1}{k_m}\beta-\sum_{i=1}^{m-1}\frac{k_i}{k_m}\alpha_i$，

故 $\alpha_m$ 可以由 (II) 线性表示。

若 $\alpha_m$ 也能由 (I) 线性表示，代入 $\beta$ 的表达式便推出 $\beta$ 可由 (I) 线性表示，与题设矛盾。因此 $\alpha_m$ 不能由 (I) 线性表示。选 **B**。

</details>

### 2019–2020 A 卷 · 一（7）

**题干**

设 $\alpha_1=(1,-1,0)$、$\alpha_2=(4,2,a+2)$、$\alpha_3=(2,4,3)$、$\alpha_4=(1,a,1)$。若 $\alpha_1,\alpha_2,\alpha_3,\alpha_4$ 中任意两个向量都与另外两个向量等价，则 $a=\underline{\qquad}$。

<details>
<summary>查看解答</summary>

**解答**

任取两个向量，它们张成的空间维数至多为 $2$；这组向量又能与其余两个向量等价，故四个向量都落在同一个维数不超过 $2$ 的空间中，从而 $r(\alpha_1,\alpha_2,\alpha_3,\alpha_4)\le2$。

又 $\alpha_1$ 与 $\alpha_3$ 不成比例，线性无关，故总秩至少为 $2$，于是总秩恰为 $2$。

以四个向量为列，作初等行变换：

$$
\begin{pmatrix}1&4&2&1\\-1&2&4&a\\0&a+2&3&1\end{pmatrix}
\xrightarrow{r_2+r_1}
\begin{pmatrix}1&4&2&1\\0&6&6&a+1\\0&a+2&3&1\end{pmatrix}
\xrightarrow{6r_3-(a+2)r_2}
\begin{pmatrix}1&4&2&1\\0&6&6&a+1\\0&0&6(1-a)&(1-a)(a+4)\end{pmatrix}.
$$

矩阵的前两行已给出秩 $2$，故第三行必须全为零：$6(1-a)=0,\ (1-a)(a+4)=0$。

解得 $a=1$。当 $a=1$ 时，四列互不成比例，任意两列的秩均为 $2$，而四个向量的总秩也为 $2$。因此任取一列对与其余两列，三者秩均为 $2$，满足等价条件。故填 $a=1$。

</details>

### 2011–2012 A 卷 · 二（4）

**题干**

向量组 $\alpha_1,\alpha_2,\alpha_3,\alpha_4$ 线性无关，则与该向量组等价的向量组是（ ）。

A. $\alpha_1+\alpha_2,\ \alpha_2+\alpha_3,\ \alpha_3+\alpha_4,\ \alpha_4+\alpha_1$

B. $\alpha_1+\alpha_2,\ \alpha_2+\alpha_3,\ \alpha_3+\alpha_4$

C. $\alpha_1+\alpha_2,\ \alpha_2-\alpha_3,\ \alpha_3+\alpha_4,\ \alpha_4-\alpha_1$

D. $\alpha_1,\ \alpha_1+\alpha_2,\ \alpha_2+\alpha_3,\ \alpha_3+\alpha_4,\ \alpha_4-\alpha_1$

<details>
<summary>查看解答</summary>

**解答**

原向量组线性无关，秩为 $4$。四个选项中的向量都可由原向量组线性表示，所以选项向量组与原组等价，当且仅当选项向量组的秩也为 $4$。

- B 仅含 $3$ 个向量，秩至多为 $3$。
- A 中向量满足

  $$
  (\alpha_1+\alpha_2)-(\alpha_2+\alpha_3)+(\alpha_3+\alpha_4)-(\alpha_4+\alpha_1)=0,
  $$

  故线性相关，秩至多为 $3$。
- C 中向量满足

  $$
  (\alpha_1+\alpha_2)-(\alpha_2-\alpha_3)-(\alpha_3+\alpha_4)+(\alpha_4-\alpha_1)=0,
  $$

  故线性相关，秩至多为 $3$。
- D 的前四个向量依次作差可逐个表出原向量。记

  $$
  \begin{aligned}
  \alpha_1&=\alpha_1,\quad \alpha_2=(\alpha_1+\alpha_2)-\alpha_1,\\
  \alpha_3&=(\alpha_2+\alpha_3)-(\alpha_1+\alpha_2)+\alpha_1,\quad \alpha_4=(\alpha_3+\alpha_4)-(\alpha_2+\alpha_3)+(\alpha_1+\alpha_2)-\alpha_1.
  \end{aligned}
  $$

  因此原向量组可由 D 的前四个向量表出，D 的第五个向量 $\alpha_4-\alpha_1$ 自然也在这个表示范围内。两组可相互线性表示，秩同为 $4$。

选 **D**。

</details>

## *向量空间、基与维数（选学 / 拓展）

- **实线性空间**：设 $V$ 为非空集合，其上定义了加法和实数乘运算。若 $V$ 对这两种运算封闭，并满足八条线性运算律，则称 $V$ 为实线性空间。
- **向量空间（子空间）**：设 $V$ 是 $\mathbb R^n$ 的非空子集。只要 $V$ 对向量加法和数乘封闭（等价于：对任意 $\alpha,\beta\in V$ 及 $k,l\in\mathbb R$，均有 $k\alpha+l\beta\in V$），就称 $V$ 为 $\mathbb R^n$ 的子空间，又称向量空间。子空间必含零向量。
- **生成空间**：向量组 $\alpha_1,\ldots,\alpha_m\in\mathbb R^n$ 的全体线性组合构成的向量空间，称为由该向量组生成的空间，记作 $L(\alpha_1,\ldots,\alpha_m)$。其维数等于该向量组的秩 $r(\alpha_1,\ldots,\alpha_m)$。

### 2012–2013 A 卷 · 一（10）

**题干**

设 $V$ 为全体 $m\times n$ 实矩阵的集合，按矩阵的加法与数乘运算，$V$ ______（填“是”或“不是”）实线性空间。

<details>
<summary>查看解答</summary>

**解答**

任意两个 $m\times n$ 实矩阵之和仍为 $m\times n$ 实矩阵，任意实数与 $m\times n$ 实矩阵之积仍为 $m\times n$ 实矩阵，故对加法与数乘封闭；矩阵的加法与数乘满足线性空间的全部八条运算律。因此填 **是**。

</details>

### 2025–2026 A 卷 · 一（1）

**题干**

由向量 $(1,1,1)^{\mathrm T}$、$(1,0,1)^{\mathrm T}$、$(2,1,2)^{\mathrm T}$ 生成的空间的维数为（ ）。

A. $3$　　B. $2$　　C. $1$　　D. $0$

<details>
<summary>查看解答</summary>

**解答**

生成空间的维数等于该向量组的秩。将三个列向量排成矩阵并作初等行变换：

$$
\begin{pmatrix}1&1&2\\1&0&1\\1&1&2\end{pmatrix}
\xrightarrow{r_2-r_1,\ r_3-r_1}
\begin{pmatrix}1&1&2\\0&-1&-1\\0&0&0\end{pmatrix}.
$$

矩阵的秩为 $2$，故生成空间的维数为 $2$。选 **B**。

</details>

### 2025–2026 B 卷 · 一（2）

**题干：** 由向量 $(2,3,1)^{\mathrm T}$、$(1,2,1)^{\mathrm T}$、$(3,2,-1)^{\mathrm T}$ 生成的空间的维数为（ ）。

A. $0$　　B. $1$　　C. $2$　　D. $3$

**年份卷别标签：** 2025–2026 B 卷 · 一（2）

<details>
<summary>查看解答</summary>

**解答：** 有限个向量生成的空间的维数等于该向量组的秩。把三个向量作为列向量拼成矩阵，只作初等行变换：

$$
\begin{pmatrix}2&1&3\\3&2&2\\1&1&-1\end{pmatrix}
\xrightarrow{r_1\leftrightarrow r_3}
\begin{pmatrix}1&1&-1\\3&2&2\\2&1&3\end{pmatrix}
\xrightarrow[r_3-2r_1]{r_2-3r_1}
\begin{pmatrix}1&1&-1\\0&-1&5\\0&-1&5\end{pmatrix}
\xrightarrow{r_3-r_2}
\begin{pmatrix}1&1&-1\\0&-1&5\\0&0&0\end{pmatrix}.
$$

行阶梯形有 $2$ 个非零行，故 $r=2$，生成空间的维数为 $2$。选 **C**。

**辨析：** 求的是 span 的维数，也就是向量组的秩，不是向量个数 $3$；也不要把三个向量组成 $3\times3$ 矩阵后只看行列式是否非零就下结论。这里行列式为零只说明三者线性相关，进一步行变换才能确定秩为 $2$、不是 $1$。

</details>

### 基、维数与坐标

设 $V$ 是向量空间。若 $\alpha_1,\ldots,\alpha_r\in V$ 线性无关，且能线性表示 $V$ 中任一向量，则称它们是 $V$ 的一组基，向量个数 $r$ 称为 $V$ 的维数，记作 $\dim V=r$；零空间的维数为 $0$。

对任一 $\alpha\in V$，若 $\alpha=\sum_{i=1}^{r}x_i\alpha_i$，则称 $(x_1,\ldots,x_r)^{\mathrm T}$ 为 $\alpha$ 在该基下的坐标。坐标是唯一的。

### 2013–2014 卷 · 一（8）

**题干**

向量空间 $V=\{(x_1,x_2,x_3)\mid x_1+x_2+x_3=0\}$ 的一组基底为 ______。

<details>
<summary>查看解答</summary>

**解答**

由约束条件得 $x_1=-x_2-x_3$，其中 $x_2,x_3$ 是两个自由分量。因此 $V$ 中任一元素均可唯一表为

$$
(x_1,x_2,x_3)=x_2(-1,1,0)+x_3(-1,0,1).
$$

又 $(-1,1,0)$ 与 $(-1,0,1)$ 不成比例、线性无关，故它们构成 $V$ 的一组基。可填 $\{(-1,1,0),\,(-1,0,1)\}$。

</details>

## *基变换与坐标变换（选学 / 拓展）

### 基变换与过渡矩阵

设 $(\alpha_1,\ldots,\alpha_n)$ 与 $(\beta_1,\ldots,\beta_n)$ 是 $n$ 维向量空间 $V$ 的两组基。若

$$
(\beta_1,\ldots,\beta_n)=(\alpha_1,\ldots,\alpha_n)P,
$$

则称可逆方阵 $P$ 为由基 $\alpha_1,\ldots,\alpha_n$ 到基 $\beta_1,\ldots,\beta_n$ 的过渡矩阵。$P$ 的第 $j$ 列就是 $\beta_j$ 在基 $\alpha_1,\ldots,\alpha_n$ 下的坐标。

在 $\mathbb R^n$ 中，对分块矩阵 $(\alpha_1,\ldots,\alpha_n\mid\beta_1,\ldots,\beta_n)$ 作初等行变换，化为 $(E\mid P)$，即得过渡矩阵 $P$。

### 坐标变换公式

设向量 $\alpha\in V$ 在两组基 $\alpha_1,\ldots,\alpha_n$ 与 $\beta_1,\ldots,\beta_n$ 下的坐标分别为 $X$ 与 $Y$。由

$$
(\alpha_1,\ldots,\alpha_n)X=\alpha=(\beta_1,\ldots,\beta_n)Y=(\alpha_1,\ldots,\alpha_n)PY
$$

及坐标的唯一性，得

$$
X=PY\iff Y=P^{-1}X.
$$

::: warning 易错
注意“基”和“坐标”的变换方向相反：基满足 $(\beta)=(\alpha)P$，而同一向量的旧坐标 $X$ 与新坐标 $Y$ 满足 $X=PY$、$Y=P^{-1}X$。不要把过渡矩阵直接乘到新坐标上求旧坐标，或反向使用。
:::

### 2025–2026 B 卷 · 第三题（12 分）

**题干**

设向量
$\alpha_1=(1,0,1)^{\mathrm T}$，$\alpha_2=(-1,0,0)^{\mathrm T}$，$\alpha_3=(0,1,1)^{\mathrm T}$，
$\beta_1=(1,2,3)^{\mathrm T}$，$\beta_2=(2,2,1)^{\mathrm T}$，$\beta_3=(3,4,3)^{\mathrm T}$。

(1) 证明：$\alpha_1,\alpha_2,\alpha_3$ 是 $\mathbb R^3$ 的一组基。

(2) 求矩阵 $P$，使得 $(\beta_1,\beta_2,\beta_3)=(\alpha_1,\alpha_2,\alpha_3)P$，进而证明 $\beta_1,\beta_2,\beta_3$ 也是 $\mathbb R^3$ 的一组基。

(3) 若向量 $\alpha$ 在基 $\beta_1,\beta_2,\beta_3$ 下的坐标是 $(2,3,-1)^{\mathrm T}$，求 $\alpha$ 在基 $\alpha_1,\alpha_2,\alpha_3$ 下的坐标。

<details>
<summary>查看解答</summary>

**解答**

(1) 记 $A=(\alpha_1,\alpha_2,\alpha_3)$。按第二行展开：

$$
|A|=
\begin{vmatrix}1&-1&0\\0&0&1\\1&0&1\end{vmatrix}
=-1\ne0.
$$

故 $\alpha_1,\alpha_2,\alpha_3$ 线性无关。$\mathbb R^3$ 中三个线性无关的向量构成一组基。

(2) 记 $B=(\beta_1,\beta_2,\beta_3)$。对 $(A\mid B)$ 作初等行变换：

$$
\left(\begin{array}{ccc|ccc}1&-1&0&1&2&3\\0&0&1&2&2&4\\1&0&1&3&1&3\end{array}\right)
\xrightarrow{r_3-r_1,\ r_2\leftrightarrow r_3}
\left(\begin{array}{ccc|ccc}1&-1&0&1&2&3\\0&1&1&2&-1&0\\0&0&1&2&2&4\end{array}\right)
\xrightarrow{r_2-r_3,\ r_1+r_2}
\left(\begin{array}{ccc|ccc}1&0&0&1&-1&-1\\0&1&0&0&-3&-4\\0&0&1&2&2&4\end{array}\right).
$$

后一箭头中先作 $r_2-r_3$，再以更新后的第 $2$ 行作 $r_1+r_2$。由此 $P=\begin{pmatrix}1&-1&-1\\0&-3&-4\\2&2&4\end{pmatrix}$。

算得 $|P|=-2\ne0$，故 $P$ 可逆。又 $B=AP$，由 $|A|\ne0$ 及 $P$ 可逆，得 $r(B)=r(AP)=3$。

因此 $\beta_1,\beta_2,\beta_3$ 线性无关，也构成 $\mathbb R^3$ 的一组基。

(3) 设该向量在基 $\alpha_1,\alpha_2,\alpha_3$ 下的坐标为 $X$，在基 $\beta_1,\beta_2,\beta_3$ 下的坐标为 $Y$。由坐标变换公式 $X=PY$，取 $Y=(2,3,-1)^{\mathrm T}$，得

$$
X=
\begin{pmatrix}1&-1&-1\\0&-3&-4\\2&2&4\end{pmatrix}
\begin{pmatrix}2\\3\\-1\end{pmatrix}
=\begin{pmatrix}0\\-5\\6\end{pmatrix}.
$$

故所求坐标为 $(0,-5,6)^{\mathrm T}$。

</details>

## 易错与检查

1. **相关性的量词**：线性相关是“存在不全为零的系数”，线性无关是“只有全零系数才使组合为零”；含零向量的组必相关，单个非零向量必无关。
2. **部分与整体、接长与截短**：部分相关可推整体相关，整体无关可推部分无关；无关组接长仍无关，相关组截短仍相关。逆命题不能随意使用。
3. **求极大无关组与表示系数**：必须把原向量组作列、只作初等行变换，化为行最简形后看主元列；极大无关组不唯一，但所含向量个数唯一，非主元列的系数要对应到原向量上。
4. **秩与等价**：$r(B)\le r(A)$ 只是 $B$ 可由 $A$ 表示的必要条件；两组秩相等也不够，必须满足 $r(A)=r(B)=r(A,B)$ 才能判定等价。
5. **选学内容的两个方向**：生成空间的维数等于生成向量组的秩；过渡矩阵满足 $(\beta)=(\alpha)P$，坐标满足 $X=PY$、$Y=P^{-1}X$，基变换与坐标变换方向相反。

章节导航：[线性代数总览](../index.md) · [下一章：04 线性方程组](./04-linear-equations.md)

延伸阅读：[专题五（选学）：线性空间、线性变换与欧氏空间](../topics/05-linear-spaces-and-transformations.md)——把本章的生成空间、基与维数、坐标变换放进抽象线性空间的统一框架。
