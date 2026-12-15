---
title: 线代 10 页纸速查手册
description: 按原整理稿顺序保留 01–25 节公式、判定表、分块求逆与校注，并附新增的结构化补充速查，供线代期末考前速查。
type: cheatsheet
domain: learn
tags: [线性代数, 速查, 公式, 期末复习, 校注]
created: 2026-12-15
updated: 2026-12-16
related:
  - /learn/linear-algebra/
  - /learn/linear-algebra/chapters/02-matrices
  - /learn/linear-algebra/chapters/05-eigenvalues
---

# 线代 10 页纸速查手册

> 本页依据《线代10页纸重排》整理，保留原稿 **01–25 节** 的顺序、公式、对照表与「校注」。校注与原稿的整理边界用 `warning` 提示框突出展示；原稿中明确标出的边界与易错点不是补充发挥，而是复习时必须同时记住的限制条件。
>
> 记号约定：$E$ 为单位矩阵，$A^{*}$ 为伴随矩阵，$r(A)$ 为矩阵的秩，$\operatorname{tr}(A)$ 为迹。凡出现 $A^{-1},B^{-1}$ 的等式，均默认相关矩阵可逆且分块尺寸相容；如无特别说明，本册默认讨论实矩阵。原稿系据 9 张截图编排（原图带小红书水印），必要条件的修正均以「校注」标出。

**原稿九个版块与 25 节索引**

| 版块 | 覆盖节次 |
| --- | --- |
| 01 行列式、伴随矩阵与逆矩阵 | 01–03 |
| 02 初等变换与秩 | 04–07 |
| 03 伴随的秩与满秩矩阵 | 08–11 |
| 04 分块矩阵公式 | 11.3–11.4 |
| 05 线性相关性与线性表示 | 11.5、12 |
| 06 矩阵乘积的常见结论 | 13–14 |
| 07 解的判定与同解 | 14（续）–17 |
| 08 特殊矩阵与特征值 | 18–22 |
| 09 对角化、正交化与矩阵关系 | 22（续）–25 |

## 01 行列式、伴随矩阵与逆的基本公式

设 $A,B$ 为同阶方阵，阶数 $n\ge 2$，$E$ 为单位矩阵，$A^{*}$ 为伴随矩阵。含逆的式子中，相关矩阵均须可逆。

**行列式、伴随矩阵与逆矩阵**

$$
\begin{aligned}
\lvert kA\rvert &= k^n\lvert A\rvert, &
\lvert A^{*}\rvert &= \lvert A\rvert^{\,n-1}, &
\lvert A^{-1}\rvert &= \frac{1}{\lvert A\rvert},\\[4pt]
A^{*} &= \lvert A\rvert A^{-1}, &
AA^{*} &= A^{*}A=\lvert A\rvert E, &
(kA)^{*} &= k^{\,n-1}A^{*},\\[4pt]
(A^{*})^{*} &= \lvert A\rvert^{\,n-2}A\quad (n>2), &
(A^{*})^{-1} &= (A^{-1})^{*}, &
(A^{-1})^{\mathrm T} &= (A^{\mathrm T})^{-1},\\[4pt]
(A^{\mathrm T})^{*} &= (A^{*})^{\mathrm T}, &
A^{-1} &= \frac{A^{*}}{\lvert A\rvert}, &
(kA)^{-1} &= \frac{1}{k}A^{-1}\quad(k\ne 0),\\[4pt]
(A^m)^{-1} &= (A^{-1})^m, &
(AB)^{\mathrm T} &= B^{\mathrm T}A^{\mathrm T}, &
(AB)^{*} &= B^{*}A^{*},\\[4pt]
(AB)^{-1} &= B^{-1}A^{-1}. &&
\end{aligned}
$$

补充分节记号：

- **二阶时的伴随：** $(A^{*})^{*}=A$。
- **乘法顺序：** 转置、伴随、求逆都把乘积的次序倒过来，即 $(AB)^{\mathrm T}=B^{\mathrm T}A^{\mathrm T}$、$(AB)^{*}=B^{*}A^{*}$、$(AB)^{-1}=B^{-1}A^{-1}$。
- **运算次序：** 伴随与求逆、求逆与转置、转置与伴随可以交换，见上表 $(A^{*})^{-1}=(A^{-1})^{*}$、$(A^{-1})^{\mathrm T}=(A^{\mathrm T})^{-1}$、$(A^{\mathrm T})^{*}=(A^{*})^{\mathrm T}$。
- **加法边界：** $(A+B)^{\mathrm T}=A^{\mathrm T}+B^{\mathrm T}$；但 $(A+B)^{*}$ 与 $(A+B)^{-1}$ 一般不能按加法拆开。
- **数乘四条：**

$$
\lvert kA\rvert=k^n\lvert A\rvert,\qquad
(kA)^{\mathrm T}=kA^{\mathrm T},\qquad
(kA)^{-1}=\frac{1}{k}A^{-1},\qquad
(kA)^{*}=k^{\,n-1}A^{*}.
$$

::: warning 校注
二阶时伴随运算是线性的，$(A+B)^{*}=A^{*}+B^{*}$；一般阶数不能把 $(A+B)^{*}$ 或 $(A+B)^{-1}$ 按加法拆开。
:::

## 02 二阶矩阵的伴随与求逆

设 $A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$，则

$$
A^{*}=\begin{pmatrix}d&-b\\-c&a\end{pmatrix},\qquad
A^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}\quad(ad-bc\ne 0).
$$

口诀：**主对调，副反号**。口诀得到的是**伴随矩阵**；求逆还要再除以行列式 $ad-bc$。

## 03 矩阵元素与代数余子式相等或相反

设 $A=(a_{ij})$ 是三阶非零实矩阵，$A_{ij}$ 是元素 $a_{ij}$ 的代数余子式，则

$$
(\forall i,j,\ a_{ij}=\pm A_{ij})
\ \Longleftrightarrow\
A^{\mathrm T}=\pm A^{*}
\ \Longleftrightarrow\
\bigl(A^{\mathrm T}A=E,\ \det A=\pm 1\bigr).
$$

其中正负号在三处必须取同一个。余子式 $M_{ij}$ 是在 $\lvert A\rvert$ 中删去第 $i$ 行、第 $j$ 列所得的行列式；代数余子式 $A_{ij}=(-1)^{i+j}M_{ij}$。

::: warning 校注
三处符号须同取。仅写「正交」不能区分正号、负号：$A^{\mathrm T}A=E$ 只说明 $A$ 是正交矩阵，还要看 $\det A=\pm1$ 才能配对 $A^{\mathrm T}=\pm A^{*}$ 及 $a_{ij}=\pm A_{ij}$。
:::

## 04 初等矩阵的逆与行列式

左乘一个初等矩阵，相当于对行做一次相应的初等变换。三类初等矩阵如下：

| 类型 | 记号 | 左乘时对行的操作 | 逆矩阵 | 行列式 |
| --- | --- | --- | --- | --- |
| 对调 | $E_{ij}$ | 交换第 $i,j$ 行 | $E_{ij}$ | $-1$ |
| 倍乘 | $E_i(k)$ | 第 $i$ 行乘 $k\ne0$ | $E_i(1/k)$ | $k$ |
| 倍加 | $E_{ij}(k)$ | 第 $j$ 行加第 $i$ 行的 $k$ 倍 | $E_{ij}(-k)$ | $1$ |

::: warning 校注
对调和倍加均取 $i\ne j$。倍加记号各教材可能不同。按上表，同一个 $E_{ij}(k)$ 右乘时是第 $i$ 列加第 $j$ 列的 $k$ 倍；换一种记号也要前后一致。
:::

## 05 初等行、列变换

- 初等**行**变换不改变**列向量**之间的线性关系。
- 初等**列**变换不改变**行向量**之间的线性关系。
- 若 $A$ 经初等行变换得到 $B$，则二者的行空间相同。

## 06 方阵可逆的等价条件

设 $A$ 为 $n$ 阶方阵，下列条件相互等价：

| 视角 | 等价表述 |
| --- | --- |
| 行列式 | $\det A\ne 0$ |
| 秩 | $r(A)=n$，即 $A$ 满秩 |
| 齐次方程 | $Ax=0$ 只有零解 |
| 非齐次方程 | 对任意 $\beta$，$Ax=\beta$ 有唯一解 |
| 特征值 | $0$ 不是 $A$ 的特征值 |
| 矩阵等价 | $A$ 与单位矩阵 $E$ 等价 |
| 初等行变换 | $A$ 仅经初等行变换即可化为 $E$ |
| 初等列变换 | $A$ 仅经初等列变换即可化为 $E$ |
| 初等因子 | $A$ 是若干初等矩阵的乘积 |

## 07 矩阵的秩

下列式子均假定尺寸相容，本册默认实矩阵。

| 公式 | 记忆提示 |
| --- | --- |
| $r(AB)\le\min\{r(A),r(B)\}$ | 矩阵相乘不增秩 |
| $r(A,B)\ge r(A)$ | 横向拼接不降秩 |
| $r(A\pm B)\le r(A)+r(B)$ | 和、差的秩不超过秩之和 |
| $r(A)=r(A^{\mathrm T})=r(AA^{\mathrm T})=r(A^{\mathrm T}A)$ | 对实矩阵可用转置积 |
| $AB=0\Rightarrow r(A)+r(B)\le n$ | $n$ 是 $A$ 的列数、$B$ 的行数 |
| $P,Q$ 可逆 $\Rightarrow r(PAQ)=r(A)$ | 乘可逆矩阵不改秩 |

**进阶：满秩保证乘积不降秩。** 左乘列满秩 $P$：$r(PA)=r(A)$；右乘行满秩 $B$：$r(AB)=r(A)$。

**两条常用比较路径：**

$$
r(AB)\le r(A)\le r(A,B)\le r(A)+r(B),
$$

$$
r(A\pm B)\le r(A,B)\le r(A)+r(B).
$$

## 08 矩阵与伴随矩阵的秩

对 $n$ 阶矩阵 $A$（$n\ge2$）：

$$
r(A^{*})=
\begin{cases}
n, & r(A)=n,\\
1, & r(A)=n-1,\\
0, & r(A)<n-1.
\end{cases}
$$

## 09 秩一方阵

设 $A=\alpha\beta^{\mathrm T}$，且 $\alpha,\beta$ 为非零列向量。可任选 $A$ 的一个非零列作为 $\alpha$，由各列是它的几倍确定 $\beta^{\mathrm T}$。

1. 特征值（按代数重数）为 $0,\ldots,0,\operatorname{tr}(A)$，其中 $\operatorname{tr}(A)=\beta^{\mathrm T}\alpha$。
2. $A\alpha=\operatorname{tr}(A)\alpha$，故 $\alpha$ 是相应的特征向量。
3. $A$ 可相似对角化当且仅当 $\operatorname{tr}(A)\ne0$。
4. 对整数 $m\ge2$，$A^m=[\operatorname{tr}(A)]^{m-1}A$；$m=1$ 时即 $A$。

## 10 列满秩与行满秩

设 $A$ 为 $m\times n$ 矩阵；乘法与拼接均尺寸相容。

**列满秩：$r(A)=n$**

1. $A$ 的列向量线性无关。
2. 左乘 $A$ 不变秩：$r(AB)=r(B)$。
3. 左消去：$AB=AC\Rightarrow B=C$。
4. $Ax=0$ 仅有零解。
5. $ABx=0$ 与 $Bx=0$ 同解。
6. $r(B)=r(AB)=r\begin{pmatrix}B\\AB\end{pmatrix}$。
7. $B$ 与 $AB$ 的行空间相同。

**行满秩：$r(A)=m$**

1. $A$ 的行向量线性无关。
2. 右乘 $A$ 不变秩：$r(BA)=r(B)$。
3. 右消去：$BA=CA\Rightarrow B=C$。
4. 对任意 $b$，$Ax=b$ 有解，因为 $m=r(A)\le r(A,b)\le m$。
5. $A^{\mathrm T}B^{\mathrm T}x=0$ 与 $B^{\mathrm T}x=0$ 同解。

## 11 分块矩阵：行列式、转置与对角块求逆

### 11.1 分块矩阵的行列式

设 $A,B$ 分别为 $m,n$ 阶方阵，各分块尺寸相容。

$$
\begin{vmatrix}A&C\\0&B\end{vmatrix}
=\begin{vmatrix}A&0\\C&B\end{vmatrix}
=\lvert A\rvert\lvert B\rvert,
$$

$$
\begin{vmatrix}0&A\\B&C\end{vmatrix}
=\begin{vmatrix}C&A\\B&0\end{vmatrix}
=(-1)^{mn}\lvert A\rvert\lvert B\rvert.
$$

### 11.2 分块矩阵的转置

既要交换子块的行列位置，也要转置每一个子块：

$$
\begin{pmatrix}A\\B\end{pmatrix}^{\mathrm T}
=\begin{pmatrix}A^{\mathrm T}&B^{\mathrm T}\end{pmatrix},
\qquad
\begin{pmatrix}A&B\\C&D\end{pmatrix}^{\mathrm T}
=\begin{pmatrix}A^{\mathrm T}&C^{\mathrm T}\\B^{\mathrm T}&D^{\mathrm T}\end{pmatrix}.
$$

### 11.3 对角分块矩阵的逆

若 $A,B$ 可逆，则主对角块各自取逆：

$$
\begin{pmatrix}A&0\\0&B\end{pmatrix}^{-1}
=\begin{pmatrix}A^{-1}&0\\0&B^{-1}\end{pmatrix}.
$$

### 11.3 续：五类分块求逆公式

以下为原 11.3 的续页内容，含 $A^{-1},B^{-1}$ 的等式均要求 $A,B$ 可逆，且所有分块尺寸相容。

**纯副对角块：先换序，再取逆。**

$$
\begin{pmatrix}0&A\\B&0\end{pmatrix}^{-1}
=\begin{pmatrix}0&B^{-1}\\A^{-1}&0\end{pmatrix},
\qquad
\begin{pmatrix}C&A\\B&0\end{pmatrix}^{-1}
=\begin{pmatrix}0&B^{-1}\\A^{-1}&-A^{-1}CB^{-1}\end{pmatrix}.
$$

**上三角分块：**

$$
\begin{pmatrix}A&C\\0&B\end{pmatrix}^{-1}
=\begin{pmatrix}A^{-1}&-A^{-1}CB^{-1}\\0&B^{-1}\end{pmatrix}.
$$

**下三角分块：**

$$
\begin{pmatrix}A&0\\C&B\end{pmatrix}^{-1}
=\begin{pmatrix}A^{-1}&0\\-B^{-1}CA^{-1}&B^{-1}\end{pmatrix}.
$$

**0 在左上、0 在右下的另一种副对角型：**

$$
\begin{pmatrix}0&A\\B&C\end{pmatrix}^{-1}
=\begin{pmatrix}-B^{-1}CA^{-1}&B^{-1}\\A^{-1}&0\end{pmatrix}.
$$

记忆提示：纯副对角块先换序、再取逆；三角分块的非对角块变成**负的三因子乘积**，同行的对角块之逆放左，同列的对角块之逆放右。

#### 三阶对角矩阵与副对角矩阵示例

若 $a_1a_2a_3\ne0$，则

$$
\begin{pmatrix}a_1&0&0\\0&a_2&0\\0&0&a_3\end{pmatrix}^{-1}
=\begin{pmatrix}1/a_1&0&0\\0&1/a_2&0\\0&0&1/a_3\end{pmatrix},
$$

$$
\begin{pmatrix}0&0&a_1\\0&a_2&0\\a_3&0&0\end{pmatrix}^{-1}
=\begin{pmatrix}0&0&1/a_3\\0&1/a_2&0\\1/a_1&0&0\end{pmatrix}.
$$

### 11.4 分块矩阵的秩

$$
r\begin{pmatrix}A&0\\0&B\end{pmatrix}
=r\begin{pmatrix}0&A\\B&0\end{pmatrix}
=r(A)+r(B),
$$

$$
r\begin{pmatrix}A&0\\C&B\end{pmatrix}\ge r(A)+r(B),
\qquad
r\begin{pmatrix}A&C\\0&B\end{pmatrix}\ge r(A)+r(B).
$$

若 $A$ 可逆，则下三角分块取等号：

$$
r\begin{pmatrix}A&0\\C&B\end{pmatrix}=r(A)+r(B).
$$

理解方式：左下块可通过整块行消元消掉，即用第二块行减去 $CA^{-1}$ 乘第一块行。

### 11.5 分块对角矩阵的幂

当各对角块均为方阵时，对正整数 $m$：

$$
\operatorname{diag}(A,B,\ldots,C)^m
=\operatorname{diag}(A^m,B^m,\ldots,C^m).
$$

纯副对角分块矩阵不能照搬此公式。

## 12 线性相关性与线性表示

令 $A=(\alpha_1,\ldots,\alpha_s)$，$x=(x_1,\ldots,x_s)^{\mathrm T}$。

| 判据 | 线性相关 | 线性无关 |
| --- | --- | --- |
| 定义 | 存在不全为零的系数 $k_i$，使 $\sum k_i\alpha_i=0$ | 只有 $k_1=\cdots=k_s=0$ 时，才有 $\sum k_i\alpha_i=0$ |
| 线性表示 | 至少有一个向量可由其余向量线性表示 | 任何一个向量都不能由其余向量线性表示 |
| 秩 | $r(A)<s$ | $r(A)=s$ |
| 齐次方程 | $Ax=0$ 有非零解 | $Ax=0$ 只有零解 |

**线性表示与有解性：**

$$
\beta\text{ 可由 }\alpha_1,\ldots,\alpha_s\text{ 线性表示}
\Leftrightarrow
\beta=\sum_{i=1}^{s}k_i\alpha_i
\Leftrightarrow
Ax=\beta\text{ 有解}
\Leftrightarrow
r(A)=r(A,\beta).
$$

| 秩关系 | 方程情形 | 线性表示 |
| --- | --- | --- |
| $r(A)\ne r(A,\beta)$ | 无解 | 不能表示 |
| $r(A)=r(A,\beta)=s$ | 唯一解 | 唯一表示 |
| $r(A)=r(A,\beta)<s$ | 无穷多解 | 有无穷多种表示 |

**相关性判定的常用推论：**

- 无关向量组的子组仍无关；同步增加对应分量后仍无关。
- 向无关组加入一个向量：若变成相关，新增向量能被原组唯一表示；若新增向量不能被原组表示，则新组无关。
- 相关向量组增加向量后仍相关；对所有向量同步删除相同位置的分量后仍相关。
- 若较多的一组向量能由较少的一组线性表示，则前者线性相关。向量个数超过维数必相关。
- 三个线性无关的三维向量能表示任意三维向量。
- 若 $\beta$ 能被原组表示，则 $r(A,\beta)=r(A)$；否则 $r(A,\beta)=r(A)+1$。
- 若向量组 I 可由向量组 II 线性表示，则 $r(\mathrm I)\le r(\mathrm {II})$。

::: warning 校注
「拉长、缩短」指对组内所有向量同步增删相应坐标，不指单个向量乘倍数。
:::

## 13 矩阵乘积的常见结论

设 $A$ 为 $m\times n$，$B$ 为 $n\times p$。

### 13.1 $AB=0$

1. $r(A)+r(B)\le n$。
2. $B$ 的每一列都是 $Ax=0$ 的解。
3. 若 $A$ 是方阵且 $B\ne0$，则 $0$ 是 $A$ 的特征值，$B$ 的每个非零列都是相应的特征向量。
4. 若 $A,B$ 都非零，则 $A$ 的列向量组线性相关，$B$ 的行向量组线性相关。

### 13.2 $AB=C$

1. $AB$ 的列可由 $A$ 的列线性表示；$AB$ 的行可由 $B$ 的行线性表示。
2. 当 $BA$ 也有定义时，$BA$ 的列可由 $B$ 的列线性表示；$BA$ 的行可由 $A$ 的行线性表示。
3. 若 $A$ 可逆，则 $AB$ 与 $B$ 的行空间相同；若 $B$ 可逆，则 $AB$ 与 $A$ 的列空间相同。
4. $r(A)=r(A,AB)$，$r(B)=r\begin{pmatrix}B\\AB\end{pmatrix}$。
5. 若 $A$ 列满秩，则 $ABx=0$ 与 $Bx=0$ 同解；若 $B$ 行满秩，则 $B^{\mathrm T}A^{\mathrm T}x=0$ 与 $A^{\mathrm T}x=0$ 同解。

### 13.3 $AB=E$

$A$ 行满秩，$B$ 列满秩。

## 14 比较 $AB$ 与 $BA$，以及交换条件

先比较 $AB$ 与 $BA$，**不假设** $AB=BA$。设 $A$ 为 $m\times n$，$B$ 为 $n\times m$。

1. $AB,BA$ 的非零特征值相同，且代数重数相同；若 $m=n$，连零特征值的代数重数也相同。
2. $\operatorname{tr}(AB)=\operatorname{tr}(BA)$。$A,B$ 本身可以不是方阵。
3. $AB$ 与 $BA$ 不一定相似。若 $A$ 或 $B$ 可逆（因而同阶方阵），则二者相似。
4. 即便是同阶方阵，$AB$ 与 $BA$ 的秩也未必相同。

**特殊恒等式与一般交换条件（14 续）：** 设 $A,B$ 为同阶方阵。若 $AB=aA+bB$ 且 $ab\ne0$，则

$$
AB=BA,\qquad r(A)=r(B),
$$

且 $A,B$ 的特征向量集合相同。若只知道 $AB=BA$，则在复数域上可保证存在公共特征向量。

::: warning 校注
只在实数域找向量时，交换 $AB=BA$ 不保证存在实公共特征向量。
:::

## 15 方程组解的判定

设 $A$ 为 $m\times n$ 矩阵。

| 方程组 | 解的情形 | 充要条件 |
| --- | --- | --- |
| $Ax=0$ | 只有零解 | $r(A)=n$ |
| $Ax=0$ | 有非零解 | $r(A)<n$ |
| $Ax=b$ | 无解 | $r(A)\ne r(A,b)$ |
| $Ax=b$ | 唯一解 | $r(A)=r(A,b)=n$ |
| $Ax=b$ | 无穷多解 | $r(A)=r(A,b)<n$ |

## 16 方程组同解

以下 $A,B$ 有相同列数，意味着未知量数目一致。

### 16.1 齐次：$Ax=0$ 与 $Bx=0$

- $A,B$ 的行空间相同；等价地，$r(A)=r(B)=r\begin{pmatrix}A\\B\end{pmatrix}$。
- 两组解互相包含；也可只验一边包含，再验 $r(A)=r(B)$。
- 若 $A,B$ 还有相同行数，则同解也等价于 $A$ 可经初等行变换化为 $B$，或存在可逆矩阵 $P$ 使 $PA=B$。

### 16.2 非齐次：$Ax=\beta$ 与 $Bx=\gamma$

在**两组都有解**的前提下，同解等价于以下任一条件：

- 两个增广矩阵的行空间相同；若行数相同，亦等价于二者行等价。
- $r(A\mid\beta)=r(B\mid\gamma)=r\begin{pmatrix}A&\beta\\B&\gamma\end{pmatrix}$。
- 齐次方程 $Ax=0$、$Bx=0$ 同解，且两个非齐次方程组有一个公共解。

::: warning 校注
若两组均无解，解集同为空，也属于同解，但不必满足上述秩或行空间条件。因此比较非齐次同解前先确认两组都有解。
:::

## 17 $Ax=0$ 的解均为 $Bx=0$ 的解

- 此时 $r(A)\ge r(B)$，且 $B$ 的行可由 $A$ 的行线性表示。
- $Ax=0$ 与 $\begin{pmatrix}A\\B\end{pmatrix}x=0$ 同解，且 $r(A)=r\begin{pmatrix}A\\B\end{pmatrix}$。

## 18 常见的同解方程组

1. 对实矩阵，$Ax=0$ 与 $A^{\mathrm T}Ax=0$ 同解，对应系数矩阵的行空间相同。
2. 对实矩阵，$A^{\mathrm T}x=0$ 与 $AA^{\mathrm T}x=0$ 同解，对应系数矩阵的行空间相同。
3. 若 $P$ 列满秩，则 $PBx=0$ 与 $Bx=0$ 同解。

::: warning 校注
矩形情形的系数矩阵不一定同型，不能写成彼此经初等行变换化成。例如 $A$ 与 $A^{\mathrm T}A$ 的行数可能不同，只能比较它们的解集或行空间。
:::

## 19 正交矩阵

实方阵 $A$ 正交，当且仅当

$$
A^{\mathrm T}A=AA^{\mathrm T}=E
\quad\Longleftrightarrow\quad
A^{-1}=A^{\mathrm T}.
$$

正交矩阵的性质：

- $\det A=\pm1$。
- 每个特征值 $\lambda$ 都满足 $\lvert\lambda\rvert=1$；若 $\lambda$ 是实数，则 $\lambda=\pm1$。
- 任意两条不同的行（或列）内积为 $0$，每条行（或列）的模长为 $1$。

## 20 反对称矩阵

$A^{\mathrm T}=-A$，即 $a_{ij}=-a_{ji}$。主对角线元素全为零；奇数阶实反对称矩阵的行列式为 $0$。

## 21 常见矩阵变换的特征值与特征向量

设 $A\alpha=\lambda\alpha$，$\alpha\ne0$。

| 矩阵 | 相应特征值 | 相应特征向量 | 适用条件或说明 |
| --- | --- | --- | --- |
| $A$ | $\lambda$ | $\alpha$ | 原特征对 |
| $A^{\mathrm T}$ | $\lambda$ | 不一定为 $\alpha$ | 与 $A$ 的特征多项式相同 |
| $A^{-1}$ | $1/\lambda$ | $\alpha$ | $A$ 可逆 |
| $A^{*}$ | $\det(A)/\lambda$ | $\alpha$ | 该式要求 $\lambda\ne0$ |
| $A^m$ | $\lambda^m$ | $\alpha$ | $m$ 为正整数 |
| $A+kE$ | $\lambda+k$ | $\alpha$ | $k$ 为标量 |
| $f(A)$ | $f(\lambda)$ | $\alpha$ | $f$ 为多项式 |
| $P^{-1}AP$ | $\lambda$ | $P^{-1}\alpha$ | $P$ 可逆 |

反向地，若 $B$ 的特征向量是 $\alpha$，且 $A=PBP^{-1}$，则 $A$ 的对应特征向量为 $P\alpha$。

## 22 判定对角化与相似

### 22.1 判断 $A$ 能否在指定数域上相似对角化

1. 若 $A$ 为实对称矩阵，直接判定可正交对角化。
2. 一般情形，特征多项式须在指定数域上分裂。有 $n$ 个互异特征值时，可对角化。
3. 若有重根，对每个 $\lambda$ 行化简 $A-\lambda E$；只有各特征空间维数 $n-r(A-\lambda E)$ 都等于相应代数重数，才可对角化。

### 22.2 判断 $A,B$ 是否相似（22 续）

先比较阶数和特征多项式；迹、秩等不同也可立即排除。若二者都可对角化，则特征值含重数一致就足够了。有重根而不知能否对角化时，只比较 $A-\lambda E$ 和 $B-\lambda E$ 的秩一般不够；可求可逆 $P$ 使 $AP=PB$。

::: warning 校注
重根时只看一次行化简的零行数，不是一般的相似判据。
:::

## 23 一般矩阵与实对称矩阵

| 比较项 | 一般矩阵 | 实对称矩阵 |
| --- | --- | --- |
| 不同特征值对应的特征向量 | 线性无关 | 彼此正交 |
| 特征值 | 可能有非实特征值 | 全是实数 |
| 可否对角化 | 不一定 | 一定能正交对角化 |
| 设问 | 求可逆 $P$，使 $P^{-1}AP=\Lambda$ | 求正交 $Q$，使 $Q^{-1}AQ=Q^{\mathrm T}AQ=\Lambda$ |
| 做法 | 求特征值和各特征空间的基；若可选足 $n$ 个无关特征向量，将其作列得到 $P$ | 求各特征空间的基，分别正交化、单位化，依次作列组成 $Q$ |

$\Lambda$ 的对角元素顺序要与 $P$ 或 $Q$ 的列所对应的特征值一致。

## 24 施密特正交化

输入线性无关的 $\alpha_1,\alpha_2,\alpha_3$，用 $\langle\cdot,\cdot\rangle$ 表示内积：

$$
\begin{aligned}
\beta_1&=\alpha_1,\\
\beta_2&=\alpha_2-\frac{\langle\alpha_2,\beta_1\rangle}{\langle\beta_1,\beta_1\rangle}\beta_1,\\
\beta_3&=\alpha_3-\frac{\langle\alpha_3,\beta_1\rangle}{\langle\beta_1,\beta_1\rangle}\beta_1
-\frac{\langle\alpha_3,\beta_2\rangle}{\langle\beta_2,\beta_2\rangle}\beta_2.
\end{aligned}
$$

如需标准正交组，再令 $\eta_i=\beta_i/\lVert\beta_i\rVert$。

## 25 相似、合同、等价

| 关系 | 形式 | 条件 |
| --- | --- | --- |
| 相似 | $P^{-1}AP=B$ | $A,B$ 为同阶方阵，$P$ 可逆 |
| 合同 | $C^{\mathrm T}AC=B$ | $A,B$ 为同阶方阵，$C$ 可逆 |
| 等价 | $PAQ=B$ | $A,B$ 同型，$P,Q$ 可逆；也等价于可经有限次初等行、列变换互化，或二者同秩 |

相似、合同均推出等价；一般情形下相似与合同互不推出。实对称矩阵若相似，则也合同（可用正交矩阵实现）。

## 补充速查（不在原稿 25 节内）

> 以下内容由本站根据《线性代数考点汇总》的相关章节补充整理，不属于《线代 10 页纸重排》原稿。详推导、例题与边界说明见各章正文和专题页。

### A. 结构化行列式与递推

- **全排列定义：** $n$ 阶行列式 $D=\sum_{\sigma\in S_n}\operatorname{sgn}(\sigma)\,a_{1\sigma(1)}\cdots a_{n\sigma(n)}$，每行每列各取一个元素，符号由列标排列的逆序数奇偶决定；对换两行（列）变号。
- **等行和（或等列和）行列式：** 每行加到第一行，得 $(a+(n-1)b)(a-b)^{n-1}$（主对角元 $a$、其余元 $b$）。
- **三对角行列式：** 主对角为 $d$、上下次对角分别为 $b,c$ 时，$D_n=dD_{n-1}-bcD_{n-2}$，初值 $D_0=1,D_1=d$（按第一行展开即得）。
- **一阶线性递推：** $x_{n+1}=ax_n+b$，则 $a\ne1$ 时 $x_n=a^{n-1}x_1+b\dfrac{1-a^{n-1}}{1-a}$；$a=1$ 时 $x_n=x_1+(n-1)b$。
- **爪形与分块：** 爪形先用主对角主元消去第一列（或第一行）；含 $A$ 的低阶行列式先看能否用上述“认形”递推，递推求出的通项要回验初值。

### B. 分块消元（Schur 补）

- $A$ 可逆时：$\begin{pmatrix}A&B\\C&D\end{pmatrix}\sim\begin{pmatrix}A&B\\O&D-CA^{-1}B\end{pmatrix}$，故 $|M|=|A|\,|D-CA^{-1}B|$。
- $D$ 可逆时：$|M|=|D|\,|A-BD^{-1}C|$。
- 先检查所要求逆的子块可逆；分块行变换与列变换会涉及换行换列的符号 $(-1)^{mn}$，不要随手交换块的位置。

### C. 矩阵高次幂的降幂

- 若 $g(A)=O$（零化多项式），用 $x^k=q(x)g(x)+r(x)$ 作带余除法，则 $A^k=r(A)$，其中 $\deg r<\deg g$；不要丢掉常数项所乘的 $E$。
- Cayley–Hamilton：$\varphi_A(\lambda)=\det(\lambda E-A)$ 满足 $\varphi_A(A)=O$，故任何 $n$ 阶方阵都可用特征多项式把 $A^k$ 降为次数小于 $n$ 的矩阵多项式。
- 已知 $A=P\Lambda P^{-1}$ 时 $A^k=P\Lambda^kP^{-1}$；只求迹时 $\operatorname{tr}(A^k)=\sum_i\lambda_i^k$（按代数重数）。

### D. 公共解与同解

- 公共解：齐次 $Ax=0$ 与 $Bx=0$ 联立为 $\begin{pmatrix}A\\B\end{pmatrix}x=0$，公共解空间维数 $=n-r\begin{pmatrix}A\\B\end{pmatrix}$；非齐次则把右端一并堆叠。已知一组通解时，也可把它代入另一组方程约束自由参数。
- 同解（齐次）：$N(A)=N(B)\iff \operatorname{Row}(A)=\operatorname{Row}(B)\iff r(A)=r(B)=r\begin{pmatrix}A\\B\end{pmatrix}$；只比较 $r(A)=r(B)$ 不够。
- 同解（非齐次）：先确认两组都有解，再比较增广矩阵 $(A\mid b)$ 与 $(B\mid d)$ 的行空间（行等价）；或验证两组通解完全一致。若 $b\ne0$，非齐次组与对应齐次组不可能同解（零向量不在非齐次解集中）。

### E. 二次曲面与定性判定

- 一般二次曲面 $x^{\mathrm T}Ax+2b^{\mathrm T}x+d=0$：先用正交变换消交叉项；$A$ 可逆时中心为 $x_0=-A^{-1}b$，令 $x=y+x_0$ 后化为 $y^{\mathrm T}Ay+k=0$，$k=d-b^{\mathrm T}A^{-1}b$，再按惯性与 $k$ 符号判椭球/双曲面。$A$ 奇异时先看一次项在零特征值方向是否存在：存在为抛物面型，不存在为柱面或平行平面型。
- 正定：特征值全 $>0$，等价于顺序主子式全 $>0$；负定：特征值全 $<0$，等价于 $(-1)^k\Delta_k>0$（$k=1,\ldots,n$，符号交替）。
- 半正定：特征值全 $\ge0$，等价于**所有**主子式全 $\ge0$（只查顺序主子式不够）；半负定：所有特征值 $\le0$，等价于所有 $k$ 阶主子式乘 $(-1)^k$ 后 $\ge0$；不定：特征值有正有负，即同时存在取正、取负的值。

### F. 选学：线性空间、线性变换与欧氏空间

- 子空间：非空且对任意线性组合封闭；$\dim\operatorname{span}(\alpha_1,\ldots,\alpha_m)=r(\alpha_1,\ldots,\alpha_m)$。
- 换基（$P$ 的列为新基在旧基下的坐标）：$(\varepsilon')=\varepsilon P$，$x=Px'$，$x'=P^{-1}x$，同一线性变换的矩阵 $B=P^{-1}AP$。
- 秩–零度：$\dim V=n$ 时 $\dim\ker T+\dim\operatorname{Im}T=n$；对 $T(x)=Ax$ 即 $\dim N(A)=n-r(A)$、$\dim\operatorname{Im}T=r(A)$。
- 欧氏空间：$\langle\alpha,\beta\rangle$ 实对称、线性、正定；标准正交基下 $\alpha=\sum_i\langle\alpha,e_i\rangle e_i$；$W\oplus W^\perp=V$。
- 基本子空间：$N(A)=\operatorname{Row}(A)^\perp$，$N(A^{\mathrm T})=\operatorname{Col}(A)^\perp$，因此 $\mathbb{R}^n=\operatorname{Row}(A)\oplus N(A)$、$\mathbb{R}^m=\operatorname{Col}(A)\oplus N(A^{\mathrm T})$。
- 投影与最小二乘：$W=\operatorname{Col}(A)$、$A$ 列满秩时，投影矩阵 $P_W=A(A^{\mathrm T}A)^{-1}A^{\mathrm T}$；最小二乘的正规方程为 $A^{\mathrm T}Ax=A^{\mathrm T}b$。

---

[返回线性代数总览](/learn/linear-algebra/) · [下载原版《线代 10 页纸重排》PDF](/learn/linear-algebra/shizhi.pdf)
