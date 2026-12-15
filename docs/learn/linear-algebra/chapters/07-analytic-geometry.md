---
title: "07 空间解析几何"
description: "系统梳理空间向量的数量积与向量积、模与方向余弦、平面与直线方程、线面位置关系与夹角、距离以及空间曲线和立体在坐标面的投影，并逐题解析第 59–62 页历年真题。"
type: note
domain: learn
tags: [线性代数, 空间解析几何, 数量积, 平面方程, 空间投影]
created: 2026-12-15
updated: 2026-12-15
---

# 07 空间解析几何

本专题对应《线性代数考点汇总》第 59–62 页：依次整理空间向量的数量积与向量积、平面与直线的方程、位置关系与夹角、距离，以及空间曲线和立体在坐标面上的投影。每个考点后紧跟对应真题，共 6 题；先独立作答，再展开折叠解答。原稿只列出数量积与向量积，未单列混合积；模与方向余弦以“补充”标出，便于独立复习。

## 一、空间向量的数量积与向量积

### 1. 数量积（点积）

设三维向量 $\vec a=(a_1,a_2,a_3)$，$\vec b=(b_1,b_2,b_3)$，夹角 $\theta=\angle(\vec a,\vec b)\in[0,\pi]$。

计算公式：

$$
\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3=\lVert\vec a\rVert\,\lVert\vec b\rVert\cos\theta.
$$

垂直判别：$\vec a\perp\vec b\iff\vec a\cdot\vec b=0$。由此还可反求夹角：$\cos\theta=\frac{\vec a\cdot\vec b}{\lVert\vec a\rVert\,\lVert\vec b\rVert}$。

### 2. 模与方向余弦（补充）

对非零向量 $\vec a=(a_1,a_2,a_3)$，其模与同向单位向量为

$$
\lVert\vec a\rVert=\sqrt{a_1^2+a_2^2+a_3^2},\qquad
\vec e_a=\frac{\vec a}{\lVert\vec a\rVert}=\left(\frac{a_1}{\lVert\vec a\rVert},\frac{a_2}{\lVert\vec a\rVert},\frac{a_3}{\lVert\vec a\rVert}\right).
$$

设 $\alpha,\beta,\gamma$ 分别为 $\vec a$ 与 $x,y,z$ 轴正向的夹角，则方向余弦为

$$
\cos\alpha=\frac{a_1}{\lVert\vec a\rVert},\qquad
\cos\beta=\frac{a_2}{\lVert\vec a\rVert},\qquad
\cos\gamma=\frac{a_3}{\lVert\vec a\rVert},
$$

且 $\cos^2\alpha+\cos^2\beta+\cos^2\gamma=1$。

也就是说，方向余弦正是单位向量 $\vec e_a$ 的三个坐标。

### 3. 向量积（叉积）

$$
\vec a\times\vec b=
\begin{vmatrix}
\vec i&\vec j&\vec k\\
a_1&a_2&a_3\\
b_1&b_2&b_3
\end{vmatrix}.
$$

- **模长与几何意义：** $\lVert\vec a\times\vec b\rVert=\lVert\vec a\rVert\,\lVert\vec b\rVert\sin\theta$，等于以 $\vec a,\vec b$ 为邻边的平行四边形的面积；
- **共线判别：** $\vec a\parallel\vec b\iff\vec a\times\vec b=\vec0$；
- **三角形面积：** 三角形 $ABC$ 的面积为

$$
S_{\triangle ABC}=\frac12\left\lVert\overrightarrow{AB}\times\overrightarrow{AC}\right\rVert.
$$

由模长公式，三角形的高可借助叉积求出：以 $AB$ 为底，则 $S=\frac12\lVert\overrightarrow{AB}\rVert\,h$，所以 $h=\lVert\overrightarrow{AB}\times\overrightarrow{AC}\rVert/\lVert\overrightarrow{AB}\rVert$。

::: tip 记忆
点积结果是数量，叉积结果是向量。叉积的模等于平行四边形面积，三角形面积取其一半；点积为零判垂直，叉积为零判共线。叉积行列式按第一行展开，注意 $\vec j$ 分量前的负号。
:::

### 真题 1｜用向量积求三角形的高

**题干：** 已知三角形 $ABC$ 的顶点为 $A(1,-1,2)$，$B(2,1,4)$，$C(0,1,3)$，则三角形 $ABC$ 的边 $AB$ 上的高 $h=$ ______．

**年份卷别标签：** 2013–2014 卷 · 一（5）

<details>
<summary>查看解答</summary>

**解答：** 由顶点坐标得 $\overrightarrow{AB}=(1,2,2)$，$\overrightarrow{AC}=(-1,2,1)$。

计算叉积及其模长：

$$
\overrightarrow{AB}\times\overrightarrow{AC}
=\begin{vmatrix}\vec i&\vec j&\vec k\\1&2&2\\-1&2&1\end{vmatrix}
=(-2,-3,4),
$$

于是 $\left\lVert\overrightarrow{AB}\times\overrightarrow{AC}\right\rVert=\sqrt{4+9+16}=\sqrt{29}$，$\lVert\overrightarrow{AB}\rVert=\sqrt{1+4+4}=3$。

故边 $AB$ 上的高为

$$
h=\frac{\left\lVert\overrightarrow{AB}\times\overrightarrow{AC}\right\rVert}{\lVert\overrightarrow{AB}\rVert}=\frac{\sqrt{29}}{3}.
$$

</details>

::: warning 易错
叉积 $\overrightarrow{AB}\times\overrightarrow{AC}$ 与 $\overrightarrow{AC}\times\overrightarrow{AB}$ 方向相反，但模长相同；求高或面积时取模长，不要漏掉绝对值或模。底边是 $AB$ 时，高要除以 $\lVert\overrightarrow{AB}\rVert$，不能除以 $\lVert\overrightarrow{AC}\rVert$。
:::

## 二、平面与直线的方程及位置关系

### 1. 平面的方程

过点 $M_0(x_0,y_0,z_0)$、以非零向量 $\vec n=(A,B,C)$ 为法向量的平面：

- **点法式：** $A(x-x_0)+B(y-y_0)+C(z-z_0)=0$；
- **一般式：** $Ax+By+Cz+D=0$，其中法向量为 $\vec n=(A,B,C)$；
- **截距式：** $\frac{x}{a}+\frac{y}{b}+\frac{z}{c}=1$（$a,b,c\neq0$）；
- **点到平面的距离：** 点 $P_0(x_0,y_0,z_0)$ 到平面 $Ax+By+Cz+D=0$ 的距离为 $d=\frac{\lvert Ax_0+By_0+Cz_0+D\rvert}{\sqrt{A^2+B^2+C^2}}$。

### 2. 空间直线的方程

过点 $M_0(x_0,y_0,z_0)$、以非零向量 $\vec s=(m,n,p)$ 为方向向量的直线：

- **对称式（标准式）：** $\frac{x-x_0}{m}=\frac{y-y_0}{n}=\frac{z-z_0}{p}$；

- **参数式：**

$$
\begin{cases}
x=x_0+mt,\\
y=y_0+nt,\\
z=z_0+pt
\end{cases}
\qquad(t\in\mathbb R);
$$

- **一般式（交面式）：**

$$
\begin{cases}
A_1x+B_1y+C_1z+D_1=0,\\
A_2x+B_2y+C_2z+D_2=0
\end{cases}
\qquad(\text{两平面不平行}),
$$

其方向向量取两平面法向量的叉积 $\vec s=\vec n_1\times\vec n_2$。

把直线化为对称式或参数式，关键是先读出方向向量。例如 $x-1=y+2=-z-4$ 表示 $x-1=t,\ y+2=t,\ -z-4=t$，故 $z=-4-t$，方向向量为 $(1,1,-1)$，对称式为 $\frac{x-1}{1}=\frac{y+2}{1}=\frac{z+4}{-1}$。

### 真题 2｜由垂直关系写直线方程

**题干：** 过点 $(2,-3,1)$ 且与平面 $3x+y+5z+6=0$ 垂直的直线的方程为（　）．

- A. $3(x-2)+(y+3)+5(z-1)=0$
- B. $\frac{x-2}{3}=\frac{y+3}{1}=\frac{z-1}{5}$
- C. $2(x-3)-3(y-1)+(z-5)=0$
- D. $\frac{x-3}{2}=\frac{y-1}{-3}=\frac{z-5}{1}$

**年份卷别标签：** 2025–2026 B 卷 · 一（9）

<details>
<summary>查看解答</summary>

**解答：** 所求直线垂直于已知平面，故可取平面法向量 $\vec n=(3,1,5)$ 为直线的方向向量。结合直线过点 $(2,-3,1)$，得直线的对称式方程：

$$
\frac{x-2}{3}=\frac{y+3}{1}=\frac{z-1}{5}.
$$

（A 选项为过点 $(2,-3,1)$、法向量为 $(3,1,5)$ 的平面方程。）故选 B。

</details>

::: warning 易错
直线垂直于平面 $\Rightarrow$ 直线方向向量平行于平面法向量，所以直接用法向量 $(3,1,5)$ 作分子系数；直线平行于平面 $\Rightarrow$ 方向向量与法向量垂直，二者点积为零。注意区分“线的方向向量”和“面的法向量”。
:::

## 三、平面与直线的位置关系及夹角

### 1. 夹角公式与位置关系

设平面 $\Pi_i$ 的法向量为 $\vec n_i$，直线 $L_i$ 的方向向量为 $\vec s_i$，夹角均取在 $\left[0,\frac\pi2\right]$ 内：

- **线面关系：** 直线与平面夹角 $\varphi$ 满足

$$
\sin\varphi=\frac{\lvert\vec s\cdot\vec n\rvert}{\lVert\vec s\rVert\,\lVert\vec n\rVert};
$$

- **面面关系：** 两平面夹角 $\theta$ 满足

$$
\cos\theta=\frac{\lvert\vec n_1\cdot\vec n_2\rvert}{\lVert\vec n_1\rVert\,\lVert\vec n_2\rVert};
$$

- **线线关系：** 两直线夹角 $\theta$ 满足

$$
\cos\theta=\frac{\lvert\vec s_1\cdot\vec s_2\rvert}{\lVert\vec s_1\rVert\,\lVert\vec s_2\rVert}.
$$

由公式可读出位置关系：

- 线面：$\vec s\cdot\vec n=0$ 时 $\varphi=0$，直线与平面平行或直线在平面内；$\vec s\parallel\vec n$ 时 $\varphi=\frac\pi2$，直线与平面垂直；
- 面面：法向量平行时两平面平行或重合；法向量垂直时两平面垂直；
- 线线：方向向量平行时两直线平行或重合；方向向量垂直时两直线垂直（相交或异面均可垂直）。

::: warning 易错
线面角用 $\sin$，面面角与线线角用 $\cos$。分子都有绝对值，保证夹角取锐角或直角；若题中直线给出的是参数式或形如 $x-1=y+2=-z-4$ 的连等式，要先正确读出方向向量并注意分母的符号。
:::

### 真题 3｜求直线与平面的夹角

**题干：** 直线 $L:x-1=y+2=-z-4$ 与平面 $\pi:x-z-5=0$ 的夹角为 ______．

**年份卷别标签：** 2017–2018 A 卷 · 一（5）

<details>
<summary>查看解答</summary>

**解答：** 先将直线 $L$ 化为标准对称式 $\frac{x-1}{1}=\frac{y+2}{1}=\frac{z+4}{-1}$，读出方向向量 $\vec s=(1,1,-1)$；平面 $\pi$ 的法向量为 $\vec n=(1,0,-1)$。设线面夹角为 $\varphi\in\left[0,\frac\pi2\right]$，则

$$
\sin\varphi=\frac{\lvert\vec s\cdot\vec n\rvert}{\lVert\vec s\rVert\,\lVert\vec n\rVert}
=\frac{\lvert1+0+1\rvert}{\sqrt3\sqrt2}
=\frac{\sqrt6}{3}.
$$

故夹角为 $\arcsin\frac{\sqrt6}{3}$。

</details>

### 真题 4｜过交点且平行于平面的直线

**题干：** 已知过原点的直线 $L$ 与直线 $L_1:x-1=y+2=-z-4$ 相交，且与平面 $\Pi:x-y+2z=3$ 平行，则 $L$ 的标准方程为 ______．

**年份卷别标签：** 2019–2020 A 卷 · 一（6）

<details>
<summary>查看解答</summary>

**解答：** 将 $L_1$ 化为参数方程 $x=1+t,\ y=-2+t,\ z=-4-t$。

设 $L$ 与 $L_1$ 的交点为 $P(1+t,-2+t,-4-t)$。因 $L$ 过原点 $O(0,0,0)$，其方向向量可取 $\overrightarrow{OP}=(1+t,-2+t,-4-t)$。

由 $L\parallel\Pi$ 知 $\overrightarrow{OP}$ 与平面法向量 $\vec n=(1,-1,2)$ 垂直：

$$
\overrightarrow{OP}\cdot\vec n=(1+t)-(-2+t)+2(-4-t)=-5-2t=0
\Longrightarrow t=-\frac52.
$$

代回得 $\overrightarrow{OP}=-\frac32(1,3,1)$，取方向向量 $(1,3,1)$，故 $L$ 的标准方程为 $\frac{x}{1}=\frac{y}{3}=\frac{z}{1}$，即 $x=\frac y3=z$。

原点不在平面 $\Pi$ 上（$0-0+0\neq3$），所以该直线确与 $\Pi$ 平行。

</details>

## 四、空间投影

### 1. 空间曲线在坐标面上的投影

对空间曲线

$$
\Gamma:\begin{cases}
F(x,y,z)=0,\\
G(x,y,z)=0
\end{cases}
$$

（以向 $xOy$ 面投影为例），从两方程中消去 $z$，得到投影柱面 $H(x,y)=0$，再与 $z=0$ 联立，得投影曲线

$$
\begin{cases}
H(x,y)=0,\\
z=0.
\end{cases}
$$

向其他坐标面投影同理：向 $yOz$ 面投影消去 $x$，再与 $x=0$ 联立；向 $zOx$ 面投影消去 $y$，再与 $y=0$ 联立。

注意：消元所得的点 $(x,y)$ 必须保证原方程组存在实数 $z$ 与之对应。若消元过程产生平方或扩大了范围，还要用变量的取值范围（特别是被消变量的非负性）检验。

### 真题 5｜空间曲线在坐标面上的投影

**题干：** 空间曲线 $\begin{cases}x^2+y^2+z^2=9,\\y-z=1\end{cases}$ 在 $xOy$ 面上的投影曲线方程为 ______．

**年份卷别标签：** 2018–2019 A 卷 · 一（10）

<details>
<summary>查看解答</summary>

**解答：** 由平面方程解出 $z=y-1$，代入球面方程消去 $z$，得投影柱面方程 $x^2+y^2+(y-1)^2=9\Longrightarrow x^2+2y^2-2y-8=0$。

对柱面上任意实数对 $(x,y)$，均存在实数 $z=y-1$ 满足原方程组，故联立 $z=0$ 得投影曲线方程：

$$
\begin{cases}
x^2+2y^2-2y-8=0,\\
z=0.
\end{cases}
$$

</details>

### 2. 空间立体在坐标面上的投影

若空间立体由不等式 $z_1(x,y)\le z\le z_2(x,y)$ 界定，其在 $xOy$ 面上的投影区域由存在实数 $z$ 的条件 $z_1(x,y)\le z_2(x,y)$ 与各曲面自身定义域共同确定。换句话说，把立体中所有点的 $z$ 坐标“压掉”，留下使竖直方向有交点的平面点 $(x,y)$。

::: warning 易错
曲线投影的最后一步是联立 $z=0$，只写投影柱面方程是不完整的；立体投影则求的是平面区域（不等式），不是一条曲线。涉及开方或平方时，要先保证两边非负并检查所得范围是否等价，避免增根或漏掉定义域限制。
:::

### 真题 6｜两曲面所围立体在坐标面上的投影

**题干：** （12 分）求锥面 $z=\sqrt{x^2+y^2}$ 与柱面 $z^2=2x$ 所围立体在 $xOy$ 坐标面上的投影．

**年份卷别标签：** 2025–2026 A 卷 · 第六题（12 分）

<details>
<summary>查看解答</summary>

**解答：** 立体由锥面 $z=\sqrt{x^2+y^2}\ge0$ 与抛物柱面 $z^2=2x$ 围成，立体上的点均满足 $z\ge0$ 且 $z^2\le2x$，即

$$
\Omega=\left\{(x,y,z)\,\middle|\,\sqrt{x^2+y^2}\le z\le\sqrt{2x}\right\}.
$$

对给定的平面点 $(x,y)$，存在实数 $z$ 使 $(x,y,z)\in\Omega$ 的充要条件为 $x\ge0$ 且 $\sqrt{x^2+y^2}\le\sqrt{2x}$。两边平方整理得

$$
x^2+y^2\le2x
\iff (x-1)^2+y^2\le1.
$$

（此时 $2x\ge x^2+y^2\ge0$ 已自然保证 $x\ge0$。）故所围立体在 $xOy$ 坐标面上的投影为圆盘

$$
\left\{(x,y)\,\middle|\,(x-1)^2+y^2\le1\right\}.
$$

</details>

## 易错与检查

1. **向量积的顺序与模。** $\vec a\times\vec b=-\vec b\times\vec a$，书写行列式时第二、三行按向量坐标依次排列；求面积、高、模长时要用叉积的模，三角形面积是平行四边形面积的一半。点积可正可负，叉积的模长恒非负。
2. **法向量、方向向量不要混。** 平面由法向量 $\vec n=(A,B,C)$ 与其上一点确定；直线由方向向量 $\vec s=(m,n,p)$ 与其上一点确定。直线垂直于平面时 $\vec s\parallel\vec n$，直线平行于平面时 $\vec s\cdot\vec n=0$ 且直线不在平面内。对称式分母为负号时（如 $-z-4$ 对应分母 $-1$）要格外小心。
3. **夹角公式对号入座。** 线面角用 $\sin$，面面角、线线角用 $\cos$；分子取绝对值，结果落在 $\left[0,\frac\pi2\right]$。由 $\sin\varphi=\frac{\sqrt6}{3}$ 求角应写 $\arcsin\frac{\sqrt6}{3}$，不要误写成 $\arccos$ 或漏绝对值导致钝角。
4. **投影要“消元 + 联立 + 验存在”。** 曲线投影：消去 $z$ 得柱面，再令 $z=0$ 联立；同时确认每个 $(x,y)$ 确有实数 $z$ 对应。立体投影：由 $z_1(x,y)\le z\le z_2(x,y)$ 得存在条件 $z_1\le z_2$，并结合定义域；开方、平方时注意非负条件，如 $\sqrt{2x}$ 要求 $x\ge0$。
5. **直线方程的标准写法。** 过原点的直线若方向向量为 $(1,3,1)$，标准方程是 $\frac{x}{1}=\frac{y}{3}=\frac{z}{1}$，即 $x=\frac y3=z$，不能约成 $x=y=z$。用“直线与平面平行”求方向时，解出参数后要回代得到方向向量并约去非零公因子。

## 关联阅读

- [线性代数总览](../index.md)
- [06 二次型](./06-quadratic-forms.md)：二次曲面的标准形与惯性指数分类。
- [专题四：等价、相似与合同](../topics/04-equivalence-similarity-congruence.md)：从矩阵变换角度回看“垂直、平行、合同”等关系的统一框架。
