---
title: "专题五（选学）：线性空间、线性变换与欧氏空间"
description: "选学补充：线性空间与子空间、基与维数、坐标变换、线性变换的核与像、矩阵表示、欧氏空间内积、正交补与投影，把向量组、方程组、相似和二次型串成一条主线。"
type: note
domain: learn
tags:
  - 线性代数
  - 选学
  - 线性空间
  - 线性变换
  - 欧氏空间
created: 2026-12-16
updated: 2026-12-16
related:
  - /learn/linear-algebra/
  - /learn/linear-algebra/chapters/03-vector-systems
  - /learn/linear-algebra/chapters/04-linear-equations
  - /learn/linear-algebra/chapters/05-eigenvalues
  - /learn/linear-algebra/topics/04-equivalence-similarity-congruence
---

# 专题五（选学）：线性空间、线性变换与欧氏空间

本篇是超出《线性代数·考点汇总》主干内容的**选学补充**，不是原书章节。它的作用是把你已经会算的对象换成统一语言：向量组与秩对应“子空间、基、维数”，齐次方程组对应“核空间”，矩阵相似对应“同一个线性变换换一组基”，实对称矩阵正交对角化对应“欧氏空间里的正交特征基”。

如果正在准备期末考试或考研基础阶段，先把第 01–07 章和专题一至四打牢，本篇可先通读第一节和第五节中与考试直接衔接的部分，其余留作第二轮拓展。

## 一、线性空间、子空间、基与维数

### 1. 线性空间的定义与例子

设 $\mathbb{F}$ 是一个数域（常用 $\mathbb{R}$ 或 $\mathbb{C}$）。非空集合 $V$ 上定义了加法 $+$ 和数乘 $\cdot$，若对任意 $\alpha,\beta,\gamma\in V$、$k,l\in\mathbb{F}$ 满足八条运算律：

- 加法交换律、结合律，存在零元素 $0$，每个元素有负元素；
- 数乘结合律 $k(l\alpha)=(kl)\alpha$、单位律 $1\alpha=\alpha$；
- 分配律 $(k+l)\alpha=k\alpha+l\alpha$、$k(\alpha+\beta)=k\alpha+k\beta$，

则称 $V$ 是数域 $\mathbb{F}$ 上的**线性空间**（向量空间），其中的元素统称向量。这里的“向量”不一定是箭头或坐标列，可以是矩阵、多项式、函数。

常见例子及维数：

- 坐标向量空间 $\mathbb{F}^n$：$\dim=n$，标准基 $\varepsilon_1,\ldots,\varepsilon_n$；
- 全体 $m\times n$ 矩阵 $\mathbb{F}^{m\times n}$：$\dim=mn$，基为矩阵单位 $E_{ij}$；
- 次数不超过 $n$ 的多项式（连同零多项式）$\mathbb{F}[x]_{\le n}$：$\dim=n+1$，基 $1,x,\ldots,x^n$；
- $[a,b]$ 上连续实函数全体：是线性空间，但不是有限维的。

由公理可直接推出：$0\alpha=0$，$k0=0$，$(-1)\alpha=-\alpha$；且 $k\alpha=0$ 当且仅当 $k=0$ 或 $\alpha=0$。这些看似显然，但在抽象空间中也要从公理出发。

### 2. 子空间的判定

线性空间 $V$ 的非空子集 $W$ 称为**子空间**，若 $W$ 对加法和数乘封闭；等价的合并判据是

$$
\alpha,\beta\in W,\ k,l\in\mathbb{F}\quad\Longrightarrow\quad k\alpha+l\beta\in W.
$$

做题时先看“非空”（通常验证 $0\in W$），再验证对线性组合封闭。几个典型结论：

- 向量组 $\alpha_1,\ldots,\alpha_m$ 的全体线性组合构成 $V$ 的子空间，记为 $\operatorname{span}\{\alpha_1,\ldots,\alpha_m\}$ 或 $L(\alpha_1,\ldots,\alpha_m)$；
- 齐次线性方程组的解集 $N(A)=\{x:Ax=0\}$ 是 $\mathbb{F}^n$ 的子空间；
- 实对称矩阵全体、上三角矩阵全体都是矩阵空间的子空间；
- **非齐次方程组 $Ax=b$（$b\ne0$）的解集只要非空，就不是子空间**，因为它不含零向量。它是“特解 + 对应齐次方程组的解空间”的平移（仿射子集），不是线性子空间。

### 3. 线性相关、基、维数与坐标

在一般的线性空间中，线性相关、线性无关、由一个向量组生成子空间、极大线性无关组等定义与 $\mathbb{F}^n$ 中完全相同：只是把“列向量”替换为 $V$ 中的元素。

若 $V$ 中的向量组 $e_1,\ldots,e_n$ 线性无关，且 $V$ 中每个向量都能由它们线性表出，则称 $(e_1,\ldots,e_n)$ 为 $V$ 的一个**基**，$n$ 为**维数**，记 $\dim V=n$。约定 $\dim\{0\}=0$。可以证明：同一个有限维线性空间的不同基所含向量个数相同；$m$ 维空间的任意 $m+1$ 个向量必线性相关。

在基 $e=(e_1,\ldots,e_n)$ 下，任意 $\alpha\in V$ 有唯一表示

$$
\alpha=x_1e_1+x_2e_2+\cdots+x_ne_n,
$$

称列向量 $x=(x_1,\ldots,x_n)^{\mathrm T}$ 为 $\alpha$ 在该基下的**坐标**。映射 $\alpha\mapsto x$ 是保持加法与数乘的双射（线性同构），于是抽象的 $n$ 维空间可以放心地按 $\mathbb{F}^n$ 来算；但**坐标依赖基和基的排列顺序**，换一组基，坐标一般会变。

## 二、基变换、坐标变换与相似矩阵

这是把专题四“相似”与本章“同一线性变换”接起来的关键，也是符号最易混的一节。

设 $V$ 中有一组旧基 $\varepsilon=(\varepsilon_1,\ldots,\varepsilon_n)$ 和新基 $\varepsilon'=(\varepsilon'_1,\ldots,\varepsilon'_n)$。把新基向量用旧基表示：

$$
(\varepsilon'_1,\ldots,\varepsilon'_n)=(\varepsilon_1,\ldots,\varepsilon_n)P,
$$

其中 $P$ 的**第 $j$ 列**是新基向量 $\varepsilon'_j$ 在旧基 $\varepsilon$ 下的坐标。因为两组都是基，$P$ 可逆。$P$ 称为从旧基到新基的**过渡矩阵**（基变换矩阵）。

若向量 $\alpha$ 在旧基下坐标为 $x$、在新基下坐标为 $x'$，则

$$
\alpha=\varepsilon x=\varepsilon'x'=\varepsilon Px'
\quad\Longrightarrow\quad
x=Px'.
$$

这就是**坐标变换公式**：$x=Px'$，或写成 $x'=P^{-1}x$。注意过渡矩阵 $P$ 乘在新坐标 $x'$ 左边，而不是乘在旧坐标左边；这与二次型坐标变换 $x=Cy$ 的形式一致（当 $C=P$ 时）。

### 线性变换的矩阵与相似

再设 $T:V\to V$ 是线性变换。它关于旧基的矩阵 $A$ 的列由 $T(\varepsilon_j)$ 在旧基下的坐标组成，即

$$
(T\varepsilon_1,\ldots,T\varepsilon_n)=(\varepsilon_1,\ldots,\varepsilon_n)A.
$$

对基向量 $\varepsilon'_j$ 应用 $T$，并记 $T$ 在新基下的矩阵为 $B$：

$$
T(\varepsilon')=T(\varepsilon P)=T(\varepsilon)P=\varepsilon AP.
$$

而另一方面 $T(\varepsilon')=\varepsilon'B=\varepsilon PB$。由于 $\varepsilon$ 是一组基，比较系数得 $AP=PB$，即

$$
B=P^{-1}AP.
$$

这说明：**同一个线性变换在不同基下的矩阵是相似的；反过来，若 $B=P^{-1}AP$，则可以把它解释为同一变换换了一组基。** 专题四的相似标准形，本质上就是在所有基中挑选一组让矩阵最简单的基；若这组基全是特征向量，$B$ 就是对角矩阵。

::: warning 符号提醒
过渡矩阵 $P$ 的列是“新基在旧基下的坐标”，所以坐标变换是 $x=Px'$，而线性变换的矩阵是 $B=P^{-1}AP$。不要把基变换矩阵、坐标变换矩阵、两组基的排列顺序混用；遇到具体题时，先写清“从哪组基到哪组基”，再把新基向量一列一列放进矩阵。
:::

## 三、线性变换、核与像

设 $V,W$ 是同一数域 $\mathbb{F}$ 上的线性空间，映射 $T:V\to W$ 满足对任意 $\alpha,\beta\in V$、$k\in\mathbb{F}$：

$$
T(\alpha+\beta)=T\alpha+T\beta,\qquad T(k\alpha)=kT\alpha,
$$

则称 $T$ 为**线性变换**（线性映射）；等价的合并写法是 $T(k\alpha+l\beta)=kT\alpha+lT\beta$。由此立即得到 $T(0)=0$、$T(-\alpha)=-T\alpha$，且 $T$ 把线性组合变为线性组合：

$$
T\Bigl(\sum_i k_i\alpha_i\Bigr)=\sum_i k_iT(\alpha_i).
$$

### 1. 核、像与秩–零度定理

- **核（零空间）**：$\ker T=\{\alpha\in V:T\alpha=0\}$，它是 $V$ 的子空间；
- **像（值域）**：$\operatorname{Im}T=\{T\alpha:\alpha\in V\}$，它是 $W$ 的子空间。

$T$ 是单射（一一）当且仅当 $\ker T=\{0\}$；$T$ 是满射当且仅当 $\operatorname{Im}T=W$。有限维且 $\dim V=\dim W$ 时，单射、满射、双射（同构）三者等价。核心的维数公式——**秩–零度定理**为

$$
\dim V=\dim(\ker T)+\dim(\operatorname{Im}T).
$$

取 $T(x)=Ax$（$A$ 为 $m\times n$ 实矩阵），则 $\ker T=N(A)$（零空间），$\operatorname{Im}T$ 为 $A$ 的列空间 $\operatorname{Col}(A)$，于是

$$
\dim N(A)=n-r(A),\qquad \dim\operatorname{Col}(A)=r(A),
$$

这正是“齐次方程组基础解系含 $n-r(A)$ 个向量”和“列空间的维数等于秩”的统一解释。一般地，若 $\dim V=n$、$\dim W=m$，线性变换 $T:V\to W$ 在给定基下的矩阵为 $m\times n$ 矩阵 $A$，则 $\dim\ker T=n-r(A)$、$\dim\operatorname{Im}T=r(A)$。

### 2. 矩阵表示、复合与特征值

固定 $V$ 的基 $\varepsilon$ 与 $W$ 的基 $\delta$，每个线性变换 $T:V\to W$ 唯一对应一个矩阵 $A$，使

$$
T\bigl(\varepsilon x\bigr)=\delta(Ax).
$$

矩阵乘法对应变换的复合：若 $T$ 对应 $A$、$S$ 对应 $B$（且复合有意义），则 $S\circ T$ 对应 $BA$。可逆矩阵对应同构，$T^{-1}$ 对应 $A^{-1}$。在 $V=W$ 且取同一组基时，$T\alpha=\lambda\alpha$（$\alpha\ne0$）等价于坐标向量满足 $Ax=\lambda x$，于是特征值问题就是线性变换的伸缩方向问题。不同基下矩阵相似，因此特征多项式、迹、行列式、秩等是线性变换的“内在量”（在相应条件下）。

**例（投影的相似对角化）：** 设 $T:\mathbb{R}^2\to\mathbb{R}^2$ 是把平面向量正投影到直线 $y=x$ 上的线性变换。在标准基 $e_1=(1,0)^{\mathrm T},e_2=(0,1)^{\mathrm T}$ 下，

$$
A=\frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}.
$$

取新基 $\eta_1=(1,1)^{\mathrm T}$（位于直线 $y=x$ 上）、$\eta_2=(1,-1)^{\mathrm T}$（与该直线垂直），则 $T\eta_1=\eta_1$、$T\eta_2=0$。以新基向量为列得过渡矩阵

$$
P=\begin{pmatrix}1&1\\1&-1\end{pmatrix},\qquad
P^{-1}AP=\begin{pmatrix}1&0\\0&0\end{pmatrix}.
$$

可见换一组由特征向量组成的基，投影矩阵直接变成对角矩阵；$A$ 的特征值为 $1,0$，与相似变换后的对角元一致。这里 $\eta_1,\eta_2$ 还恰好正交，下一节会从内积的角度重新解释这一点。

## 四、欧氏空间、标准正交基与正交补

### 1. 内积、长度与正交

设 $V$ 是**实**线性空间。如果对任意 $\alpha,\beta,\gamma\in V$、$k\in\mathbb{R}$，二元实函数 $\langle\alpha,\beta\rangle$ 满足：

1. **对称性**：$\langle\alpha,\beta\rangle=\langle\beta,\alpha\rangle$；
2. **对第一变元的线性**：$\langle k\alpha+\beta,\gamma\rangle=k\langle\alpha,\gamma\rangle+\langle\beta,\gamma\rangle$（结合对称性，对第二变元也线性）；
3. **正定性**：$\langle\alpha,\alpha\rangle\ge0$，且等号成立当且仅当 $\alpha=0$，

则称 $\langle\cdot,\cdot\rangle$ 为一个**内积**，$V$ 连同该内积称为**欧氏空间**。有限维实欧氏空间在取定标准正交基后与 $\mathbb{R}^n$ 带点积 $x^{\mathrm T}y$ 同构；$\mathbb{R}^n$ 中最常用的就是点积。

定义长度（范数）与距离：

$$
\|\alpha\|=\sqrt{\langle\alpha,\alpha\rangle},\qquad
d(\alpha,\beta)=\|\alpha-\beta\|.
$$

基本不等式：

$$
|\langle\alpha,\beta\rangle|\le\|\alpha\|\,\|\beta\|
\quad\text{（Cauchy–Schwarz）},\qquad
\|\alpha+\beta\|\le\|\alpha\|+\|\beta\|
\quad\text{（三角不等式）}.
$$

当 $\alpha,\beta$ 都不为零时，$\cos\theta=\dfrac{\langle\alpha,\beta\rangle}{\|\alpha\|\,\|\beta\|}$ 给出夹角余弦；$\langle\alpha,\beta\rangle=0$ 称 $\alpha$ 与 $\beta$ **正交**。一组两两正交的非零向量必线性无关；若它们还都是单位向量，称为**标准正交组**。有限维欧氏空间一定存在标准正交基（由格拉姆–施密特正交化得到，见第 03 章）。

若 $e_1,\ldots,e_n$ 是一组标准正交基，则任意 $\alpha\in V$ 有

$$
\alpha=\sum_{i=1}^{n}\langle\alpha,e_i\rangle e_i,
\qquad
\|\alpha\|^2=\sum_{i=1}^{n}\langle\alpha,e_i\rangle^2.
$$

现在求坐标不需要解线性方程组，只需做内积。这正是“标准正交基让坐标与原子的长度平方都变得最简单”的原因。正交矩阵 $Q$ 满足 $Q^{\mathrm T}Q=E$，其列（行）组是标准正交基，并且保持内积与长度：$\langle Qx,Qy\rangle=\langle x,y\rangle$、$\|Qx\|=\|x\|$。

### 2. 正交补与正交分解

设 $W$ 是欧氏空间 $V$ 的子空间，定义

$$
W^\perp=\{\alpha\in V:\langle\alpha,\beta\rangle=0,\ \forall\beta\in W\}.
$$

$W^\perp$ 也是 $V$ 的子空间（称为 $W$ 的**正交补**）。对有限维空间，有直和分解

$$
V=W\oplus W^\perp,\qquad
\dim W+\dim W^\perp=\dim V.
$$

直和分解的含义是：每个 $\alpha\in V$ 都能唯一地写成

$$
\alpha=\alpha_W+\alpha_{W^\perp},\qquad
\alpha_W\in W,\quad \alpha_{W^\perp}\in W^\perp.
$$

$\alpha_W$ 称为 $\alpha$ 在 $W$ 上的**正交投影**；它也是 $W$ 中离 $\alpha$ 最近的点（最小距离意义下），连接 $\alpha$ 与 $\alpha_W$ 的误差向量与 $W$ 正交。

若 $u_1,\ldots,u_s$ 是 $W$ 的一组标准正交基，则投影有显式公式

$$
\alpha_W=\sum_{i=1}^{s}\langle\alpha,u_i\rangle u_i.
$$

若 $\{a_1,\ldots,a_s\}$ 只是 $W$ 的一组普通基，把它们用格拉姆–施密特方法化为标准正交基后再投影；也可在 $\mathbb{R}^n$ 中把 $W$ 的这组基作为列拼成 $n\times s$ 矩阵 $A=(a_1,\ldots,a_s)$（列满秩 $s$），用矩阵形式

$$
P_W=A(A^{\mathrm T}A)^{-1}A^{\mathrm T}.
$$

这里必须要求 $A^{\mathrm T}A$ 可逆（列满秩）；否则公式不适用，应改用标准正交基公式。

### 3. 矩阵的四个基本子空间

设 $A$ 为 $m\times n$ 实矩阵，$\operatorname{Row}(A)\subseteq\mathbb{R}^n$ 为其行空间，$\operatorname{Col}(A)\subseteq\mathbb{R}^m$ 为其列空间，$N(A)\subseteq\mathbb{R}^n$ 为零空间，$N(A^{\mathrm T})\subseteq\mathbb{R}^m$ 为左零空间，则

$$
N(A)=\operatorname{Row}(A)^\perp,\qquad
N(A^{\mathrm T})=\operatorname{Col}(A)^\perp.
$$

也就是说，

$$
\mathbb{R}^n=\operatorname{Row}(A)\oplus N(A),\qquad
\mathbb{R}^m=\operatorname{Col}(A)\oplus N(A^{\mathrm T}).
$$

推导：$\operatorname{Row}(A)$ 等于 $A^{\mathrm T}$ 的列空间；若 $x\in N(A)$，则 $Ax=0$ 的每个分量给出“$A$ 的一行与 $x$ 正交”，所以 $N(A)\subseteq\operatorname{Row}(A)^\perp$。两边维数分别为 $n-r(A)$ 与 $n-r(A)$，故相等。另一式对 $A^{\mathrm T}$ 重复即可。这是线性代数中讨论线性方程组、投影、最小二乘的统一框架。

顺带得到两个常用事实（在实数域上）：$N(A^{\mathrm T}A)=N(A)$，因为 $A^{\mathrm T}Ax=0\Rightarrow \|Ax\|^2=x^{\mathrm T}A^{\mathrm T}Ax=0\Rightarrow Ax=0$；从而最小二乘问题 $\min\|Ax-b\|$ 的正规方程为

$$
A^{\mathrm T}Ax=A^{\mathrm T}b,
$$

其残差 $b-Ax$ 与列空间 $\operatorname{Col}(A)$ 正交。这正是第 04 章补充的正规方程在欧氏空间中的解释。

**例：** 在 $\mathbb{R}^3$ 的标准点积下，令

$$
W=\operatorname{span}\{(1,1,0)^{\mathrm T},(1,0,1)^{\mathrm T}\}.
$$

解 $x_1+x_2=0,\ x_1+x_3=0$ 得 $W^\perp=\operatorname{span}\{(1,-1,-1)^{\mathrm T}\}$。取 $A$ 的两行分别为 $(1,1,0)$、$(1,0,1)$，则 $N(A)$ 正是 $\operatorname{span}\{(1,-1,-1)^{\mathrm T}\}$，也验证了 $N(A)=\operatorname{Row}(A)^\perp$。

## 五、与考试主线的对应和检查清单

| 已经学过的内容 | 线性空间语言 | 关键公式/结论 |
| --- | --- | --- |
| 向量组线性表示、极大无关组、秩 | 生成子空间、基、维数 | $\dim L(\alpha_1,\ldots,\alpha_m)=r(\alpha_1,\ldots,\alpha_m)$ |
| 齐次方程组的基础解系 | 核空间 $\ker A$ 的基 | $\dim N(A)=n-r(A)$ |
| 非齐次方程组通解 | 仿射子集 = 特解 + 核空间 | $x=x_0+\eta,\ \eta\in N(A)$ |
| 矩阵相似 | 同一线性变换换基 | $B=P^{-1}AP$；$x=Px'$ |
| 实对称矩阵正交对角化 | 欧氏空间的正交特征基 | 对称变换有标准正交特征基 |
| 公共解、同解方程组 | 解空间的交与相等 | 公共解用堆叠；同解用相互包含 |
| 最小二乘与正规方程 | 正交投影到列空间 | $A^{\mathrm T}Ax=A^{\mathrm T}b$ |

### 易错与检查清单

1. **坐标不是向量本身。** 同一个向量换基后坐标改变；写过渡矩阵前先明确“旧基、新基”以及矩阵的列表示谁在谁下的坐标，避免把 $x=Px'$ 写成 $x=P^{-1}x'$。
2. **子空间先查零元素和封闭性。** 非齐次方程组的解集不是子空间；“公共解空间”的维数用 $n-r\binom{A}{B}$，不要用 $n-r(A)r(B)$ 之类的错误公式。
3. **域要统一。** 本篇的欧氏空间定义在实数域上，内积要求对称且正定；复向量空间的内积是埃尔米特型（共轭对称），公式不同，不能直接把实结论照搬。
4. **维数公式的条件是有限维，且是线性变换 $T:V\to W$。** 不要漏掉“核”或“像”其中一个；有限维等维时单射与满射等价，但不能推广到无限维。
5. **正交补要写清在哪个空间里取。** $N(A)=\operatorname{Row}(A)^\perp$ 中 $N(A)\subseteq\mathbb{R}^n$；$N(A^{\mathrm T})=\operatorname{Col}(A)^\perp$ 中两者在 $\mathbb{R}^m$。$W\cap W^\perp=\{0\}$ 用到了正定内积；且有限维才有 $V=W\oplus W^\perp$。
6. **投影矩阵公式不能乱套。** $A(A^{\mathrm T}A)^{-1}A^{\mathrm T}$ 要求 $A$ 列满秩；$A^{\mathrm T}A$ 只是半正定，未必可逆。若用标准正交基，则直接套 $\sum\langle\alpha,u_i\rangle u_i$，不要漏内积的共轭或方向约定。
7. **同解不是秩相等。** 齐次方程组同解要比较行空间（或两个秩都等于堆叠秩）；非齐次方程组先确认两组都有解，再看增广矩阵的行空间或通解是否一致。
8. **相似不改变秩，但矩阵相等和相似是两回事。** 可对角化不是“所有方阵都能对角化”，计算时先看特征值重数、特征向量个数，或检查零化多项式条件。

## 相关章节

- [线性代数总览](../index.md)
- [向量组的线性相关与秩](../chapters/03-vector-systems.md)
- [线性方程组](../chapters/04-linear-equations.md)
- [特征值、相似矩阵与实对称矩阵](../chapters/05-eigenvalues.md)
- [专题四：等价、相似与合同](../topics/04-equivalence-similarity-congruence.md)
- [专题三：向量组、线性方程组与矩阵方程](./03-vector-equations.md)
