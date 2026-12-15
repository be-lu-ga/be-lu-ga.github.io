---
title: "02 矩阵"
description: "梳理矩阵运算、方阵幂、逆与伴随、初等变换、秩与分块矩阵，含分块消元与 Schur 补、凑因式解矩阵方程及历年真题。"
type: note
domain: learn
tags: [线性代数, 矩阵, 逆矩阵, 初等变换, 矩阵的秩]
created: 2026-12-15
updated: 2026-12-16
---

# 02 矩阵
本章对应《线性代数考点汇总》第 13–26 页，按原讲义顺序整理矩阵的基本概念、运算、逆与秩，并完整收录该范围内的 20 道历年真题。**补充**：在分块矩阵求逆之后加入分块消元（分块初等变换）与 Schur 补，讲清一般分块行列式何时能降为低阶行列式。约定 $E$（或 $E_n$）为 $n$ 阶单位矩阵，$O$ 为零矩阵，$A^{\mathrm T}$ 为 $A$ 的转置，$A^*$ 为 $A$ 的伴随矩阵；运算均假定尺寸相容。

## 矩阵的概念与基本运算
### 线性运算
- 仅**同型矩阵**（行数、列数分别相同）可以作加减法：$A\pm B$ 就是对应位置元素相加减。
- **数乘** $kA$：把 $A$ 的每个元素同乘实数 $k$，即 $(kA)_{ij}=ka_{ij}$。

### 矩阵乘法
设 $A=(a_{ik})$ 为 $m\times n$ 矩阵，$B=(b_{kj})$ 为 $n\times s$ 矩阵。仅当左矩阵的列数等于右矩阵的行数时，乘积 $C=AB$ 有定义，且 $C$ 为 $m\times s$ 矩阵，其第 $(i,j)$ 元为 $A$ 的第 $i$ 行与 $B$ 的第 $j$ 列对应元素乘积之和：

$$
c_{ij}=\sum_{k=1}^{n}a_{ik}b_{kj}\qquad (i=1,\dots,m;\ j=1,\dots,s).
$$

- 矩阵乘法一般不满足交换律：$AB\ne BA$（甚至其中一边可能无定义）。
- 矩阵乘法没有一般意义下的消去律：由 $AB=O$ **不能**推出 $A=O$ 或 $B=O$；同样，$AB=AC$ 一般也不能消去 $A$。
- 乘法满足结合律与分配律（只要运算有定义），这是外积降幂、分块相乘的依据。

### 转置
将矩阵 $A$ 的行与列互换所得矩阵记作 $A^{\mathrm T}$。转置满足

$$
(A^{\mathrm T})^{\mathrm T}=A,\qquad
(A+B)^{\mathrm T}=A^{\mathrm T}+B^{\mathrm T},\qquad
(kA)^{\mathrm T}=kA^{\mathrm T},\qquad
(AB)^{\mathrm T}=B^{\mathrm T}A^{\mathrm T}.
$$
注意乘积的转置要**倒序**：$(AB)^{\mathrm T}=B^{\mathrm T}A^{\mathrm T}$。

### 迹与外积
- 方阵主对角元之和称为**迹**，记作 $\mathrm{tr}(A)=\sum_{i=1}^{n}a_{ii}$，它满足线性性 $\mathrm{tr}(kA+lB)=k\,\mathrm{tr}(A)+l\,\mathrm{tr}(B)$。
- 对 $A_{m\times n}$、$B_{n\times m}$，有 $\mathrm{tr}(AB)=\mathrm{tr}(BA)$。
- 特别地，对 $n$ 维列向量 $\alpha,\beta$，有 $\mathrm{tr}(\alpha\beta^{\mathrm T})=\beta^{\mathrm T}\alpha=\alpha^{\mathrm T}\beta$。
### 特殊矩阵
- **数量矩阵** $aE$：与任意同阶方阵可交换，且 $|aE|=a^n$。
- **三角矩阵与对角矩阵**：同类型上（下）三角矩阵之和、积仍为同类型三角矩阵；对角矩阵 $\Lambda=\mathrm{diag}(\lambda_1,\dots,\lambda_n)$ 满足 $\Lambda^k=\mathrm{diag}(\lambda_1^k,\dots,\lambda_n^k)$。
- **对称矩阵与反对称矩阵**：对称矩阵满足 $A^{\mathrm T}=A$；反对称矩阵满足 $A^{\mathrm T}=-A$，其主对角元全为 $0$。对奇数阶反对称矩阵 $A$，由 $|A|=|A^{\mathrm T}|=|-A|=(-1)^n|A|=-|A|$ 必有 $|A|=0$。

**题干** **2023–2024 A 卷 · 二（2）** 已知

$$
N=\begin{pmatrix} 1&-2&3\\ -4&5&-6\\ 7&-8&9 \end{pmatrix}=A+C,
$$
其中 $A^{\mathrm T}=A$，$C^{\mathrm T}=-C$。求 $C$。
<details>
<summary>查看解答</summary>

将 $N=A+C$ 两边转置并代入对称、反对称条件，得 $N^{\mathrm T}=A^{\mathrm T}+C^{\mathrm T}=A-C$。两式相减消去对称部分 $A$，得

$$
C=\frac12(N-N^{\mathrm T})
=\frac12\left[
\begin{pmatrix} 1&-2&3\\ -4&5&-6\\ 7&-8&9 \end{pmatrix}
-
\begin{pmatrix} 1&-4&7\\ -2&5&-8\\ 3&-6&9 \end{pmatrix}
\right]
=\begin{pmatrix} 0&1&-2\\ -1&0&1\\ 2&-1&0 \end{pmatrix}.
$$
</details>

::: tip 记忆
任意实方阵都可唯一分解为对称部分与反对称部分之和：$A=\frac12(A+A^{\mathrm T})+\frac12(A-A^{\mathrm T})$，本题的 $C$ 就是反对称部分。
:::
**题干** **2020–2021 A 卷 · 一（4）** 设 $4$ 阶方阵 $A=(\alpha,\beta_1,\beta_2,\beta_3)$，$B=(\gamma,\beta_1,\beta_2,\beta_3)$，其中 $\alpha,\gamma,\beta_1,\beta_2,\beta_3$ 均为 $4$ 维列向量，且已知行列式 $|A|=4$，$|B|=1$，则 $|A+B|=$ ______。
<details>
<summary>查看解答</summary>

按对应列相加得 $A+B=(\alpha+\gamma,2\beta_1,2\beta_2,2\beta_3)$。从第二、三、四列各提出一个公因子 $2$，再固定后三列并按第一列拆分行列式：

$$
|A+B|=2^3\begin{vmatrix}\alpha+\gamma&\beta_1&\beta_2&\beta_3\end{vmatrix}=2^3\left(\begin{vmatrix}\alpha&\beta_1&\beta_2&\beta_3\end{vmatrix}+\begin{vmatrix}\gamma&\beta_1&\beta_2&\beta_3\end{vmatrix}\right)=2^3(|A|+|B|)=8(4+1)=40.
$$
</details>

## 方阵的幂与多项式
- **利用结合律与低次幂降幂**：若 $A=\alpha\beta^{\mathrm T}$（$\alpha,\beta$ 为 $n$ 维列向量），利用结合律合并中间标量 $\beta^{\mathrm T}\alpha$，得

$$
A^2=\alpha(\beta^{\mathrm T}\alpha)\beta^{\mathrm T}=(\beta^{\mathrm T}\alpha)A,
\qquad
A^n=(\beta^{\mathrm T}\alpha)^{n-1}A\quad(n\ge1).
$$

- **矩阵多项式配凑**：当方阵 $A$ 满足多项式方程 $f(A)=O$ 时，常把常数项移到右边，再将左边分解出形如 $(A-cE)B$ 的因子；只要凑成 $(A-cE)B=kE$（$k\ne0$），便可由单边逆判定 $A-cE$ 可逆，并得到 $(A-cE)^{-1}=\frac1k B$。后面逆矩阵一节的 2023–2024 B 卷 · 一（6）正是这一方法。

**题干** **2020–2021 A 卷 · 一（1）** 已知 $\alpha=(1,5,3)$，$\beta=\left(1,\frac15,\frac13\right)$，设 $A=\alpha^{\mathrm T}\beta$，其中 $\alpha^{\mathrm T}$ 为 $\alpha$ 的转置，则 $A^n=$ ______。
<details>
<summary>查看解答</summary>

题中 $\alpha,\beta$ 为行向量，$A=\alpha^{\mathrm T}\beta$ 是列向量与行向量的外积，其高次幂由中间标量 $\beta\alpha^{\mathrm T}$ 决定。先计算该标量 $\beta\alpha^{\mathrm T}=1\cdot1+\frac15\cdot5+\frac13\cdot3=3$。利用矩阵乘法结合律合并中间的 $n-1$ 个标量因子：

$$
A^n=\underbrace{(\alpha^{\mathrm T}\beta)(\alpha^{\mathrm T}\beta)\cdots(\alpha^{\mathrm T}\beta)}_{n\text{ 个}}
=\alpha^{\mathrm T}(\beta\alpha^{\mathrm T})^{n-1}\beta
=3^{n-1}\alpha^{\mathrm T}\beta
=3^{n-1}\begin{pmatrix} 1&\frac15&\frac13\\[2pt] 5&1&\frac53\\[2pt] 3&\frac35&1 \end{pmatrix}.
$$
</details>

**题干** **2023–2024 B 卷 · 一（3）** 设 $A=E+\alpha\beta^{\mathrm T}$，其中 $E$ 为 $n$ 阶单位矩阵，$\alpha,\beta$ 均为 $n$ 维实列向量且满足 $\alpha^{\mathrm T}\beta=0$，则 $A^n=$ ______。
<details>
<summary>查看解答</summary>

由 $\alpha^{\mathrm T}\beta=0$（标量转置不变，故 $\beta^{\mathrm T}\alpha=0$）得外积矩阵的平方为零：$(\alpha\beta^{\mathrm T})^2=\alpha(\beta^{\mathrm T}\alpha)\beta^{\mathrm T}=O$。用二项式定理展开 $(E+\alpha\beta^{\mathrm T})^n$，二次及更高次项全为零：

$$
A^n=E+\sum_{k=1}^{n}\binom{n}{k}(\alpha\beta^{\mathrm T})^k
=E+n\alpha\beta^{\mathrm T}+\sum_{k=2}^{n}\binom{n}{k}(\alpha\beta^{\mathrm T})^k
=E+n\alpha\beta^{\mathrm T}.
$$
</details>

::: tip 记忆
秩一外积的幂看中间的标量；若 $N^2=O$，则 $(E+N)^n=E+nN$。二项式展开要求参与展开的矩阵彼此可交换：$E$ 与任意同阶方阵可交换，但一般两个矩阵 $A+B$ 不能直接套用二项式定理。
:::
## 逆矩阵与伴随矩阵
**伴随矩阵**：设 $A=(a_{ij})$ 为 $n$ 阶方阵（$n\ge2$），$A_{ij}$ 为元素 $a_{ij}$ 的代数余子式。将全部代数余子式排成矩阵后再转置，定义为 $A$ 的伴随矩阵

即 $A^*=(A_{ij})^{\mathrm T}$，$A^*$ 的第 $j$ 行第 $i$ 列元素为 $A_{ij}$。由按行（列）展开定理与异行展开公式，$A$ 与 $A^*$ 的乘积对角元均为 $|A|$、非对角元全为 $0$，从而有

$AA^*=A^*A=|A|E$。
特别地，对二阶方阵 $\begin{pmatrix}a&b\\c&d\end{pmatrix}$，直接按代数余子式定义可得其伴随矩阵为

$\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$，
即交换主对角元并对副对角元取相反数。

**逆矩阵**：对 $n$ 阶方阵 $A$，若存在 $n$ 阶方阵 $B$ 使 $AB=BA=E$，称 $A$ 可逆，记 $B=A^{-1}$。

- **可逆的充要条件**：$A$ 可逆 $\iff |A|\ne0$；此时逆矩阵唯一，且

$$
A^{-1}=\frac1{|A|}A^*
\qquad\text{（等价地， }A^*=|A|A^{-1}\text{）}.
$$

- **单边逆即互逆**：对同阶方阵 $A,B$，只要满足 $AB=E$（或 $BA=E$），由方阵乘积行列式 $|AB|=|A||B|=1$ 知 $|A|\ne0$，从而 $B=A^{-1}$。遇到多项式或矩阵方程条件时，常通过移项、因式分解配凑出 $(A-cE)B=kE$（$k\ne0$），由该性质即可同时证明可逆并写出逆矩阵。
- **运算性质**：设 $A,B$ 为 $n$ 阶可逆矩阵，$k\ne0$，则

$$
(A^{-1})^{-1}=A,\qquad
(kA)^{-1}=\frac1kA^{-1},\qquad
(A^{\mathrm T})^{-1}=(A^{-1})^{\mathrm T},\qquad
(AB)^{-1}=B^{-1}A^{-1},\qquad
|A^{-1}|=|A|^{-1}.
$$
::: warning 易错
$A,B$ 可逆不能保证 $A+B$ 可逆；即便 $A+B$ 可逆，一般也有 $(A+B)^{-1}\ne A^{-1}+B^{-1}$。另外，$AB=E$ 对同阶方阵即可推出互逆，但对不同阶的矩形矩阵只能谈单侧逆，不能套用此结论。
:::
**题干** **2023–2024 B 卷 · 一（6）** 设矩阵 $A$ 满足 $A^2-A-4E=0$，其中 $E$ 是单位矩阵，则 $(A-E)^{-1}=$ ______。
<details>
<summary>查看解答</summary>

将常数项移到等式右侧，左侧提取公因式 $A-E$：

$$
A^2-A=4E
\quad\Rightarrow\quad
(A-E)A=4E
\quad\Rightarrow\quad
(A-E)\left(\frac14A\right)=E.
$$
得到 $(A-E)^{-1}=\frac14A$。
</details>

**题干** **2019–2020 A 卷 · 一（3）** （3 分）已知 $A=\frac12\begin{pmatrix}1&-\sqrt3\\\sqrt3&1\end{pmatrix}$ 满足 $A^6=E$，则 $A^{11}=$ ______。
<details>
<summary>查看解答</summary>

由于 $11$ 比 $6$ 的倍数 $12$ 少 $1$，将 $A^{11}$ 再乘一个 $A$，得 $A^{11}A=(A^6)^2=E$。按二阶矩阵求逆公式得

$$
A^{11}=A^{-1}=\frac12\begin{pmatrix}1&\sqrt3\\-\sqrt3&1\end{pmatrix}.
$$
</details>

**题干** **2025–2026 A 卷 · 第三题（1）** （5 分）已知 $A,B$ 为三阶方阵，且满足 $2A^{-1}B=B-4E$，其中 $E$ 是三阶单位矩阵。证明矩阵 $A-2E$ 可逆。
<details>
<summary>查看解答</summary>

题设中出现 $A^{-1}$，表明 $A$ 可逆。等式两边左乘 $A$ 得 $2B=A(B-4E)$。为凑出左因子 $A-2E$，两边同时减去 $2(B-4E)$：

$$
(A-2E)(B-4E)=A(B-4E)-2(B-4E)=2B-2B+8E=8E.
$$
于是

$$
(A-2E)\left(\frac18(B-4E)\right)=E,
$$
故 $A-2E$ 可逆，且 $(A-2E)^{-1}=\frac18(B-4E)$。
</details>

## 初等变换与初等矩阵
对矩阵施行**对换、数乘、倍加**三类行（列）操作，称为初等行（列）变换；由 $n$ 阶单位矩阵 $E$ 经过一次初等变换得到的矩阵称为**初等矩阵**。

| 类型 | 行变换 | 列变换 | 矩阵性质 |
| --- | --- | --- | --- |
| 对换 | $r_i\leftrightarrow r_j$ | $c_i\leftrightarrow c_j$ | $P_{ij}^{-1}=P_{ij}$，$\lvert P_{ij}\rvert=-1$ |
| 数乘 | $kr_i$ | $kc_i$ | $D_i(k)^{-1}=D_i\!\left(\frac1k\right)$，$\lvert D_i(k)\rvert=k$ |
| 倍加 | $r_i+kr_j$ | $c_j+kc_i$ | $T_{ij}(k)^{-1}=T_{ij}(-k)$，$\lvert T_{ij}(k)\rvert=1$ |

其中对换与倍加要求 $i\ne j$，数乘要求 $k\ne0$；$P_{ij},D_i(k),T_{ij}(k)$ 分别是 $E$ 经相应初等变换所得的初等矩阵。

- **对换变换**：对调第 $i,j$ 两行（列），记作 $r_i\leftrightarrow r_j$（列变换记作 $c_i\leftrightarrow c_j$）；对应初等矩阵记作 $P_{ij}$，满足 $P_{ij}^{-1}=P_{ij}$，$|P_{ij}|=-1$。
- **数乘变换**：用非零常数 $k$ 乘第 $i$ 行（列），记作 $kr_i$（列变换记作 $kc_i$）；对应初等矩阵记作 $D_i(k)$，满足 $D_i(k)^{-1}=D_i\left(\frac1k\right)$，$|D_i(k)|=k$。
- **倍加变换**：将第 $j$ 行的 $k$ 倍加到第 $i$ 行（$i\ne j$），记作 $r_i+kr_j$；或将第 $i$ 列的 $k$ 倍加到第 $j$ 列（$i\ne j$），记作 $c_j+kc_i$；对应初等矩阵记作 $T_{ij}(k)$，满足 $T_{ij}(k)^{-1}=T_{ij}(-k)$，$|T_{ij}(k)|=1$。

**左行右列定理**：对矩阵 $A$ 施行一次初等行变换，等价于在 $A$ 左侧乘以对应的初等矩阵；施行一次初等列变换，等价于在 $A$ 右侧乘以对应的初等矩阵。
::: tip 记忆
“左行右列”：左乘初等矩阵是在做行变换，右乘初等矩阵是在做列变换；对换矩阵满足 $P_{ij}^2=E$。
:::
**题干** **2023–2024 A 卷 · 一（9）** 矩阵

$$
M=\begin{pmatrix}m_{11}&m_{12}&m_{13}\\m_{21}&m_{22}&m_{23}\\m_{31}&m_{32}&m_{33}\end{pmatrix},\qquad
N=\begin{pmatrix}m_{11}+m_{13}&m_{13}&m_{12}\\m_{21}+m_{23}&m_{23}&m_{22}\\m_{31}+m_{33}&m_{33}&m_{32}\end{pmatrix},
$$
$$
P_1=\begin{pmatrix}1&0&0\\0&0&1\\0&1&0\end{pmatrix},\qquad
P_2=\begin{pmatrix}1&0&0\\0&1&0\\1&0&1\end{pmatrix},
$$
则必有 ______。

- A. $MP_1P_2=N$
- B. $MP_2P_1=N$
- C. $P_1P_2M=N$
- D. $P_2P_1M=N$
<details>
<summary>查看解答</summary>

对比 $M$ 与 $N$，各元素仅在同一行内的不同列之间发生组合与换位，故为初等列变换，对应右乘初等矩阵。识别 $P_1,P_2$ 作为右乘因子的作用：右乘 $P_1$ 交换第 $2,3$ 列，右乘 $P_2$ 将第 $3$ 列加到第 $1$ 列。

从 $M$ 出发，先右乘 $P_2$ 将原第 $3$ 列加到第 $1$ 列，再右乘 $P_1$ 交换第 $2,3$ 列，结果恰为 $N$：

$$
MP_2P_1
=\begin{pmatrix} m_{11}+m_{13}&m_{12}&m_{13}\\ m_{21}+m_{23}&m_{22}&m_{23}\\ m_{31}+m_{33}&m_{32}&m_{33} \end{pmatrix}P_1
=\begin{pmatrix} m_{11}+m_{13}&m_{13}&m_{12}\\ m_{21}+m_{23}&m_{23}&m_{22}\\ m_{31}+m_{33}&m_{33}&m_{32} \end{pmatrix}=N.
$$
选 **B**。
</details>

**题干** **2019–2020 A 卷 · 一（4）** 已知 $A$ 为 $3$ 阶可逆矩阵，将 $A$ 的第 $3$ 列减去第 $2$ 列对应元素后得到矩阵 $B$，则 $B^{-1}A=$ ______。
<details>
<summary>查看解答</summary>

对 $A$ 作列变换 $c_3-c_2$，相当于右乘初等矩阵

$T_{23}(-1)=\begin{pmatrix}1&0&0\\0&1&-1\\0&0&1\end{pmatrix}$，
即 $B=AT_{23}(-1)$。两边取逆后再右乘 $A$：

$$
B^{-1}A=(AT_{23}(-1))^{-1}A=T_{23}(-1)^{-1}A^{-1}A=T_{23}(1)=\begin{pmatrix}1&0&0\\0&1&1\\0&0&1\end{pmatrix}.
$$
</details>

**题干** **2011–2012 A 卷 · 三（2）** （8 分）计算

$$
\begin{pmatrix}0&1&0\\1&0&0\\0&0&1\end{pmatrix}^{2011}
\begin{pmatrix}1&2&3\\4&5&6\\7&8&9\end{pmatrix}
\begin{pmatrix}0&0&1\\0&1&0\\1&0&0\end{pmatrix}^{2010}.
$$
<details>
<summary>查看解答</summary>

左侧矩阵为交换第 $1,2$ 行的初等矩阵 $P_{12}$，右侧矩阵为交换第 $1,3$ 列的初等矩阵 $P_{13}$。由对换初等矩阵满足 $P_{ij}^2=E$，得 $P_{12}^{2011}=P_{12}$、$P_{13}^{2010}=E$。再由左行右列定理，左乘 $P_{12}$ 即交换中间矩阵的第 $1,2$ 行：

$$
P_{12}^{2011}
\begin{pmatrix}1&2&3\\4&5&6\\7&8&9\end{pmatrix}
P_{13}^{2010}
=P_{12}\begin{pmatrix}1&2&3\\4&5&6\\7&8&9\end{pmatrix}
=\begin{pmatrix}4&5&6\\1&2&3\\7&8&9\end{pmatrix}.
$$
</details>

## 行阶梯形、最简形与等价标准形
### 行阶梯形矩阵
- **全零行居底**：若存在全零行（元素全为 $0$ 的行），则全零行均位于所有非零行的下方。
- **主元列号严格递增**：各非零行从左起第一个非零元素称为该行的**主元**，各行主元的列指标随行指标递增而严格增大（沿主元画出的阶梯线下方全为 $0$，且每个台阶仅占一行）。
- **存在性与非唯一性**：任一 $m\times n$ 矩阵经初等行变换均可化为行阶梯形矩阵；同一矩阵的行阶梯形不唯一，但其非零行数唯一确定。

### 行最简形矩阵
在行阶梯形矩阵基础上，进一步满足所有主元均为 $1$，且每个主元所在列的其余元素（包括主元上方）全为 $0$，称为**行最简形矩阵**。任一矩阵经初等行变换化得的行最简形矩阵**唯一**；化简时先自上而下消元化为行阶梯形，再将主元归一并自下而上消去各主元上方元素。

**题干** **2023–2024 A 卷 · 一（6）** 矩阵 $A=\begin{pmatrix}1&2&3&4\\2&3&4&5\\5&4&3&2\end{pmatrix}$ 的行最简形矩阵是 ______。
<details>
<summary>查看解答</summary>

对 $A$ 施以初等行变换化为行最简形：

$$
\begin{aligned}
\begin{pmatrix}1&2&3&4\\2&3&4&5\\5&4&3&2\end{pmatrix}
&\xrightarrow{r_2-2r_1,\ r_3-5r_1}
\begin{pmatrix}1&2&3&4\\0&-1&-2&-3\\0&-6&-12&-18\end{pmatrix}\\
&\xrightarrow{r_3-6r_2,\ -r_2}
\begin{pmatrix}1&2&3&4\\0&1&2&3\\0&0&0&0\end{pmatrix}
\xrightarrow{r_1-2r_2}
\begin{pmatrix}1&0&-1&-2\\0&1&2&3\\0&0&0&0\end{pmatrix}.
\end{aligned}
$$
</details>

### 等价标准形
对行最简形矩阵继续施以初等列变换，可化为唯一的等价标准形 $F=\begin{pmatrix}E_r&O\\O&O\end{pmatrix}_{m\times n}$，其中 $r$ 为非零行数。

## 初等行变换求逆与矩阵等价
### 初等行变换求逆
对可逆方阵 $A$，存在初等矩阵乘积 $P=A^{-1}$ 使 $PA=E$，故对拼接矩阵 $(A\mid E)$ 同步作初等行变换化为 $(E\mid P)$，右侧即为 $A^{-1}$：$(A\mid E)\xrightarrow{\text{初等行变换}}(E\mid A^{-1})$。

**题干** **2025–2026 A 卷 · 第三题（2）** （7 分）已知 $A,B$ 为三阶方阵，且满足 $2A^{-1}B=B-4E$，其中 $E$ 是三阶单位矩阵。若

$$
B=\begin{pmatrix}1&-2&0\\1&2&0\\0&0&2\end{pmatrix},
$$
求矩阵 $A$。
<details>
<summary>查看解答</summary>

由第（1）问已有 $(A-2E)^{-1}=\frac18(B-4E)$，两边取逆得 $A=2E+8(B-4E)^{-1}$。
记 $M=B-4E=\begin{pmatrix}-3&-2&0\\1&-2&0\\0&0&-2\end{pmatrix}$，对拼接矩阵 $(M\mid E)$ 作初等行变换求 $M^{-1}$：

$$
\begin{aligned}
\left(\begin{array}{ccc|ccc}-3&-2&0&1&0&0\\1&-2&0&0&1&0\\0&0&-2&0&0&1\end{array}\right)
&\xrightarrow{r_1\leftrightarrow r_2}
\left(\begin{array}{ccc|ccc}1&-2&0&0&1&0\\-3&-2&0&1&0&0\\0&0&-2&0&0&1\end{array}\right)\\
&\xrightarrow{r_2+3r_1}
\left(\begin{array}{ccc|ccc}1&-2&0&0&1&0\\0&-8&0&1&3&0\\0&0&-2&0&0&1\end{array}\right)
\xrightarrow{-\frac18r_2,\ -\frac12r_3}
\left(\begin{array}{ccc|ccc}1&-2&0&0&1&0\\0&1&0&-\frac18&-\frac38&0\\0&0&1&0&0&-\frac12\end{array}\right)\\
&\xrightarrow{r_1+2r_2}
\left(\begin{array}{ccc|ccc}1&0&0&-\frac14&\frac14&0\\0&1&0&-\frac18&-\frac38&0\\0&0&1&0&0&-\frac12\end{array}\right).
\end{aligned}
$$
由此得 $8M^{-1}=\begin{pmatrix}-2&2&0\\-1&-3&0\\0&0&-4\end{pmatrix}$，代回得

$$
A=2E+8M^{-1}
=\begin{pmatrix}2&0&0\\0&2&0\\0&0&2\end{pmatrix}
+\begin{pmatrix}-2&2&0\\-1&-3&0\\0&0&-4\end{pmatrix}
=\begin{pmatrix}0&2&0\\-1&-1&0\\0&0&-2\end{pmatrix}.
$$
</details>

::: warning 易错
把 $(A\mid E)$ 化为 $(E\mid A^{-1})$ 的全程只能使用初等**行**变换，不能混入列变换，也不能对左右两半作不同操作；若左半部分无法化为 $E$，则 $A$ 不可逆。
:::
### 矩阵等价
设 $A,B$ 为 $m\times n$ 矩阵，若 $A$ 经有限次初等变换可变为 $B$（等价于存在 $m$ 阶可逆矩阵 $P$ 与 $n$ 阶可逆矩阵 $Q$ 使 $PAQ=B$），则称 $A$ 与 $B$ 等价，记作 $A\cong B$。特别地，方阵 $A$ 可逆当且仅当 $A$ 可表示为有限个初等矩阵的乘积。

## 矩阵的秩
### 定义与基本性质
矩阵 $A$ 中非零子式的最高阶数称为 $A$ 的**秩**，记作 $r(A)$（零矩阵的秩定义为 $0$）。初等变换不改变矩阵的秩，因此 $r(A)$ 等于其行阶梯形的非零行数；而同型矩阵 $A$ 与 $B$ 等价的充要条件正是 $r(A)=r(B)$。

设 $A$ 为 $m\times n$ 矩阵，基本性质如下：

- $0\le r(A)\le\min(m,n)$；
- $r(A)=0\iff A=O$；
- 对 $k\ne0$，有 $r(kA)=r(A)$；
- $r(A)=r(A^{\mathrm T})$；对实矩阵 $A$，进一步有 $r(A)=r(A^{\mathrm T}A)=r(AA^{\mathrm T})$；
- 左乘或右乘可逆矩阵不改变矩阵的秩。

**题干** **2020–2021 A 卷 · 一（10）** 矩阵

$$
A=\begin{pmatrix}1&-1&2&5\\3&4&-3&-2\\4&3&-1&3\end{pmatrix}
$$
的等价标准形是 ______。
<details>
<summary>查看解答</summary>

矩阵的等价标准形完全由其尺寸与秩决定。对 $A$ 作初等行变换化为行阶梯形：

$$
\begin{pmatrix}1&-1&2&5\\3&4&-3&-2\\4&3&-1&3\end{pmatrix}
\xrightarrow{r_3-r_1-r_2,\ r_2-3r_1}
\begin{pmatrix}1&-1&2&5\\0&7&-9&-17\\0&0&0&0\end{pmatrix}.
$$
行阶梯形恰有 $2$ 个非零行，故 $r(A)=2$，其 $3\times4$ 等价标准形为

$$
\begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&0&0\end{pmatrix}.
$$
</details>

**题干** **2023–2024 B 卷 · 一（4）** $A=\begin{pmatrix}2&3&4\\6&t&2\\4&6&3\end{pmatrix}$，$B=\begin{pmatrix}1&2&0\\0&1&0\\0&0&0\end{pmatrix}$，$r(A+AB)=2$，则 $t=$ ______。
<details>
<summary>查看解答</summary>

先将矩阵和提取左公因子：$A+AB=A(E+B)$。这里 $E+B=\begin{pmatrix}2&2&0\\0&2&0\\0&0&1\end{pmatrix}$ 是上三角矩阵，其行列式为 $4\ne0$，故 $E+B$ 可逆。由右乘可逆矩阵不改变秩，得 $r(A)=r(A(E+B))=2$。

三阶方阵 $A$ 秩为 $2$，必有 $|A|=0$，则有

$$
|A|=\begin{vmatrix}2&3&4\\6&t&2\\4&6&3\end{vmatrix}=-5(2t-18)=0
\quad\Rightarrow\quad t=9.
$$
检验 $t=9$ 时，子式 $\begin{vmatrix}3&4\\9&2\end{vmatrix}=-30\ne0$，确有 $r(A)=2$，故 $t=9$。
</details>

### 秩的不等式
设 $A$ 为 $m\times n$ 矩阵，运算尺寸相容：

- **乘积**：$r(A)+r(B)-n\le r(AB)\le\min(r(A),r(B))$；特别地，若 $AB=O$，则 $r(A)+r(B)\le n$。
- **加减**：$|r(A)-r(B)|\le r(A\pm B)\le r(A)+r(B)$。
- **拼接**：$\max(r(A),r(B))\le r(A,B)\le r(A)+r(B)$。

### 满秩消去律
设运算尺寸相容：

- 若 $A_{m\times n}$ 列满秩（$r(A)=n$），则 $r(AB)=r(B)$，且 $AB=AC\Rightarrow B=C$；
- 若 $A_{m\times n}$ 行满秩（$r(A)=m$），则 $r(BA)=r(B)$，且 $BA=CA\Rightarrow B=C$。

**题干** **2025–2026 A 卷 · 一（3）** 设 $A$ 是 $m\times n$ 矩阵，$B$ 是 $n\times m$ 矩阵，那么（　）。

- A. 当 $m>n$ 时，必有 $|AB|\ne0$
- B. 当 $m>n$ 时，必有 $|AB|=0$
- C. 当 $n>m$ 时，必有 $|AB|\ne0$
- D. 当 $n>m$ 时，必有 $|AB|=0$
<details>
<summary>查看解答</summary>

乘积 $AB$ 是 $m$ 阶方阵，由乘积秩不等式得

$$
r(AB)\le\min(r(A),r(B))\le\min(m,n).
$$
当 $m>n$ 时，必有 $r(AB)\le n<m$，即 $m$ 阶方阵 $AB$ 不满秩，故必有 $|AB|=0$；

当 $n>m$ 时，$r(AB)$ 至多为 $m$，是否满秩取决于具体矩阵。例如取 $A=\begin{pmatrix}E_m&O\end{pmatrix}$、$B=\begin{pmatrix}E_m\\O\end{pmatrix}$，则 $AB=E_m$，$|AB|=1\ne0$；而取零矩阵时行列式为 $0$。因此选 **B**。
</details>

### 伴随矩阵的秩
对 $n$ 阶方阵 $A$（$n\ge2$），有

$$
r(A^*)=
\begin{cases} n, & r(A)=n,\\ 1, & r(A)=n-1,\\ 0, & r(A)<n-1. \end{cases}
$$

- 当 $r(A)=n$ 时，$|A|\ne0$，由 $AA^*=|A|E$ 知 $A^*$ 可逆，故 $r(A^*)=n$；
- 当 $r(A)=n-1$ 时，$A$ 至少有一个非零的 $(n-1)$ 阶子式，故 $A^*\ne O$（$r(A^*)\ge1$）；又 $|A|=0$ 使 $AA^*=O$，在乘积秩不等式“$AB=O\Rightarrow r(A)+r(B)\le n$”中取 $B=A^*$ 得 $r(A)+r(A^*)\le n$，从而 $r(A^*)\le1$，故 $r(A^*)=1$；
- 当 $r(A)<n-1$ 时，$A$ 的所有 $(n-1)$ 阶子式全为 $0$，从而全部代数余子式 $A_{ij}=0$，故 $A^*=O$，即 $r(A^*)=0$。

**题干** **2023–2024 A 卷 · 一（8）** （3 分）已知矩阵 $A=\begin{pmatrix}1&2&3\\4&5&6\\7&8&9\end{pmatrix}$，则 $A$ 的伴随矩阵 $A^*$ 的秩 $r(A^*)=$ ______。
<details>
<summary>查看解答</summary>

先确定 $A$ 的秩。第一行与第三行之和等于第二行的两倍，故 $|A|=0$，即 $r(A)\le2$。又左上角的二阶子式 $\begin{vmatrix}1&2\\4&5\end{vmatrix}=-3\ne0$，故 $r(A)\ge2$。由此得 $r(A)=2=3-1$，所以 $r(A^*)=1$。
</details>

## 分块矩阵与解矩阵方程
### 分块矩阵的运算与转置
- 分块加减与乘法按子块视作普通矩阵执行，前提是对应子块的尺寸相容。
- 分块矩阵转置时，既要交换子块的行列位置，又要对每个子块自身取转置：

$$
\begin{pmatrix}A&B\\C&D\end{pmatrix}^{\mathrm T}
=\begin{pmatrix}A^{\mathrm T}&C^{\mathrm T}\\B^{\mathrm T}&D^{\mathrm T}\end{pmatrix}.
$$
### 分块对角、副对角与三角矩阵的逆
设 $A,B$ 分别为 $m$ 阶与 $n$ 阶可逆矩阵，$C$ 为相应尺寸的任意实子块。

- **分块对角矩阵**：

$$
\mathrm{diag}(A_1,\dots,A_k)^m=\mathrm{diag}(A_1^m,\dots,A_k^m),
\qquad
\mathrm{diag}(A_1,\dots,A_k)^{-1}=\mathrm{diag}(A_1^{-1},\dots,A_k^{-1}).
$$

- **分块副对角矩阵**：子块各自求逆并互换位置，即

$$
\begin{pmatrix}O&A\\B&O\end{pmatrix}^{-1}
=\begin{pmatrix}O&B^{-1}\\A^{-1}&O\end{pmatrix}.
$$

- **分块三角矩阵**（可由待定分块矩阵乘积等于 $E$ 直接解出）：

$$
\begin{pmatrix}A&C\\O&B\end{pmatrix}^{-1}=\begin{pmatrix}A^{-1}&-A^{-1}CB^{-1}\\O&B^{-1}\end{pmatrix},
\qquad
\begin{pmatrix}A&O\\C&B\end{pmatrix}^{-1}=\begin{pmatrix}A^{-1}&O\\-B^{-1}CA^{-1}&B^{-1}\end{pmatrix}.
$$
::: warning 易错
对一般分块方阵 $G=\begin{pmatrix}A&B\\C&D\end{pmatrix}$，子块乘法一般不满足交换律，故 $|G|$ 通常不等于 $|AD-BC|$，也不能照搬二阶伴随矩阵公式求 $G^{-1}$。
:::

### 分块矩阵的初等变换与 Schur 补（补充）

一般分块矩阵不能把子块当普通数硬套公式，但当某个对角块可逆时，可以用**分块消元**把它化成块三角矩阵。设 $A$ 是 $m$ 阶可逆块，$D$ 是 $n$ 阶块，$B,C$ 尺寸相容。用左下角的分块行变换矩阵

$$
\begin{pmatrix}E_m&O\\-CA^{-1}&E_n\end{pmatrix}
\begin{pmatrix}A&B\\C&D\end{pmatrix}
=\begin{pmatrix}A&B\\O&D-CA^{-1}B\end{pmatrix}.
$$

左边第一个矩阵是主对角块为 $E_m,E_n$ 的下三角分块矩阵，其行列式为 $1$，所以

$$
\det\begin{pmatrix}A&B\\C&D\end{pmatrix}
=\det A\cdot\det\!\left(D-CA^{-1}B\right).
$$

这里 $S=D-CA^{-1}B$ 称为 $A$ 在这块分块矩阵中的 **Schur 补**。若 $D$ 可逆，同理（或把分块行上下交换，注意交换符号 $(-1)^{mn}$）可得另一个对称版本

$$
\det\begin{pmatrix}A&B\\C&D\end{pmatrix}
=\det D\cdot\det\!\left(A-BD^{-1}C\right).
$$

**例：** 设

$$
M=\begin{pmatrix}1&1&1&0\\0&1&0&1\\1&0&2&1\\0&1&1&1\end{pmatrix}
=\begin{pmatrix}A&B\\C&D\end{pmatrix},
$$

其中 $A=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ 可逆，$A^{-1}=\begin{pmatrix}1&-1\\0&1\end{pmatrix}$。又 $B=C=E_2$，$D=\begin{pmatrix}2&1\\1&1\end{pmatrix}$，故

$$
S=D-CA^{-1}B=
\begin{pmatrix}2&1\\1&1\end{pmatrix}
-\begin{pmatrix}1&-1\\0&1\end{pmatrix}
=\begin{pmatrix}1&2\\1&0\end{pmatrix},
$$

所以 $\det M=\det A\cdot\det S=1\cdot(1\cdot0-2\cdot1)=-2$。

**这种分块矩阵的逆也由 Schur 补给出。** 在 $\det A\neq0$ 且 $S=D-CA^{-1}B$ 可逆时，

$$
\begin{pmatrix}A&B\\C&D\end{pmatrix}^{-1}
=\begin{pmatrix}
A^{-1}+A^{-1}BS^{-1}CA^{-1} & -A^{-1}BS^{-1}\\
-S^{-1}CA^{-1} & S^{-1}
\end{pmatrix}.
$$

把它直接右乘原分块矩阵，上下各块分别化为 $E_m,O,O,E_n$ 即可验证。这个公式只在 $A$ 和 $S$ 都可逆时使用；交换 $A,D$ 的角色可得到用 $D$ 和另一个 Schur 补表达的形式。

::: warning 分块消元的边界
1. 分块行变换的乘数要乘在块的左侧，且保持乘法顺序：消去 $C$ 用的是 $-CA^{-1}$，不是 $-A^{-1}C$（除非它们恰好相等）。
2. 对角块 $A$（或 $D$）必须先确认可逆才能写 $A^{-1}$；都不可逆时不能直接套 Schur 补，要先用行列互换或分块初等变换制造可逆主元，或改用定义/按行展开。
3. 分块初等变换中，交换两个块行（列）产生的符号是 $(-1)^{mn}$；把某块行左乘可逆矩阵 $P$ 会使行列式乘上 $\det P$，不只是“变号或不改变”，不能与普通初等行变换混淆。
4. 普通的分块三角求逆公式、分块对角行列式和上面的 Schur 补适用于任意方阵块；Schur 补的结论不需要对称或正定。正定矩阵的 Schur 补保持正定这一附加性质将在二次型章节使用。
:::

**题干** **2025–2026 A 卷 · 一（4）** 设 $A,B$ 为 $n$ 阶矩阵，$A^*,B^*$ 分别为 $A,B$ 对应的伴随矩阵，分块矩阵 $C=\begin{pmatrix}A&O\\O&B\end{pmatrix}$，那么 $C$ 的伴随矩阵 $C^*=$（　）。

- A. $\begin{pmatrix}\lvert A\rvert A^*&O\\O&\lvert B\rvert B^*\end{pmatrix}$
- B. $\begin{pmatrix}\lvert B\rvert B^*&O\\O&\lvert A\rvert A^*\end{pmatrix}$
- C. $\begin{pmatrix}\lvert A\rvert B^*&O\\O&\lvert B\rvert A^*\end{pmatrix}$
- D. $\begin{pmatrix}\lvert B\rvert A^*&O\\O&\lvert A\rvert B^*\end{pmatrix}$
<details>
<summary>查看解答</summary>

先按 $A,B$ 均可逆的情形推导。由分块对角阵逐块求逆得 $C^{-1}=\mathrm{diag}(A^{-1},B^{-1})$。代入 $C^*=|C|C^{-1}$，得

$$
C^*=|A||B|\begin{pmatrix}A^{-1}&O\\O&B^{-1}\end{pmatrix}
=\begin{pmatrix}\lvert B\rvert(\lvert A\rvert A^{-1})&O\\O&\lvert A\rvert(\lvert B\rvert B^{-1})\end{pmatrix}
=\begin{pmatrix}\lvert B\rvert A^*&O\\O&\lvert A\rvert B^*\end{pmatrix}.
$$
选 **D**。
</details>

::: info 延伸
原解只按 $A,B$ 可逆的情形计算，并提示不可逆情形可自行推导。事实上，当 $A$ 或 $B$ 不可逆时结论仍成立：$C^*$ 的元素与 $\lvert B\rvert A^*$、$\lvert A\rvert B^*$ 的元素都是 $A,B$ 诸元素的多项式，而该矩阵等式在 $A,B$ 均可逆的稠密情形已成立，由多项式恒等（或连续性）即可推广到所有同阶方阵 $A,B$。
:::
**题干** **2012–2013 A 卷 · 一（2）** 设 $A,C$ 为 $n$ 阶可逆矩阵，$O$ 为 $n$ 阶零矩阵，则

$$
\begin{pmatrix}A&O\\B&C\end{pmatrix}^{-1}=
$$
______。
<details>
<summary>查看解答</summary>

设待求逆矩阵分块为 $\begin{pmatrix}X&Y\\Z&W\end{pmatrix}$，由乘积等于单位分块矩阵展开各子块方程：

$$
\begin{pmatrix}A&O\\B&C\end{pmatrix}
\begin{pmatrix}X&Y\\Z&W\end{pmatrix}
=\begin{pmatrix}AX&AY\\BX+CZ&BY+CW\end{pmatrix}
=\begin{pmatrix}E&O\\O&E\end{pmatrix}.
$$
由 $A,C$ 可逆依次解出 $X=A^{-1}$、$Y=O$、$W=C^{-1}$，再代入 $BX+CZ=O$ 得 $Z=-C^{-1}BA^{-1}$。故

$$
\begin{pmatrix}A&O\\B&C\end{pmatrix}^{-1}
=\begin{pmatrix}A^{-1}&O\\-C^{-1}BA^{-1}&C^{-1}\end{pmatrix}.
$$
</details>

### 解矩阵方程
先合并同类项化为标准形 $MX=N$ 或 $XM=N$（若方程含伴随矩阵 $A^*$ 且 $A$ 可逆，先用 $A^*=|A|A^{-1}$ 消去 $A^*$）。当 $M$ 可逆时：

- 若 $M$ 为分块对角或二阶简单方阵，直接求 $M^{-1}$ 后计算 $X=M^{-1}N$（或 $X=NM^{-1}$）；
- 对一般数值方阵，构造拼接矩阵 $(M\mid N)$ 作初等行变换化为 $(E\mid X)$，可同时完成求逆与乘法，减少算术量；求解 $XM=N$ 时可两边转置化为 $M^{\mathrm T}X^{\mathrm T}=N^{\mathrm T}$，或对上下拼接矩阵作初等列变换。
::: warning 易错
矩阵方程不能把未知矩阵当普通数移项约分：$MX=N$ 要在左边乘 $M^{-1}$，$XM=N$ 要在右边乘 $M^{-1}$，并且必须先确认 $M$ 可逆。含有 $A^*$ 时，还要先确认 $|A|\ne0$ 才能使用 $A^*=|A|A^{-1}$。
:::

### 因式分解法（补充）：先凑出互逆因式

方程中同时出现 $A,B,AB$ 时，移项后往往要“补一个 $E$”才能分解。例如

$$
A+B=AB
\iff AB-A-B+E=E
\iff (A-E)(B-E)=E.
$$

对同阶方阵，$XY=E$ 已经足以推出 $X,Y$ 都可逆且互为逆矩阵。因此上式直接说明 $A-E$ 与 $B-E$ 互为逆矩阵，无须先证明 $A-E$ 可逆。求 $A$ 时，由 $(A-E)(B-E)=E$ 得

$$
A-E=(B-E)^{-1},\qquad A=E+(B-E)^{-1}.
$$

也可从 $AB-A=B$ 得 $A(B-E)=B$，从而 $A=B(B-E)^{-1}$；两种写法结果一致。关键动作是“移项后补单位矩阵凑因式”，不要硬记本题，也不要把矩阵当成数直接约分。

### 2025–2026 B 卷 · 第二题

**题干：** 设 $n$ 阶矩阵 $A,B$ 满足 $A+B=AB$。

（1）证明：$A-E$ 可逆；

（2）若

$$
B=\begin{pmatrix}1&-3&0\\2&1&0\\0&0&2\end{pmatrix},
$$

求矩阵 $A$。

**年份卷别标签：** 2025–2026 B 卷 · 第二题（8 分）

<details>
<summary>查看解答</summary>

**（1）证明 $A-E$ 可逆。**

由 $A+B=AB$，移项并补上单位矩阵：

$$
(A-E)(B-E)=AB-A-B+E=E.
$$

同阶方阵之积等于单位矩阵时，两个因子均可逆且互为逆矩阵。因此 $A-E$ 可逆，且 $(A-E)^{-1}=B-E$。

**（2）求 $A$。**

先求 $B-E$：

$$
B-E=\begin{pmatrix}0&-3&0\\2&0&0\\0&0&1\end{pmatrix}.
$$

其左上角二阶块的逆为

$$
\begin{pmatrix}0&-3\\2&0\end{pmatrix}^{-1}
=\begin{pmatrix}0&\frac12\\-\frac13&0\end{pmatrix},
$$

故

$$
(B-E)^{-1}=\begin{pmatrix}0&\frac12&0\\-\frac13&0&0\\0&0&1\end{pmatrix}.
$$

由（1）知 $A-E=(B-E)^{-1}$，所以

$$
A=E+(B-E)^{-1}
=\begin{pmatrix}1&0&0\\0&1&0\\0&0&1\end{pmatrix}
+\begin{pmatrix}0&\frac12&0\\-\frac13&0&0\\0&0&1\end{pmatrix}
=\begin{pmatrix}1&\frac12&0\\-\frac13&1&0\\0&0&2\end{pmatrix}.
$$

代回可得 $A+B=AB$，符合题意。

</details>

**题干** **2019–2020 A 卷 · 第二题** （10 分）设 $\alpha_1=(2,2,-1)^{\mathrm T}$，$\alpha_2=(-1,-2,1)^{\mathrm T}$，$\alpha_3=(-1,-1,1)^{\mathrm T}$，若矩阵 $A$ 满足 $A\alpha_1=\alpha_2$，$A\alpha_2=\alpha_3$，$A\alpha_3=\alpha_1$，求 $A$。
<details>
<summary>查看解答</summary>

将三个列向量等式合并为矩阵方程 $AC=D$，其中

$$
C=(\alpha_1,\alpha_2,\alpha_3)=\begin{pmatrix}2&-1&-1\\2&-2&-1\\-1&1&1\end{pmatrix},
\qquad
D=(\alpha_2,\alpha_3,\alpha_1)=\begin{pmatrix}-1&-1&2\\-2&-1&2\\1&1&-1\end{pmatrix}.
$$
先对 $(C\mid E)$ 作初等行变换求 $C^{-1}$（过程中顺带检验 $C$ 可逆）：

$$
\begin{aligned}
\left(\begin{array}{ccc|ccc}2&-1&-1&1&0&0\\2&-2&-1&0&1&0\\-1&1&1&0&0&1\end{array}\right)
&\xrightarrow{r_1\leftrightarrow r_3,\ -r_1}
\left(\begin{array}{ccc|ccc}1&-1&-1&0&0&-1\\2&-2&-1&0&1&0\\2&-1&-1&1&0&0\end{array}\right)\\
&\xrightarrow{r_2-2r_1,\ r_3-2r_1,\ r_2\leftrightarrow r_3}
\left(\begin{array}{ccc|ccc}1&-1&-1&0&0&-1\\0&1&1&1&0&2\\0&0&1&0&1&2\end{array}\right)\\
&\xrightarrow{r_2-r_3}
\left(\begin{array}{ccc|ccc}1&-1&-1&0&0&-1\\0&1&0&1&-1&0\\0&0&1&0&1&2\end{array}\right)
\xrightarrow{r_1+r_2+r_3}
\left(\begin{array}{ccc|ccc}1&0&0&1&0&1\\0&1&0&1&-1&0\\0&0&1&0&1&2\end{array}\right).
\end{aligned}
$$
由此得 $C^{-1}=\begin{pmatrix}1&0&1\\1&-1&0\\0&1&2\end{pmatrix}$，右乘得

$$
A=DC^{-1}
=\begin{pmatrix}-1&-1&2\\-2&-1&2\\1&1&-1\end{pmatrix}
\begin{pmatrix}1&0&1\\1&-1&0\\0&1&2\end{pmatrix}
=\begin{pmatrix}-2&3&3\\-3&3&2\\2&-2&-1\end{pmatrix}.
$$
</details>

**题干** **2012–2013 A 卷 · 第二题** （8 分）已知 $A=\begin{pmatrix}1&1&-1\\-1&1&1\\1&-1&1\end{pmatrix}$，若 $ABA^*=8BA^{-1}+12E$，求 $B$。（$A^*,E$ 分别表示 $A$ 的伴随矩阵与单位矩阵）
<details>
<summary>查看解答</summary>

方程含 $A^*$ 与 $A^{-1}$，先求 $|A|$ 以消去 $A^*$。用第一行消去第 $2,3$ 行得 $|A|=\begin{vmatrix}1&1&-1\\0&2&0\\0&-2&2\end{vmatrix}=4\ne0$，故 $A^*=4A^{-1}$。代入原式并在右侧同乘 $A$ 整理：

$$
4ABA^{-1}=8BA^{-1}+12E
\quad\Rightarrow\quad
4AB=8B+12A
\quad\Rightarrow\quad
(A-2E)B=3A.
$$
对拼接矩阵 $(A-2E\mid 3A)$ 作初等行变换化为 $(E\mid B)$：

$$
\begin{aligned}
\left(\begin{array}{ccc|ccc}-1&1&-1&3&3&-3\\-1&-1&1&-3&3&3\\1&-1&-1&3&-3&3\end{array}\right)
&\xrightarrow{r_2-r_1,\ r_3+r_1}
\left(\begin{array}{ccc|ccc}-1&1&-1&3&3&-3\\0&-2&2&-6&0&6\\0&0&-2&6&0&0\end{array}\right)\\
&\xrightarrow{-r_1,\ -\frac12r_2,\ -\frac12r_3}
\left(\begin{array}{ccc|ccc}1&-1&1&-3&-3&3\\0&1&-1&3&0&-3\\0&0&1&-3&0&0\end{array}\right)\\
&\xrightarrow{r_2+r_3}
\left(\begin{array}{ccc|ccc}1&-1&1&-3&-3&3\\0&1&0&0&0&-3\\0&0&1&-3&0&0\end{array}\right)
\xrightarrow{r_1+r_2-r_3}
\left(\begin{array}{ccc|ccc}1&0&0&0&-3&0\\0&1&0&0&0&-3\\0&0&1&-3&0&0\end{array}\right).
\end{aligned}
$$
由此得 $B=\begin{pmatrix}0&-3&0\\0&0&-3\\-3&0&0\end{pmatrix}$。

</details>

## 易错与检查
1. **乘法顺序与消去**：$AB\ne BA$ 是常态；$AB=O$ 不能推出 $A=O$ 或 $B=O$，$AB=AC$ 也不能随意消去 $A$。只有 $A$ 列满秩（或相应地方程可推出消去条件）时，才可消去左因子；行满秩时才可消去右因子。
2. **幂与多项式**：秩一外积 $A=\alpha\beta^{\mathrm T}$ 的幂先算标量 $\beta^{\mathrm T}\alpha$；$(E+N)^n$ 用二项式定理前要确认 $N$ 的各次幂可合并，$N^2=O$ 时只剩前两项。幂零性与交换性缺一不可。
3. **逆矩阵与伴随矩阵**：$A$ 可逆 $\iff |A|\ne0$，且 $AA^*=A^*A=|A|E$、$A^*=|A|A^{-1}$。$A,B$ 可逆不保证 $A+B$ 可逆；即使可逆，$(A+B)^{-1}$ 一般也不等于 $A^{-1}+B^{-1}$。
4. **初等变换与最简形**：左乘做行变换，右乘做列变换；$(A\mid E)\to(E\mid A^{-1})$ 全程只能用初等行变换。行阶梯形不唯一，行最简形唯一；求行最简形时主元要化为 $1$，并把主元所在列的其余元素（包括上方）全部消为 $0$。
5. **秩与伴随的秩**：$r(AB)\le\min(r(A),r(B))$，$AB=O\Rightarrow r(A)+r(B)\le n$；对实矩阵还有 $r(A)=r(A^{\mathrm T}A)$。$n\ge2$ 时 $r(A^*)$ 只可能是 $n,1,0$，分别对应 $r(A)=n,n-1,<n-1$。
6. **分块矩阵与矩阵方程**：分块副对角矩阵求逆要“子块各自求逆并互换位置”，分块三角矩阵求逆要注意乘法顺序；一般分块方阵不能套用 $|AD-BC|$。解 $MX=N$ 时左乘 $M^{-1}$，解 $XM=N$ 时右乘 $M^{-1}$，含 $A^*$ 的方程先化为 $|A|A^{-1}$ 并检查 $|A|\ne0$。
7. **凑因式不要漏补单位矩阵**：见到 $A+B=AB$ 可写成 $(A-E)(B-E)=E$，由此直接得到 $A-E$ 与 $B-E$ 互逆；不要错误分解为 $(A-E)(B-E)=AB-A-B$ 或把 $A+B=AB$ 当成普通数约分。
8. **分块消元用 Schur 补**：$\begin{pmatrix}A&B\\C&D\end{pmatrix}$ 在 $A$ 可逆时消成 $\begin{pmatrix}A&B\\O&D-CA^{-1}B\end{pmatrix}$，故行列式为 $\det A\det(D-CA^{-1}B)$；在 $D$ 可逆时为 $\det D\det(A-BD^{-1}C)$。两种公式不可随意混用；块乘顺序、可逆前提以及分块换行换列的 $(-1)^{mn}$ 符号都要检查。

在 AI 项目中，神经网络的一层线性变换通常写成 $Y=XW+b$，反向传播和注意力计算会反复使用矩阵乘法的顺序、转置与求逆规则；本章的运算律、秩与可逆性判断是读懂这些公式的基本功。

[线性代数总览](../index.md)
