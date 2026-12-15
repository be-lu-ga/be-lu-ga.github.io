---
title: "专题三：向量组、线性方程组与矩阵方程"
description: "梳理方程组、矩阵秩与向量组线性表示的对应关系，讲清矩阵方程的判定与行变换解法，并还原历年真题的完整解答。"
type: note
domain: learn
tags:
  - 线性代数
  - 向量组
  - 线性方程组
  - 矩阵方程
created: 2026-12-15
updated: 2026-12-15
---

# 专题三：向量组、线性方程组与矩阵方程

本专题把方程组何时有解、矩阵的秩与列向量组的线性关系放在一起理解，再用矩阵方程处理线性表示、求表示系数与求通解。

## 一、方程组、矩阵的秩与向量组

设 $A=(\alpha_1,\ldots,\alpha_n)$ 为 $m\times n$ 实矩阵，其中 $\alpha_i$ 为 $m$ 维列向量。对 $Ax=0$ 与 $Ax=b$，有 $x\in\mathbb{R}^n$、$b\in\mathbb{R}^m$；对矩阵方程 $AX=B$，设 $B$ 为 $m\times s$ 矩阵、$X$ 为 $n\times s$ 矩阵。记号 $r(A,B)$ 表示把 $B$ 的列接在 $A$ 的列后得到的分块矩阵 $(A\mid B)$ 的秩。

| 方程组解的情形 | 矩阵秩条件 | 列向量组视角 |
| --- | --- | --- |
| $Ax=0$ 只有零解 | $r(A)=n$<br>（方阵时 $\lvert A\rvert\ne0$） | $\alpha_1,\ldots,\alpha_n$ 线性无关 |
| $Ax=0$ 有非零解 | $r(A)<n$<br>（方阵时 $\lvert A\rvert=0$） | $\alpha_1,\ldots,\alpha_n$ 线性相关 |
| $Ax=b$ 无解 | $r(A)<r(A,b)$ | $b$ 不能由 $\alpha_1,\ldots,\alpha_n$ 线性表示 |
| $Ax=b$ 有唯一解 | $r(A)=r(A,b)=n$ | $b$ 可由 $\alpha_1,\ldots,\alpha_n$ 唯一线性表示 |
| $Ax=b$ 有无穷多解 | $r(A)=r(A,b)<n$ | $b$ 可由 $\alpha_1,\ldots,\alpha_n$ 线性表示，且表示不唯一 |
| $AX=B$ 有解 | $r(A)=r(A,B)$ | $B$ 的列向量组可由 $A$ 的列向量组线性表示<br>（当 $A$ 可逆时有唯一解 $X=A^{-1}B$） |

::: tip 记忆
- 齐次方程组一定有零解，所以只需区分“只有零解”和“有非零解”，判据都是 $r(A)$ 与列数 $n$ 的比较。
- 非齐次方程组先比较 $r(A)$ 与 $r(A,b)$：秩不等则无解；秩相等时，再看公共秩是否等于 $n$。等于 $n$ 有唯一解，小于 $n$ 有无穷多解。
- 表中的 $n$ 是未知数个数，也就是 $A$ 的列数；增广矩阵的秩 $r(A,b)$ 不可能小于 $r(A)$。
:::

## 二、线性表示与有解判定

### 1. 向量组的线性表示

向量组 $B$ 的各列均可由向量组 $A$ 线性表示，等价于存在矩阵 $C$，使

$$
AC=B.
$$

其中 $C$ 的第 $j$ 列就是 $B$ 第 $j$ 列的表示系数；把 $C$ 按列写成 $(c_1,\ldots,c_s)$，便有 $Ac_j=\beta_j$（$j=1,\ldots,s$）。

因此，$B$ 的列向量组可由 $A$ 的列向量组线性表示，当且仅当矩阵方程 $AX=B$ 有解，也当且仅当 $r(A)=r(A,B)$。单个向量 $b$ 可由 $A$ 的列向量组表示，就是 $s=1$ 的情形，即 $Ax=b$ 有解。

::: info 辨析
表中的“$B$ 的列组可由 $A$ 的列组线性表示”只说明单向表出，即存在矩阵 $C$ 使 $B=AC$。两个向量组等价还要求反向也能表出，即同时存在矩阵 $C,D$ 使 $B=AC$ 且 $A=BD$；等价向量组能互相线性表示，因而张成同一向量空间，秩相等。
:::

### 2. 把方程组的解翻译为列向量等式

将系数矩阵按列记作 $A=(\alpha_1,\ldots,\alpha_n)$，由矩阵与向量相乘的定义，

$$
Ax=x_1\alpha_1+x_2\alpha_2+\cdots+x_n\alpha_n.
$$

于是：

- $Ax=0$ 的解 $x=(c_1,\ldots,c_n)^{\mathrm T}$，对应列向量等式
  $$
  c_1\alpha_1+c_2\alpha_2+\cdots+c_n\alpha_n=0.
  $$
- $Ax=b$ 的解 $x=(d_1,\ldots,d_n)^{\mathrm T}$，对应列向量等式
  $$
  d_1\alpha_1+d_2\alpha_2+\cdots+d_n\alpha_n=b.
  $$

前者说明解向量的各分量正是列向量组线性相关的系数；后者说明解向量的各分量正是 $b$ 由列向量组线性表示的系数。

::: warning 易错
- “$r(A)=r(A,b)$”只说明方程组有解；要判定唯一解还必须核对它等于 $n$。漏掉与 $n$ 比较，就会把无穷多解误判成唯一解。
- “$r(A)<n$”只对 $Ax=0$ 直接说明有非零解；对 $Ax=b$，还必须先确认 $r(A)=r(A,b)$，否则可能无解。
- 对矩阵方程要按列理解：$AX=B$ 有解要求 $B$ 的每一列都能由 $A$ 的列组表示，不能只检查其中一列。
:::

## 三、矩阵方程的可解条件与解法

### 1. $AX=B$：原页的充要条件与求解步骤

对 $AX=B$（$A$ 为 $m\times n$ 实矩阵，$B$ 为 $m\times s$ 矩阵），原页给出的充要条件是

$$
AX=B\text{ 有解}\iff r(A)=r(A,B),
$$

等价地说：$B$ 的列向量组可由 $A$ 的列向量组线性表示，当且仅当存在 $n\times s$ 矩阵 $X$ 满足 $AX=B$。原页同时注明：当 $A$ 可逆时，解存在且唯一，且

$$
X=A^{-1}B.
$$

把原页的矩阵写法和真题解答归并起来，求解步骤如下：

1. **先判可解性。** 写出增广块 $(A\mid B)$，比较 $r(A)$ 与 $r(A,B)$；秩不等则无解。若 $A$ 可逆，则自动满足可解条件。
2. **用初等行变换求 $X$。** 当 $A$ 可逆时，把增广块化为左侧单位矩阵：
   $$
   \left(\begin{array}{c|c}
   A & B
   \end{array}\right)
   \xrightarrow{\text{初等行变换}}
   \left(\begin{array}{c|c}
   E & A^{-1}B
   \end{array}\right).
   $$
   此时右侧整块就是 $X=A^{-1}B$，无需先单独求逆矩阵。若 $A$ 不可逆但方程可解，则按列求解 $Ax=b_j$（$b_j$ 为 $B$ 的第 $j$ 列），把各列特解拼成 $X_0$，再给每一列加上 $Ax=0$ 的齐次通解。
3. **读回系数并检验。** 右半矩阵第 $j$ 列就是 $B$ 第 $j$ 列在 $A$ 的列组下的表示系数，最后代回 $AC=B$（或 $AX=B$）核对。

::: tip 记忆
若 $A$ 不可逆但 $AX=B$ 可解，取一个特解 $X_0$，则全部解为 $X=X_0+Z$，其中 $Z$ 的每一列都是 $Az=0$ 的解，即 $AZ=0$。若 $F$ 的列构成 $Ax=0$ 的基础解系，且 $r(A)=r$，则一般解可写为
$$
X=X_0+FK,
$$
其中 $K$ 为任意的 $(n-r)\times s$ 矩阵。特别地，若 $r(A)=n$（列满秩），则齐次方程只有零解，解仍唯一。
:::

### 2. $XA=B$：转置后归约

原页的对照表只单列了 $AX=B$，没有另列 $XA=B$。遇到左乘未知矩阵的方程，可直接转置为同一种标准形式，这是上述判定的直接推论。

设 $A$ 为 $m\times n$ 矩阵，$X$ 为 $p\times m$ 矩阵，$B$ 为 $p\times n$ 矩阵，则

$$
XA=B\iff A^{\mathrm T}X^{\mathrm T}=B^{\mathrm T}.
$$

对系数矩阵 $A^{\mathrm T}$ 使用 $AX=B$ 的可解判据，得到：$XA=B$ 有解，当且仅当

$$
r(A^{\mathrm T})=r(A^{\mathrm T},B^{\mathrm T})
\iff r(A)=r\begin{pmatrix}A\\B\end{pmatrix}.
$$

右端是把 $B$ 横放在 $A$ 下方所得纵向增广块的秩。这一条件也等价于：$B$ 的每个行向量均可由 $A$ 的行向量组线性表出。

求解时，把 $XA=B$ 转置成 $A^{\mathrm T}X^{\mathrm T}=B^{\mathrm T}$，按 $AX=B$ 的行变换步骤求出 $X^{\mathrm T}$，再转置回去。若 $A$ 可逆，则有唯一解

$$
X=BA^{-1},
$$

此时可用增广块计算：

$$
\left(\begin{array}{c|c}
A^{\mathrm T} & B^{\mathrm T}
\end{array}\right)
\xrightarrow{\text{初等行变换}}
\left(\begin{array}{c|c}
E & (BA^{-1})^{\mathrm T}
\end{array}\right).
$$

右侧整块转置后即为 $X$。若 $A$ 不可逆但方程有解，同样取一个特解 $X_0$，再添加满足 $ZA=0$ 的齐次解即可。

::: warning 易错
$AX=B$ 按列看，条件用横向增广块 $(A,B)$；$XA=B$ 按行看，转置后仍用横向增广块 $(A^{\mathrm T},B^{\mathrm T})$，即纵向堆叠 $A$ 与 $B$。可逆时，$AX=B$ 的解为 $X=A^{-1}B$，而 $XA=B$ 的解为 $X=BA^{-1}$，左右次序不能交换。
:::

## 四、历年真题与解答

### 真题 1

**题干**（2025–2026 B 卷 · 一（8））

设 $A,B$ 为 $n$ 阶方阵，$\beta$ 为 $n$ 维列向量，若 $A$ 的列向量组可由 $B$ 的列向量组线性表示，则（　）．

A. 若 $Ax=\beta$ 有解，则 $Bx=\beta$ 有解

B. 若 $A^{\mathrm T}x=\beta$ 有解，则 $B^{\mathrm T}x=\beta$ 有解

C. 若 $Bx=\beta$ 有解，则 $Ax=\beta$ 有解

D. 若 $B^{\mathrm T}x=\beta$ 有解，则 $A^{\mathrm T}x=\beta$ 有解

<details>
<summary>查看解答</summary>

$A$ 的列向量组可由 $B$ 的列向量组线性表示，等价于存在 $n$ 阶矩阵 $C$，使得

$$
A=BC.
$$

若 $Ax=\beta$ 有解，取一个解 $x_0$，则

$$
\beta=Ax_0=B(Cx_0).
$$

取 $x_1=Cx_0$，就得到 $Bx_1=\beta$，所以 $Bx=\beta$ 必有解。选 A。

</details>

### 真题 2

**题干**（2023–2024 B 卷 · 第三题，12 分）

设向量组 $\alpha_1=(1,0,1)^{\mathrm T}$，$\alpha_2=(0,1,1)^{\mathrm T}$，$\alpha_3=(1,3,5)^{\mathrm T}$ 不能被向量组 $\beta_1=(1,1,1)^{\mathrm T}$，$\beta_2=(1,2,3)^{\mathrm T}$，$\beta_3=(3,4,a)^{\mathrm T}$ 线性表出．

（1）求 $a$ 的值．

（2）将 $\beta_1,\beta_2,\beta_3$ 用 $\alpha_1,\alpha_2,\alpha_3$ 线性表出．

<details>
<summary>查看解答</summary>

（1）记 $B=(\beta_1,\beta_2,\beta_3)$．若 $\det B\ne0$，则 $B$ 可逆，任意三维向量 $\alpha_i$ 均可由 $\beta_1,\beta_2,\beta_3$ 线性表出（取系数列 $B^{-1}\alpha_i$ 即可）．由题意不能表出，必有 $\det B=0$：

$$
\begin{aligned}
\det B
&=
\begin{vmatrix}
1 & 1 & 3\\
1 & 2 & 4\\
1 & 3 & a
\end{vmatrix}
=
\begin{vmatrix}
1 & 1 & 3\\
0 & 1 & 1\\
0 & 2 & a-3
\end{vmatrix}\\
&=a-5=0
\quad\Rightarrow\quad a=5.
\end{aligned}
$$

检验充分性：当 $a=5$ 时 $r(B)=2$；而 $A=(\alpha_1,\alpha_2,\alpha_3)$ 满足

$$
\det A=
\begin{vmatrix}
1 & 0 & 1\\
0 & 1 & 3\\
1 & 1 & 5
\end{vmatrix}=1\ne0,
$$

即 $r(A)=3>r(B)$，故 $\alpha_1,\alpha_2,\alpha_3$ 确不能由 $\beta_1,\beta_2,\beta_3$ 线性表出，因此 $a=5$．

（2）求线性表示系数等价于解矩阵方程 $AC=B$．构造 $(A\mid B)$ 并作初等行变换，化为 $(E\mid C)$：

$$
\left(\begin{array}{ccc|ccc}
1 & 0 & 1 & 1 & 1 & 3\\
0 & 1 & 3 & 1 & 2 & 4\\
1 & 1 & 5 & 1 & 3 & 5
\end{array}\right)
\xrightarrow{r_3-r_1-r_2}
\left(\begin{array}{ccc|ccc}
1 & 0 & 1 & 1 & 1 & 3\\
0 & 1 & 3 & 1 & 2 & 4\\
0 & 0 & 1 & -1 & 0 & -2
\end{array}\right),
$$

$$
\xrightarrow{\substack{r_1-r_3\\ r_2-3r_3}}
\left(\begin{array}{ccc|ccc}
1 & 0 & 0 & 2 & 1 & 5\\
0 & 1 & 0 & 4 & 2 & 10\\
0 & 0 & 1 & -1 & 0 & -2
\end{array}\right).
$$

由右半部分三列读出表示式：

$$
\begin{aligned}
\beta_1 &= 2\alpha_1+4\alpha_2-\alpha_3,\\
\beta_2 &= \alpha_1+2\alpha_2,\\
\beta_3 &= 5\alpha_1+10\alpha_2-2\alpha_3.
\end{aligned}
$$

</details>

### 真题 3

**题干**（2025–2026 B 卷 · 一（3））

设 $A=(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$ 为 $4$ 阶方阵，若 $(-2,1,3,1)^{\mathrm T}$、$(1,0,0,-2)^{\mathrm T}$ 是齐次线性方程组 $Ax=0$ 的基础解系，则必有（　）．

A. $\alpha_1,\alpha_3,\alpha_4$ 线性无关

B. $\alpha_2,\alpha_3,\alpha_4$ 线性无关

C. $\alpha_1,\alpha_4$ 线性无关

D. $\alpha_2,\alpha_4$ 线性无关

<details>
<summary>查看解答</summary>

基础解系含 $2$ 个向量，故

$$
r(A)=4-2=2.
$$

任意 $3$ 个列向量必线性相关，排除 A、B．

由第二个解向量 $(1,0,0,-2)^{\mathrm T}$ 得

$$
\alpha_1-2\alpha_4=0,
\quad\text{即}\quad
\alpha_1=2\alpha_4,
$$

表明 $\alpha_1,\alpha_4$ 线性相关，排除 C．

验证 D：若 $k_2\alpha_2+k_4\alpha_4=0$，则 $(0,k_2,0,k_4)^{\mathrm T}$ 是 $Ax=0$ 的解，必可写为两个基础解的线性组合

$$
(0,k_2,0,k_4)^{\mathrm T}
=c_1(-2,1,3,1)^{\mathrm T}+c_2(1,0,0,-2)^{\mathrm T}.
$$

比较第 $3$ 与第 $1$ 个分量，得 $3c_1=0$ 及 $-2c_1+c_2=0$，解得 $c_1=c_2=0$．比较其余分量，便有 $k_2=c_1=0$、$k_4=c_1-2c_2=0$，从而 $k_2=k_4=0$．故 $\alpha_2,\alpha_4$ 线性无关，选 D．

</details>

### 真题 4

**题干**（2023–2024 B 卷 · 第四题，14 分）

已知 $A=(\alpha_1,\alpha_2,\alpha_3,\alpha_4)$，非齐次线性方程组 $Ax=b$ 的通解为

$$
(1,1,1,1)^{\mathrm T}
+k_1(1,0,2,1)^{\mathrm T}
+k_2(2,1,1,-1)^{\mathrm T},
$$

其中 $k_1,k_2$ 为任意常数．令 $B=(\alpha_1,\alpha_2,\alpha_3)$，求 $Bx=b$ 的通解．

<details>
<summary>查看解答</summary>

将特解与导出组的两个基础解翻译为四个列向量的线性等式：

$$
\begin{aligned}
\alpha_1+\alpha_2+\alpha_3+\alpha_4 &= b,\\
\alpha_1+2\alpha_3+\alpha_4 &= 0,\\
2\alpha_1+\alpha_2+\alpha_3-\alpha_4 &= 0.
\end{aligned}
$$

为过渡到不含 $\alpha_4$ 的方程组 $Bx=b$，将第 $1$ 式与第 $3$ 式相加消去 $\alpha_4$，得

$$
3\alpha_1+2\alpha_2+2\alpha_3=b,
$$

即 $(3,2,2)^{\mathrm T}$ 为 $Bx=b$ 的一个特解．

再将第 $2$ 式与第 $3$ 式相加消去 $\alpha_4$，得

$$
3\alpha_1+\alpha_2+3\alpha_3=0,
$$

即 $(3,1,3)^{\mathrm T}$ 为 $Bx=0$ 的一个非零解．

由 $Ax=0$ 的基础解系含 $2$ 个向量知 $r(A)=4-2=2$；又第 $2$ 式表明 $\alpha_4=-\alpha_1-2\alpha_3$ 可由 $\alpha_1,\alpha_2,\alpha_3$ 线性表示，故 $r(B)=r(A)=2$．因此 $Bx=0$ 的基础解系只含

$$
3-2=1
$$

个向量，$(3,1,3)^{\mathrm T}$ 已构成其基础解系．故 $Bx=b$ 的通解为

$$
x=(3,2,2)^{\mathrm T}+k(3,1,3)^{\mathrm T},\qquad k\in\mathbb{R}.
$$

</details>

## 方法清单

1. **先翻译，再比较秩。** 把线性表示写成系数矩阵方程：$A$ 按列分块，$Ax=b$ 对应 $\sum_i x_i\alpha_i=b$，多列的 $B$ 对应 $AC=B$。
2. **解非齐次方程先看两个秩，再看 $n$。** 先判 $r(A)$ 与 $r(A,b)$ 是否相等，再以是否等于 $n$ 区分唯一解和无穷多解。
3. **求表示系数用增广块。** $A$ 可逆时，$(A\mid B)\to(E\mid A^{-1}B)$；$XA=B$ 则先转置，化为 $(A^{\mathrm T}\mid B^{\mathrm T})\to(E\mid (BA^{-1})^{\mathrm T})$，最后再转置。
4. **参数问题要检验充分性。** 由“不能线性表出”得到行列式为零，只是筛选出必要的参数值；还应验证该参数下秩关系确实保证不能表出，不能把行列式为零直接当作充要条件。
5. **基础解系的两个用途。** 解的个数给出秩：若 $Ax=0$ 的基础解系含 $t$ 个向量，则 $r(A)=n-t$；把特解及基础解代入 $Ax$，则每个解向量都给出一个列向量等式，可用于消元求缩小组的通解。

## 相关章节
- [线性代数总览](../index.md)
- 线性表示、极大无关组与向量组的秩：[向量组](../chapters/03-vector-systems.md)
- 齐次与非齐次方程组的解结构：[线性方程组](../chapters/04-linear-equations.md)
