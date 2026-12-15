---
title: "专题一：矩阵运算、抽象行列式与高次幂"
description: "系统整理矩阵运算分组对照、伴随与逆的化简、特征值变换表、抽象行列式及矩阵高次幂的常用方法（含降幂、零化多项式与 Cayley–Hamilton 定理）与历年真题。"
type: note
domain: learn
tags:
  - 线性代数
  - 矩阵运算
  - 伴随矩阵
  - 抽象行列式
  - 矩阵高次幂
created: 2026-12-15
updated: 2026-12-16
---

# 专题一：矩阵运算、抽象行列式与高次幂

本篇按“矩阵运算恒等式—特征值变换—高次幂”的主线整理。除特别说明外，设 $A,B$ 为 $n$ 阶方阵；涉及伴随矩阵 $A^{*}$ 时默认 $n\ge 2$。$E$ 表示单位矩阵，$O$ 表示零矩阵，$r(A)$ 表示矩阵 $A$ 的秩。本次补充矩阵高次幂的降幂方法：利用满足的矩阵多项式方程、特征多项式（Cayley–Hamilton 定理）或零化多项式取余式，把高次幂降为低次幂。

## 一、矩阵运算分组对照与伴随、逆化简

### 1. 六组核心公式

先把六组容易混淆的运算按“换序、取逆、取伴随、取行列式”分组，再逐条核对可逆前提。

| 分组 | 公式与辨析 |
| --- | --- |
| 第一组　复合换序 | $\displaystyle (A^{*})^{-1}=(A^{-1})^{*}=\frac{1}{\lvert A\rvert}A$；$\displaystyle (A^{-1})^{\mathrm T}=(A^{\mathrm T})^{-1}$；$\displaystyle (A^{\mathrm T})^{*}=(A^{*})^{\mathrm T}$ |
| 第二组　乘积与幂 | $\displaystyle (AB)^{\mathrm T}=B^{\mathrm T}A^{\mathrm T}$；$\displaystyle (AB)^{*}=B^{*}A^{*}$；$\displaystyle (AB)^{-1}=B^{-1}A^{-1}$；$\displaystyle \lvert AB\rvert=\lvert A\rvert\lvert B\rvert$。恒成立：$(A^k)^{\mathrm T}=(A^{\mathrm T})^k$、$(A^k)^{*}=(A^{*})^k$、$(A^k)^{-1}=(A^{-1})^k$；但 $(AB)^k=A^kB^k$ 一般不成立。 |
| 第三组　数乘提幂 | $\displaystyle (kA)^{\mathrm T}=kA^{\mathrm T}$；$\displaystyle (kA)^{-1}=\frac1k A^{-1}$；$\displaystyle (kA)^{*}=k^{n-1}A^{*}$；$\displaystyle \lvert kA\rvert=k^n\lvert A\rvert$ |
| 第四组　二次作用 | $\displaystyle (A^{\mathrm T})^{\mathrm T}=A$；$\displaystyle (A^{-1})^{-1}=A$；$\displaystyle (A^{*})^{*}=\lvert A\rvert^{n-2}A$ |
| 第五组　取行列式 | $\displaystyle \lvert A^{\mathrm T}\rvert=\lvert A\rvert$；$\displaystyle \lvert A^{-1}\rvert=\lvert A\rvert^{-1}$；$\displaystyle \lvert A^{*}\rvert=\lvert A\rvert^{n-1}$ |
| 第六组　加减陷阱 | $\displaystyle (A\pm B)^{\mathrm T}=A^{\mathrm T}\pm B^{\mathrm T}$ 恒成立；但 $(A\pm B)^{-1}$、$(A\pm B)^{*}$、$\lvert A\pm B\rvert$ 一般均不等于各自的加减。 |

| 分组 | 前提与易错点 |
| --- | --- |
| 第一组 | 前两式需 $A$ 可逆；第三式 $(A^{\mathrm T})^{*}=(A^{*})^{\mathrm T}$ 无需可逆。 |
| 第二组 | 转置、伴随、行列式不要求可逆；求逆要求 $A,B$ 均可逆。$AB=BA$ 是 $(AB)^k=A^kB^k$ 成立的充分条件，不是必要条件。 |
| 第三组 | $(kA)^{-1}$ 需 $k\ne0$ 且 $A$ 可逆；其余不要求可逆。注意伴随是 $k^{n-1}$、行列式是 $k^n$。 |
| 第四组 | $(A^{-1})^{-1}$ 需 $A$ 可逆；$n=2$ 时无论 $A$ 是否可逆，均有 $(A^{*})^{*}=A$。 |
| 第五组 | 仅 $\lvert A^{-1}\rvert=\lvert A\rvert^{-1}$ 要求 $A$ 可逆，其余两式不需要。 |
| 第六组 | $A,B$ 可逆不能推出 $A\pm B$ 可逆。遇到矩阵和式求行列式，须先提取公因子化为乘积，或转化为特征值处理。 |

::: warning 易错
乘积的转置、伴随、逆都要**倒序**；数乘后取伴随提的是 $k^{n-1}$，取行列式提的是 $k^n$。$(A+B)^{*}\ne A^{*}+B^{*}$，$(A+B)^{-1}\ne A^{-1}+B^{-1}$，$\lvert A+B\rvert\ne\lvert A\rvert+\lvert B\rvert$。
:::

::: tip 记忆
- 可逆时，伴随、逆、行列式三者满足 $\displaystyle A^{*}=\lvert A\rvert A^{-1}$，$A^{-1}=\frac{1}{\lvert A\rvert}A^{*}$。
- 乘积求逆、求伴随、求转置都要换序；求行列式则直接相乘，$\lvert AB\rvert=\lvert A\rvert\lvert B\rvert$。
- $(AB)^k=A^kB^k$ 的常见充分条件是 $AB=BA$，不要把它当成恒等式。
:::

### 2. 真题与解答

### 真题 1 | 2023–2024 A 卷 | 一（5）

**题干.** 已知 $n$ 阶矩阵 $A$ 的行列式 $\lvert A\rvert=3$，$A^{*}$ 为 $A$ 的伴随矩阵。则 $\left\lvert(A^{*})^{*}\right\rvert=$ ______。

<details>
<summary>查看解答</summary>

**解答.** 对任意 $n$ 阶方阵 $M$（$n\ge2$）均有 $\lvert M^{*}\rvert=\lvert M\rvert^{n-1}$。连续应用两次该公式：

$$
\left\lvert(A^{*})^{*}\right\rvert
=\left\lvert A^{*}\right\rvert^{n-1}
=\left(\lvert A\rvert^{n-1}\right)^{n-1}
=3^{(n-1)^2}.
$$

当 $n=1$ 时，约定 $A^{*}=E$，上式给出 $3^0=1$，同样吻合。故答案为 $3^{(n-1)^2}$。

</details>

### 真题 2 | 2018–2019 B 卷 | 一（3）

**题干.** 设 $A,B$ 为 $3$ 阶矩阵，$\lvert A\rvert=3$，$\lvert B\rvert=2$。若 $\lvert A^{-1}+B\rvert=2$，则 $\lvert B^{-1}+A\rvert=$ ______。

<details>
<summary>查看解答</summary>

**解答.** 行列式不能按矩阵之和直接拆开，需利用 $A,B$ 可逆，把目标和式改写为含已知因子 $A^{-1}+B$ 的乘积：

$$
B^{-1}+A=A(A^{-1}B^{-1}+E)=A(A^{-1}+B)B^{-1}.
$$

两边取行列式，由方阵乘积与求逆的行列式公式得：

$$
\lvert B^{-1}+A\rvert
=\lvert A\rvert\,\lvert A^{-1}+B\rvert\,\lvert B\rvert^{-1}
=3\cdot2\cdot\frac12=3.
$$

故 $\lvert B^{-1}+A\rvert=3$。

</details>

### 真题 3 | 2018–2019 A 卷 | 第八题

**题干.**（6 分）已知 $A$ 为 $n$ 阶可逆矩阵，$A^{*}$ 为 $A$ 的伴随矩阵。求证：$(A^{*})^{*}=\lvert A\rvert^{n-2}A$。

<details>
<summary>查看解答</summary>

**解答.** 先讨论 $n\ge2$ 的一般情形。由 $A$ 可逆知 $\lvert A\rvert\ne0$，从而 $A^{*}=\lvert A\rvert A^{-1}$ 也可逆，且 $\lvert A^{*}\rvert=\lvert A\rvert^{n-1}\ne0$。对可逆矩阵 $M=A^{*}$ 应用关系式 $M^{*}=\lvert M\rvert M^{-1}$：

$$
\begin{aligned}
(A^{*})^{*}
&=\lvert A^{*}\rvert(A^{*})^{-1}
=\lvert A\rvert^{n-1}\left(\lvert A\rvert A^{-1}\right)^{-1}\\
&=\lvert A\rvert^{n-1}\cdot\frac{1}{\lvert A\rvert}A
=\lvert A\rvert^{n-2}A.
\end{aligned}
$$

当 $n=1$ 时，按惯例记 $1$ 阶伴随矩阵为 $E$，有 $(A^{*})^{*}=E=\lvert A\rvert^{-1}A$，结论亦成立。证毕。

</details>

### 真题 4 | 2020–2021 A 卷 | 第三题

**题干.**（12 分）已知

$$
A=\begin{pmatrix}
1&2&0&0\\
1&3&0&0\\
0&0&0&2\\
0&0&-1&0
\end{pmatrix},
\qquad
\left(\left(\frac12A\right)^{*}\right)^{-1}BA^{-1}=2AB+12E,
$$

求 $B$。

<details>
<summary>查看解答</summary>

**解答.** $A$ 为分块对角矩阵，由拉普拉斯公式得

$$
\lvert A\rvert=
\begin{vmatrix}1&2\\1&3\end{vmatrix}
\begin{vmatrix}0&2\\-1&0\end{vmatrix}
=1\cdot2=2\ne0.
$$

因为 $A$ 是 $4$ 阶方阵，所以

$$
\left\lvert\frac12A\right\rvert
=\left(\frac12\right)^4\lvert A\rvert=\frac18,
$$

且

$$
\left(\left(\frac12A\right)^{*}\right)^{-1}
=\frac{1}{\left\lvert\frac12A\right\rvert}\left(\frac12A\right)
=8\cdot\frac12A=4A.
$$

代回原矩阵方程整理：

$$
4ABA^{-1}-2AB=12E
\quad\Longrightarrow\quad
AB(2E-A)A^{-1}=6E.
$$

两边左乘 $A^{-1}$、右乘 $A$ 消去两侧因子，得 $B(2E-A)=6E$，即 $B=6(2E-A)^{-1}$。写出分块对角矩阵 $2E-A$，并逐块用二阶伴随公式求逆：

$$
2E-A=\begin{pmatrix}
1&-2&0&0\\
-1&-1&0&0\\
0&0&2&-2\\
0&0&1&2
\end{pmatrix},
$$

对二阶块 $\begin{pmatrix}a&b\\c&d\end{pmatrix}$，其逆为

$$
\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}.
$$

上块 $\begin{pmatrix}1&-2\\-1&-1\end{pmatrix}$ 的行列式为 $-3$，下块 $\begin{pmatrix}2&-2\\1&2\end{pmatrix}$ 的行列式为 $6$，分别代入即得

$$
B=6\begin{pmatrix}
-\dfrac13\begin{pmatrix}-1&2\\1&1\end{pmatrix}&O\\[2mm]
O&\dfrac16\begin{pmatrix}2&2\\-1&2\end{pmatrix}
\end{pmatrix}
=\begin{pmatrix}
2&-4&0&0\\
-2&-2&0&0\\
0&0&2&2\\
0&0&-1&2
\end{pmatrix}.
$$

</details>

## 二、特征值变换与抽象行列式

设 $A$ 为 $n$ 阶方阵，$A\alpha=\lambda\alpha$（$\alpha\ne0$），$f$ 为多项式，$m$ 为正整数，$P$ 可逆。下表中 $A^{-1}$、$A^{*}$ 两列均假设 $A$ 可逆，涉及伴随矩阵时取 $n\ge2$。将原表按“矩阵—特征值—特征向量”逐列还原如下。

| 变换后的矩阵 | 对应特征值 | 对应特征向量 |
| --- | --- | --- |
| $A$ | $\lambda$ | $\alpha$ |
| $kA$ | $k\lambda$ | $\alpha$ |
| $A^m$ | $\lambda^m$ | $\alpha$ |
| $f(A)$ | $f(\lambda)$ | $\alpha$ |
| $A^{-1}$ | $\dfrac1\lambda$ | $\alpha$ |
| $A^{*}$ | $\dfrac{\lvert A\rvert}{\lambda}$ | $\alpha$ |
| $P^{-1}AP$ | $\lambda$ | $P^{-1}\alpha$ |
| $A^{\mathrm T}$ | $\lambda$ | 一般不同 |

::: info 方法：由特征值求行列式
先按重数列出原矩阵的全部特征值，再依次作题设中的变换，最后将所得特征值相乘。若已知矩阵满足多项式方程，可用阶数、迹或行列式的条件确定各个根出现的次数。
:::

::: tip 记忆
相似变换不改变特征值，特征向量从 $\alpha$ 变为 $P^{-1}\alpha$；转置不改变特征值，但特征向量一般会改变；数乘、幂、多项式、求逆、伴随对特征值和特征向量的作用，均只需逐个作用到原特征值和原特征向量上。求 $A^*$ 的特征值时再用 $A^*=\lvert A\rvert A^{-1}$。
:::

### 真题 5 | 2020–2021 A 卷 | 一（9）

**题干.**（3 分）若 $4$ 阶矩阵 $B$ 与 $A$ 相似，且 $A$ 的特征值为 $\dfrac12,\dfrac13,\dfrac14,\dfrac15$，则 $\lvert B^{-1}-E\rvert=$ ______。

<details>
<summary>查看解答</summary>

**解答.** $B$ 与 $A$ 相似，故特征值相同且均非零。求逆时将各特征值取倒数，得到 $2,3,4,5$；再减去单位矩阵，各特征值减 $1$，得到 $1,2,3,4$。故

$$
\lvert B^{-1}-E\rvert=1\cdot2\cdot3\cdot4=24.
$$

</details>

### 真题 6 | 2023–2024 B 卷 | 一（5）

**题干.** 设三阶矩阵 $A$ 满足 $A^2+2A-3E=O$，且 $\lvert A\rvert>1$，$A^{*}$ 为 $A$ 的伴随矩阵，则 $\lvert A^{*}-E\rvert=$ ______。

<details>
<summary>查看解答</summary>

**解答.** 题设给出 $f(A)=A^2+2A-3E=O$，则任一特征值 $\lambda$ 满足

$$
f(\lambda)=\lambda^2+2\lambda-3=(\lambda-1)(\lambda+3)=0,
$$

故 $A$ 的特征值只可能取 $1$ 或 $-3$。设 $A$ 的三个特征值为 $\lambda_1,\lambda_2,\lambda_3\in\{1,-3\}$，则 $\lvert A\rvert=\lambda_1\lambda_2\lambda_3$。列举全部可能组合的乘积：

$$
1^3=1,\qquad
1^2(-3)=-3,\qquad
1\cdot(-3)^2=9,\qquad
(-3)^3=-27.
$$

由条件 $\lvert A\rvert>1$，唯一符合的组合为 $1,-3,-3$，且 $\lvert A\rvert=9\ne0$，故 $A$ 可逆。于是 $A^{*}=\lvert A\rvert A^{-1}$ 的三个特征值为 $\dfrac{\lvert A\rvert}{\lambda_i}$，依次为

$$
\frac91=9,\qquad \frac9{-3}=-3,\qquad \frac9{-3}=-3.
$$

从而 $A^{*}-E$ 的三个特征值为 $8,-4,-4$，其行列式为

$$
\lvert A^{*}-E\rvert=8\cdot(-4)\cdot(-4)=128.
$$

</details>

::: info 方法：借助低阶矩阵求特征值
设 $A$ 为 $m\times n$ 矩阵，$B$ 为 $n\times m$ 矩阵。$AB$ 与 $BA$ 的非零特征值相同（计代数重数）。可先求低阶矩阵的全部非零特征值，再按高阶矩阵的阶数补足零特征值。
:::

### 真题 7 | 2025–2026 B 卷 | 第五题

**题干.**（14 分）计算如下两个行列式：

（1）设 $2$ 阶方阵 $A$ 有两个不同的特征值，$\alpha_1,\alpha_2$ 是 $A$ 的线性无关的特征向量，并且满足 $A^2(\alpha_1+\alpha_2)=\alpha_1+\alpha_2$，求 $\lvert A\rvert$。

（2）设 $A$ 是 $2\times3$ 实矩阵，$(A^{\mathrm T}A-2E)x=0$ 有非零解，且 $\lvert AA^{\mathrm T}\rvert=2$，求 $\lvert A^{\mathrm T}A+E\rvert$（提示：计算 $AA^{\mathrm T}$ 的特征值）。

<details>
<summary>查看解答</summary>

**解答.**（1）设 $\alpha_1,\alpha_2$ 对应的特征值分别为 $\lambda_1,\lambda_2$，则 $A\alpha_i=\lambda_i\alpha_i$，$A^2\alpha_i=\lambda_i^2\alpha_i$。代入题设等式：

$$
A^2(\alpha_1+\alpha_2)
=\lambda_1^2\alpha_1+\lambda_2^2\alpha_2
=\alpha_1+\alpha_2,
$$

即

$$
(\lambda_1^2-1)\alpha_1+(\lambda_2^2-1)\alpha_2=0.
$$

因 $\alpha_1,\alpha_2$ 线性无关，必有 $\lambda_1^2=\lambda_2^2=1$；又 $\lambda_1\ne\lambda_2$，故两特征值只能为 $1$ 和 $-1$，从而

$$
\lvert A\rvert=1\cdot(-1)=-1.
$$

（2）齐次方程组 $(A^{\mathrm T}A-2E)x=0$ 有非零解，表明 $2$ 是 $3$ 阶实对称矩阵 $A^{\mathrm T}A$ 的特征值。因为 $A^{\mathrm T}A$ 与 $AA^{\mathrm T}$ 具有完全相同的非零特征值，故 $2$ 也是 $2$ 阶矩阵 $AA^{\mathrm T}$ 的特征值。

结合 $\lvert AA^{\mathrm T}\rvert=2$，$2$ 阶方阵 $AA^{\mathrm T}$ 的另一个特征值必为 $1$，由此确定 $A^{\mathrm T}A$ 的两个非零特征值为 $2$ 和 $1$。又

$$
r(A^{\mathrm T}A)=r(A)\le2<3,
$$

故 $3$ 阶方阵 $A^{\mathrm T}A$ 不可逆，第 $3$ 个特征值为 $0$。于是 $A^{\mathrm T}A+E$ 的三个特征值为 $3,2,1$，得

$$
\lvert A^{\mathrm T}A+E\rvert=3\cdot2\cdot1=6.
$$

</details>

## 三、矩阵高次幂的计算

### 1. 结构与方法对照

设 $k,m$ 为正整数，先识别已知结构，再选择对应的方法。

| 已知结构或所求量 | 选用的方法 |
| --- | --- |
| $A=\alpha\beta^{\mathrm T}$ | 合并中间的标量：$A^2=(\beta^{\mathrm T}\alpha)A$，再逐次降幂。 |
| $A=E+N,\ N^m=O$ | 用二项式定理展开，保留次数低于 $m$ 的项。 |
| $A^m=E$ | 将 $k$ 除以 $m$ 得余数 $s$，则 $A^k=A^s$，其中 $A^0=E$。 |
| $AP=PB,\ P$ 可逆 | $A^k=PB^kP^{-1}$。对角阵只需对各对角元求幂。 |
| 只求 $\operatorname{tr}(A^k)$ | 将特征值的 $k$ 次幂相加（按代数重数计）。 |

把表中“周期矩阵”的结论再展开，可把幂等、对合与一般周期情形放在一起记忆：

| 特殊结构 | 高次幂结论 |
| --- | --- |
| 幂等矩阵：$A^2=A$ | 对任意正整数 $k$，$A^k=A$。 |
| 对合矩阵：$A^2=E$ | $k$ 为偶数时 $A^k=E$；$k$ 为奇数时 $A^k=A$。 |
| 周期矩阵：$A^m=E$ | 设 $k=qm+s$，$0\le s<m$，则 $A^k=A^s$，约定 $A^0=E$。 |

::: info 方法：秩一外积矩阵的特征值
设 $\alpha,\beta$ 为非零 $n$ 维实列向量（$n\ge2$），$A=\alpha\beta^{\mathrm T}$。因 $r(A)=1$，$Ax=0$ 有 $n-1$ 个线性无关的解，故可取 $n-1$ 个零特征值，余下一个为 $\operatorname{tr}(A)=\beta^{\mathrm T}\alpha$。
:::

::: warning 易错
使用 $(E+N)^k$ 的二项式展开时，必须有 $EN=NE$；这里 $N$ 与 $E$ 自然可交换。只求迹时不必先求出整个 $A^k$，但要把特征值的 $k$ 次幂按代数重数全部相加，不能只数互不相同的特征值。周期公式的指数从余数 $0$ 开始，$A^0=E$。
:::

### 2. 补充：降幂、零化多项式与 Cayley–Hamilton 定理

前面的方法主要处理“一眼看得出结构”的矩阵。当已知矩阵满足某个多项式方程，或只给了抽象矩阵 $A$ 时，常用**多项式降幂**把高次幂化为低次幂。

#### （1）零化多项式余式法

设 $g(x)$ 是一个多项式，且矩阵 $A$ 满足 $g(A)=O$，称 $g(x)$ 为 $A$ 的一个**零化多项式**。求 $A^k$ 时，用带余除法把 $x^k$ 除以 $g(x)$：

$$
x^k=q(x)g(x)+r(x),\qquad \deg r<\deg g\quad\text{或 }r=0.
$$

代入矩阵 $A$，由 $g(A)=O$ 得

$$
A^k=q(A)g(A)+r(A)=r(A).
$$

这样就把 $k$ 次幂降成次数低于 $\deg g$ 的多项式。若 $g(x)=x^m+\cdots$ 是 $m$ 次多项式，结果至多是 $A$ 的 $m-1$ 次多项式；余式 $r$ 的次数越高，最后需要计算的 $A$ 的幂越低时越省力。

**例：** 已知 $A^2-3A+2E=O$，求 $A^5$。在多项式层面用 $x^5$ 除以 $x^2-3x+2=(x-1)(x-2)$。设余式为 $r(x)=ax+b$，由余数定理（令 $x=1,2$）：

$$
r(1)=1,\qquad r(2)=32
\quad\Longrightarrow\quad
\begin{cases}a+b=1,\\2a+b=32\end{cases}
\quad\Longrightarrow\quad
r(x)=31x-30.
$$

故 $A^5=31A-30E$。也可以直接逐次降幂：$A^2=3A-2E$，$A^3=3A^2-2A=7A-6E$，$A^4=15A-14E$，$A^5=31A-30E$，结果一致。

#### （2）Cayley–Hamilton 定理（哈密顿–凯莱定理）

设 $A$ 是 $n$ 阶方阵，其特征多项式为

$$
\varphi_A(\lambda)=\det(\lambda E-A)=\lambda^n+c_{n-1}\lambda^{n-1}+\cdots+c_1\lambda+c_0,
$$

则

$$
\varphi_A(A)=A^n+c_{n-1}A^{n-1}+\cdots+c_1A+c_0E=O.
$$

也就是说，每个方阵都是自己特征多项式的“根”（这里是把数换成矩阵、常数项乘 $E$ 的矩阵等式）。因此**特征多项式一定是零化多项式**：任取 $n$ 阶方阵，总可以把 $A^k$ 用 $\varphi_A(x)$ 除后取余式，降为次数小于 $n$ 的矩阵多项式；若 $k<n$，则无需降幂。

::: warning 易错
$\varphi_A(A)=O$ 是矩阵恒等式，不要把 $\lambda$ 直接当作 $A$ 代入数值行列式；常数项 $c_0$ 应写成 $c_0E$。此外，Cayley–Hamilton 定理对任意方阵（不要求可逆、不要求可对角化）都成立。
:::

#### （3）最小多项式与计算技巧

- **最小多项式：** 在所有满足 $m_A(A)=O$ 的首一多项式中，次数最低的那个 $m_A(x)$ 称为 $A$ 的最小多项式。它整除 $A$ 的任何零化多项式，也整除特征多项式 $\varphi_A(x)$；在特征多项式于所在数域上完全分裂的前提下，$A$ 可相似对角化当且仅当 $m_A(x)$ 没有重根（选学结论）。
- **优先用次数低的零化多项式。** 题目若直接给出如 $A^2+2A-3E=O$，或用低阶关系推出的零化多项式，就用它作除数；它可能比 $n$ 次特征多项式次数低得多。例如 $A=cE$ 时，特征多项式为 $(x-c)^n$，而最小多项式为 $x-c$。
- **对角化情形直接乘幂。** 若 $A=P\Lambda P^{-1}$，则 $A^k=P\Lambda^kP^{-1}$，只需把对角元取 $k$ 次幂；实对称矩阵一定能正交对角化。对于非实对称、不能对角化的情形，不要想当然地写对角化公式，应回到定义、零化多项式降幂或相似标准形。
- **只求迹或行列式时不必写出 $A^k$。** 先求特征值（按代数重数），再用 $\operatorname{tr}(A^k)=\sum_i\lambda_i^k$、$\det(A^k)=(\det A)^k$，见本章前面的特征值方法。
- **用于证明恒等式。** 例如已知 $A^2=A$（幂等），则对任意正整数 $k$ 都有 $A^k=A$；已知 $A^2=E$（对合），则偶次幂为 $E$、奇次幂为 $A$。这些都可以看作零化多项式 $x^2-x$ 或 $x^2-1$ 的立即推论。

### 真题 8 | 2023–2024 A 卷 | 一（3）

**题干.** 设 $H=E-3uu^{\mathrm T}$，其中 $E$ 为 $3$ 阶单位矩阵，$u$ 为单位列向量。则 $H^n$ 的迹 $\operatorname{tr}(H^n)=$ ______。

<details>
<summary>查看解答</summary>

**解答.** 方法一（只求迹）：因 $u^{\mathrm T}u=1$，秩一矩阵 $uu^{\mathrm T}$ 的特征值为 $1,0,0$，故 $H=E-3uu^{\mathrm T}$ 的特征值为 $-2,1,1$。将它们的 $n$ 次幂相加，得

$$
\operatorname{tr}(H^n)=(-2)^n+2.
$$

方法二（先求幂）：因 $u^{\mathrm T}u=1$，有 $(uu^{\mathrm T})^k=uu^{\mathrm T}$（$k\ge1$）。又 $E$ 与 $uu^{\mathrm T}$ 可交换，故

$$
\begin{aligned}
H^n
&=(E-3uu^{\mathrm T})^n\\
&=E+\sum_{k=1}^{n}\binom{n}{k}(-3)^k uu^{\mathrm T}\\
&=E+\left((1-3)^n-1\right)uu^{\mathrm T}\\
&=E+\left((-2)^n-1\right)uu^{\mathrm T}.
\end{aligned}
$$

两边取迹，代入 $\operatorname{tr}(E)=3$ 与 $\operatorname{tr}(uu^{\mathrm T})=u^{\mathrm T}u=1$，同样得

$$
\operatorname{tr}(H^n)=3+\left((-2)^n-1\right)=(-2)^n+2.
$$

</details>

### 真题 9 | 2023–2024 B 卷 | 第二题

**题干.**（10 分）已知

$$
A=\begin{pmatrix}
2&1&5\\
0&2&-2\\
0&2&-2
\end{pmatrix},
\qquad
B=\begin{pmatrix}
1&0&0\\
0&-1&0\\
0&0&-1
\end{pmatrix},
$$

$X$ 为三阶矩阵，满足 $XA-X+B=AB$，求 $X^{2024}$。

<details>
<summary>查看解答</summary>

**解答.** 移项得 $X(A-E)=(A-E)B$。为利用对角阵 $B$ 求幂，先检验 $A-E$ 是否可逆：

$$
\lvert A-E\rvert=
\begin{vmatrix}
1&1&5\\
0&1&-2\\
0&2&-3
\end{vmatrix}
=-3+4=1\ne0.
$$

记 $P=A-E$，则 $P$ 可逆。由 $XP=PB$ 得 $X=PBP^{-1}$。又 $B^2=E$，故

$$
X^{2024}=PB^{2024}P^{-1}=P(B^2)^{1012}P^{-1}=PEP^{-1}=E.
$$

所以 $X^{2024}=E$。

</details>

## 方法清单

1. **先判可逆，再谈取逆。** 求逆、$\lvert A^{-1}\rvert$、$\lvert A\rvert^{-1}$ 等必须注明 $A$ 可逆；转置、伴随、行列式公式则要单独核对是否需要可逆。
2. **乘积倒序，数乘提幂。** $(AB)^{\mathrm T},(AB)^{*},(AB)^{-1}$ 均倒序；$(kA)^{*}=k^{n-1}A^{*}$、$\lvert kA\rvert=k^n\lvert A\rvert$。
3. **和式先化乘积或转特征值。** 遇到 $\lvert A\pm B\rvert$、$\lvert A^{-1}+B\rvert$ 等，先提取公因子构造已知矩阵乘积，不要错误拆开。
4. **抽象行列式按特征值链推进。** 先由多项式方程确定原特征值的候选集合，再用阶数、迹、行列式确定重数，最后逐次作逆、伴随、平移等变换并相乘。
5. **高次幂先识别结构。** 秩一外积合并中间标量；$E+N$ 用二项式；$AP=PB$ 用相似对角化；周期矩阵按指数除以周期取余；只求迹时直接加特征值的幂。已知 $g(A)=O$ 或需要处理抽象矩阵时，用多项式带余除法降幂；Cayley–Hamilton 定理保证特征多项式 $\varphi_A(x)$ 总是一个零化多项式，可把 $A^k$ 降为次数小于 $n$ 的矩阵多项式。
6. **注意阶数与退化情形。** 伴随矩阵的二阶作用、$A^{*}$ 数乘的指数、$AB$ 与 $BA$ 的非零特征值及补零个数，都与矩阵阶数相关。

**继续复习：** [线性代数总览](../index.md) | [特征值与相似对角化](../chapters/05-eigenvalues.md) | [矩阵运算与伴随矩阵](../chapters/02-matrices.md)
