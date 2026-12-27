---
type: note
domain: learn
description: C 语言期末与 PTA 上机 52 个题型（62 道题例）的多解笔记：原 40 题型保留，其余按考点归并为 41–52，含多思路、可编译代码、方法对照、易错点与 Mermaid 图解。
tags: [C语言, 期末复习, PTA, 算法, 多解笔记]
status: growing
created: 2026-12-25
updated: 2026-12-27
---

# C 语言期末 & PTA 上机 · 52 题型多解笔记（62 道题例 · 图解增强版）

> 目标：期末笔试 + PTA 上机。
> 每题给多种思路，**每种思路都附可编译代码**，并在核心难点处配有 **Mermaid 图解**。
> 原 40 题型按依赖顺序重排，不照原图编号；第 41–52 题按考点连续编号。建议按「学习路线」从左到右刷。
> 原 40 题型保留原内容与原编号；第 20 题并入同考点的 2 道同型题，其余按考点归并为第 41–52 题连续编号。全篇统一为 52 个题型、62 道题例。

## 学习路线

| 阶段 | 顺序（题号） | 为什么放这里 | 建议 |
|---|---|---|---|
| 一、查找与数组 | **1 → 17 → 2 → 4 → 3 → 5** | 只用循环和数组，先把边界感练出来 | 3 天 |
| 二、数值算法 | **9 → 8 → 10 → 11 → 7** | 套路固定，顺手练溢出和位运算 | 3 天 |
| 三、递归与分治 | **16 → 13 → 14 → 15 → 12 → 6** | 先用简单递归画出调用栈，再进回溯与归并 | 4 天 |
| 四、字符串与指针 | **18 → 19 → 20 → 21 → 22 → 23** | 指针在这里才真正有用，前面已打下数组基础 | 4 天 |
| 五、结构体三件套 | **24 → 25 → 26 → 27 → 28 → 29 → 30 → 31** | 数据建模、内存布局，嵌入式地基 | 4 天 |
| 六、文件与综合 | **32 → 33 → 34 → 37 → 35 → 36 → 38 → 39 → 40** | 状态机、缓冲区、持久化、函数指针，向工程收尾 | 5 天 |
| 七、算法专题 | **41 → 42 → … → 52** | 按考点归并滑动窗口、DP、树图、堆、回溯与区间调度；每个新题型收录同考点题例 | 按薄弱项选做 |

```mermaid
flowchart TB
    S1["阶段一：查找与数组<br/>1 → 17 → 2 → 4 → 3 → 5<br/>（3天 · 边界与双指针）"]
    S2["阶段二：数值算法<br/>9 → 8 → 10 → 11 → 7<br/>（3天 · 溢出与位运算）"]
    S3["阶段三：递归与分治<br/>16 → 13 → 14 → 15 → 12 → 6<br/>（4天 · 调用栈与回溯）"]
    S4["阶段四：字符串与指针<br/>18 → 19 → 20 → 21 → 22 → 23<br/>（4天 · *p 与 KMP）"]
    S5["阶段五：结构体三件套<br/>24 → 25 → 26 → 27 → 28 → 29 → 30 → 31<br/>（4天 · 建模与内存布局）"]
    S6["阶段六：文件与综合<br/>32 → 33 → 34 → 37 → 35 → 36 → 38 → 39 → 40<br/>（5天 · 状态机与工程收尾）"]

    S7["阶段七：算法专题（题 41–52）<br/>滑动窗口 · 逆序对 · 背包 · LCS<br/>树与图 · 堆 · 搜索 · 区间调度"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

两点说明：

- **指针放在第四段不是重复，是升级。** 前 17 题用 `a[i]`，第 18 题换成 `*p`，同一件事换视角。
- **第 6 题（数组左移）挪到第三段末尾。** 三次翻转靠“区间反转”这个递归味很浓的小工具，和分治一起学更顺。
- 原图的「数组 / 函数 / 指针 / 结构体 / 文件」分区是语法分类；笔记按**依赖顺序**重排，所以题号是跳着的。

## 每题固定结构

`定位 → 题面 → 多种思路（每种都带代码）→ 对照表 → 坑 → 变体自测`

## PTA 通用约定

```c
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#define MAXN 100005

int a[MAXN];                 /* 大数组开全局：放函数里会爆栈 */

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;   /* 偶有空输入 */
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    /* ... */
    return 0;
}
```

1. **大数组一律全局。** `n = 10⁶` 的 `int a[n]` 放 `main` 里容易段错误。
2. **多组数据要清状态。** 循环 `while (scanf("%d", &n) == 1)`，上一组的标记数组、桶、计数器记得清。
3. **输出严格照样例。** 行尾空格尽量不留：`printf("%d%c", x, (i == n - 1) ? '\n' : ' ');`。
4. **`mid` 防溢出：** `lo + (hi - lo) / 2`。
5. **`qsort` 比较函数：** `return (x > y) - (x < y);`，别写 `x - y`（大数会溢出）。
6. **字符串含空格用 `fgets`，** 记得去掉末尾 `'\n'`；纯单词才用 `%s`。
7. **文件名、打开方式（`"r"` / `"rb"`）、输出格式** 以题面为准；`fopen` 后判空。
8. 编译：`gcc -std=c11 -Wall -O2 main.c -o main`。

---

## 阶段一 · 查找与数组（题 1 · 17 · 2 · 4 · 3 · 5）

> 这一段只用循环、数组、函数。目标：把**下标边界**和**双指针**练成肌肉记忆。

---

### 第 1 题 · 查找指定元素

**定位**：所有查找的起点。两个考点：循环边界、用“有序性”换“速度”。

**题面**：输入 `n` 个整数与 `x`，输出 `x` 第一次出现的下标（从 0 开始），找不到输出 `-1`。

#### 方法 A · 顺序查找（O(n)）

逐个比较，命中就返回。不用排序，平均比较约 n/2 次。

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN + 1];               /* 多开 1 格，给哨兵留位置 */

int find_seq(int a[], int n, int x) {
    for (int i = 0; i < n; i++)
        if (a[i] == x) return i;   /* 第一个命中的下标 */
    return -1;
}

int main(void) {
    int n, x;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &x);
    printf("%d\n", find_seq(a, n, x));
    return 0;
}
```

#### 方法 A1 · 带哨兵的顺序查找

把 `x` 放到数组末尾，循环条件只剩一个，循环体从“两次比较”变“一次比较”。

```c
int find_sentinel(int a[], int n, int x) {
    int last = a[n];              /* 备份被覆盖的那一格 */
    a[n] = x;                     /* 放哨兵 */
    int i = 0;
    while (a[i] != x) i++;        /* 不用判 i < n */
    a[n] = last;                  /* 恢复现场 */
    return (i < n) ? i : -1;
}
```

- 前提：数组容量至少 `n + 1`，所以上面开了 `MAXN + 1`。
- 复杂度仍是 O(n)，只是常数更小；传入的 `n` 不含哨兵。

#### 方法 B · 二分查找（O(log n)，数组必须升序）

半开区间 `[lo, hi)` 的下界写法最值得背。`hi = mid` 不能写成 `hi = mid - 1`。

```c
/* 返回第一个 >= x 的位置，可能等于 n */
int lower_bound(int a[], int n, int x) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1;
        else            hi = mid;     /* 关键：mid，不是 mid - 1 */
    }
    return lo;
}

int find_binary(int a[], int n, int x) {
    int p = lower_bound(a, n, x);
    return (p < n && a[p] == x) ? p : -1;   /* 有重复值时天然返回第一个 */
}
```

#### 方法 C · 分块查找（O(√n)）

前提：**块间有序、块内无序**（第 b 块所有元素都不大于第 b+1 块）。先比每块最大值定块，再在块内顺序扫。

```c
#include <stdio.h>
#define MAXN 100005
#define BS 316                    /* 块大小约 sqrt(100000) */

int a[MAXN + 1];
int blk_max[400];                 /* 每块最大值 */
int blk_cnt;                      /* 块数 */

void build_blocks(int a[], int n) {
    if (n <= 0) { blk_cnt = 0; return; }
    blk_cnt = (n + BS - 1) / BS;
    for (int b = 0; b < blk_cnt; b++) {
        int s = b * BS, e = s + BS;
        if (e > n) e = n;         /* 最后一块可能不满 */
        int mx = a[s];
        for (int i = s + 1; i < e; i++)
            if (a[i] > mx) mx = a[i];
        blk_max[b] = mx;
    }
}

int find_block(int a[], int n, int x) {
    int b = -1;
    for (int i = 0; i < blk_cnt; i++)        /* 块间有序，命中即停 */
        if (blk_max[i] >= x) { b = i; break; }
    if (b < 0) return -1;                    /* 比所有块都大 */
    int s = b * BS, e = s + BS;
    if (e > n) e = n;
    for (int i = s; i < e; i++)
        if (a[i] == x) return i;
    return -1;
}

int main(void) {
    int n, x;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    build_blocks(a, n);
    scanf("%d", &x);
    printf("%d\n", find_block(a, n, x));
    return 0;
}
```

定块那层也可以改二分（块最大值数组是有序的），变成 O(log 块数 + 块长)。

#### 方法 D · 直接映射（查询 O(1)）

键是非负小整数（分数、ASCII 码）时，开一张“值 → 第一次出现下标”的表。

```c
#include <stdio.h>
#include <string.h>
#define MAXN 100005
#define MAXV 1000000

int a[MAXN];
int pos[MAXV + 1];                /* pos[v] = v 第一次出现的下标 */

int main(void) {
    int n, x;
    if (scanf("%d", &n) != 1) return 0;

    memset(pos, -1, sizeof(pos));        /* 4MB 级别，开全局 */
    for (int i = 0; i < n; i++) {
        scanf("%d", &a[i]);
        if (a[i] >= 0 && a[i] <= MAXV && pos[a[i]] == -1)
            pos[a[i]] = i;               /* 只记第一次 */
    }
    scanf("%d", &x);

    int ans = (x >= 0 && x <= MAXV) ? pos[x] : -1;
    printf("%d\n", ans);
    return 0;
}
```

#### 五种方法对照

| 方法 | 前提 | 时间 | 空间 | 什么时候用 |
|---|---|---|---|---|
| A 顺序 | 无 | O(n) | O(1) | 查一两次、无序 |
| A1 哨兵 | 数组多一格 | O(n)，常数小 | O(1) | 循环是热点 |
| B 二分 | **必须有序** | O(log n) | O(1) | 多次查询 |
| C 分块 | 块间有序 | O(√n) | O(√n) | 数据大、基本不动 |
| D 映射 | 键小且非负 | O(1) | O(值域) | 大量查询 |

#### 坑

1. **“第几个”和下标差 1。** 题面问“第几个”就从 1 开始；问“下标”从 0 开始。
2. **有重复值时“命中即返回”只是某一个。** 要第一个必须用 `lower_bound`。
3. **哨兵会改数组。** 查完必须恢复，否则后面的数据全错。
4. **`n == 0` 时不要先读 `a[0]`。**
5. **二分死循环**：半开区间必须 `lo = mid + 1` / `hi = mid`。

#### 变体自测

- 找**最后**一个 `x`（上界再减 1）。
- 统计 `x` **出现次数**（`upper_bound - lower_bound`）。
- 找第一个 `≥ x` 的位置（就是 `lower_bound`）。
- 有序数组**旋转**后还能二分吗？（见第 17 题。）

---

### 第 17 题 · 二分查找

**定位**：不是背模板，而是**每轮砍掉一半，并守住一个不变量**：答案一定在区间内。写错的版本都是不变量被破坏。

**前提**：数组有序；无序就先 `qsort`。只查一次时顺序查找更快，多次查询才值得二分。

#### 模板 1 · 闭区间，命中即返回

区间 `[l, r]` 两端都能取到：`l <= r`，两端都是 `mid ± 1`。

```c
int bin_closed(int a[], int n, int x) {
    int l = 0, r = n - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;     /* 防 l+r 溢出 */
        if (a[mid] == x) return mid;
        if (a[mid] < x) l = mid + 1;
        else            r = mid - 1;
    }
    return -1;
}
```

不会死循环，`mid` 两边都推进了；但有重复值时返回“某个”，不是第一个。

#### 模板 2 · 半开区间，下界与上界

区间 `[l, r)` 右端取不到：`l < r`；`r = mid` 不能减 1。

```c
/* 第一个 >= x 的位置，可能等于 n */
int lower_bound(int a[], int n, int x) {
    int l = 0, r = n;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] < x) l = mid + 1;
        else            r = mid;
    }
    return l;
}

/* 第一个 > x 的位置，可能等于 n */
int upper_bound(int a[], int n, int x) {
    int l = 0, r = n;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] <= x) l = mid + 1;  /* 只差这一个 <= */
        else             r = mid;
    }
    return l;
}
```

```mermaid
flowchart TD
    Start["二分区间 [lo, hi) , lo = 0, hi = n"] --> Cond{"lo < hi ?"}
    Cond -- 否 --> End["返回 lo (即插入点 / 下界)"]
    Cond -- 是 --> Mid["mid = lo + (hi - lo) / 2"]
    Mid --> Cmp{"比较 a[mid] 与 x"}
    Cmp -- "lower_bound: a[mid] < x<br/>upper_bound: a[mid] <= x" --> Left["lo = mid + 1<br/>(舍弃左半含 mid)"]
    Cmp -- "否则" --> Right["hi = mid<br/>(保留 mid 作为候选)"]
    Left --> Cond
    Right --> Cond
```

四种常考问法全靠这两个拼：

```c
int count_x(int a[], int n, int x) {          /* x 出现次数 */
    return upper_bound(a, n, x) - lower_bound(a, n, x);
}

int first_ge(int a[], int n, int x) {         /* 第一个 >= x 的下标 */
    int p = lower_bound(a, n, x);
    return (p < n) ? p : -1;
}

int last_le(int a[], int n, int x) {          /* 最后一个 <= x 的下标 */
    int p = upper_bound(a, n, x) - 1;
    return (p >= 0) ? p : -1;
}

int last_lt(int a[], int n, int x) {          /* 最后一个 < x 的下标 */
    int p = lower_bound(a, n, x) - 1;
    return (p >= 0) ? p : -1;
}
```

#### 模板 3 · 递归求下界

```c
int lb_rec(int a[], int l, int r, int x) {    /* [l, r) */
    if (l >= r) return l;                     /* 空区间，返回插入点 */
    int mid = l + (r - l) / 2;
    if (a[mid] < x) return lb_rec(a, mid + 1, r, x);
    return lb_rec(a, l, mid, x);
}
```

调用：`lb_rec(a, 0, n, x)`。递归深度只有 log₂n，10⁶ 个数也才 20 层，不爆栈。

#### 模板 4 · 旋转数组查找（期末爱考）

有序数组被转过一圈，如 `4 5 6 7 0 1 2`。任意时刻左右两半至少有一半有序。

```c
int search_rotated(int a[], int n, int x) {   /* 无重复元素 */
    int l = 0, r = n - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (a[mid] == x) return mid;

        if (a[l] <= a[mid]) {                 /* 左半 [l, mid] 有序 */
            if (a[l] <= x && x < a[mid]) r = mid - 1;
            else                         l = mid + 1;
        } else {                              /* 右半 [mid, r] 有序 */
            if (a[mid] < x && x <= a[r]) l = mid + 1;
            else                         r = mid - 1;
        }
    }
    return -1;
}
```

有重复元素时 `a[l] <= a[mid]` 判不出哪边有序，只能去重后做或退化为 O(n)。

#### 模板 5 · 二分答案

题目问“最大/最小是多少”，而**判断某个值行不行**很容易时，二分这个值。

```c
/* 整数二分：最小的 x 使 x*x >= n，n >= 1 */
long long min_x(long long n) {
    long long l = 1, r = n;
    while (l < r) {
        long long mid = l + (r - l) / 2;
        if (mid * mid >= n) r = mid;      /* 可行，试更小 */
        else                l = mid + 1;
    }
    return l;
}

/* 浮点二分：求平方根，固定 100 次，比卡 eps 稳 */
double my_sqrt(double x) {
    double l = 0, r = (x > 1) ? x : 1;
    for (int k = 0; k < 100; k++) {
        double mid = (l + r) / 2;
        if (mid * mid < x) l = mid;
        else               r = mid;
    }
    return l;
}
```

套路三步：写出单调的 `check(v)` → 定上下界 → 套“最小值”或“最大值”模板。

#### 模板 6 · 标准库 `bsearch`

```c
#include <stdlib.h>

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);              /* 别写 x - y */
}

int use_bsearch(int a[], int n, int key) {
    int *hit = bsearch(&key, a, n, sizeof(int), cmp_int);
    return hit ? (int)(hit - a) : -1;
}
```

#### 为什么死循环（对照表）

| 写法 | 后果 |
|---|---|
| `while (l <= r)` 却写 `r = mid` | 区间不收缩，死循环 |
| `l = mid` 且 `mid` 向下取整 | `l` 不动，死循环 |
| 闭区间写成 `l < r` | 漏掉最后一个元素 |
| 半开区间写 `r = mid - 1` | 把候选丢了，越界 |
| `mid = (l + r) / 2` 且 `l + r` 很大 | 溢出成负数，越界崩溃 |
| 没排序就二分 | 答案随机错，样例可能还过 |

一句话自查：**每轮循环后区间长度必须严格变小。**

#### 坑

1. 多组查询先排序一次，别每次重排。
2. 二分答案时上界用题面给的范围，别硬套 `1e9`。
3. 浮点二分别写 `while (r - l > 1e-8)`：可能永远到不了，固定次数更稳。
4. 返回“位置”还是“第几个”，PTA 卡得很死。

#### 变体自测

- 求 `x` 的插入位置（就是 `lower_bound`）。
- 找峰值（相邻比较，二分上山）。
- 旋转数组求最小值。
- 求 `x³ + x - 1 = 0` 的根（浮点二分）。

---

### 第 2 题 · 同时找最大值和最小值

**定位**：表面是“遍历两次就行”，实际考两样：**函数怎么返回两个值**、**比较次数能不能省**。一半的分丢在初值上。

**题面**：数组 `a[0..n-1]`（`n ≥ 1`），输出最大值和最小值。

函数只能返回一个值，两个结果用指针输出参数带回：

```c
#include <stdio.h>
#include <limits.h>
#define MAXN 100005

int a[MAXN];
void minmax(int a[], int n, int *pmn, int *pmx);
/* 调用：minmax(a, n, &mn, &mx); */
```

#### 方法 A · 两次遍历

一趟找最大，一趟找最小。最好写、最不容易错。

```c
void minmax_two_pass(int a[], int n, int *pmn, int *pmx) {
    int mx = a[0], mn = a[0];        /* 初值必须取 a[0] */
    for (int i = 1; i < n; i++)
        if (a[i] > mx) mx = a[i];
    for (int i = 1; i < n; i++)
        if (a[i] < mn) mn = a[i];
    *pmn = mn;
    *pmx = mx;
}
```

比较 2(n−1) 次，两趟访存。初值写 0 时全负数就错。

#### 方法 B · 单趟双比较

```c
void minmax_onepass(int a[], int n, int *pmn, int *pmx) {
    int mx = a[0], mn = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > mx)      mx = a[i];
        else if (a[i] < mn) mn = a[i];   /* 比 mx 大就不可能比 mn 小 */
    }
    *pmn = mn;
    *pmx = mx;
}
```

一趟访存，最坏仍 2(n−1) 次比较，平均少一点。

#### 方法 C · 成对比较（比较次数最少，约 3n/2）

两个两个看：先互相比一次，大的只跟 `mx` 比，小的只跟 `mn` 比。

```c
void minmax_pair(int a[], int n, int *pmn, int *pmx) {
    int i, mx, mn;

    if (n % 2 == 0) {                  /* 偶数个：前两个定初值 */
        if (a[0] > a[1]) { mx = a[0]; mn = a[1]; }
        else             { mx = a[1]; mn = a[0]; }
        i = 2;
    } else {                           /* 奇数个：第一个同时当最大最小 */
        mx = mn = a[0];
        i = 1;
    }

    for (; i + 1 < n; i += 2) {
        int big, small;
        if (a[i] > a[i + 1]) { big = a[i];     small = a[i + 1]; }
        else                 { big = a[i + 1]; small = a[i];     }
        if (big > mx)   mx = big;      /* 大的只跟 mx 比 */
        if (small < mn) mn = small;    /* 小的只跟 mn 比 */
    }

    if (i < n) {                       /* 奇数个：剩下最后一个 */
        if (a[i] > mx) mx = a[i];
        if (a[i] < mn) mn = a[i];
    }

    *pmn = mn;
    *pmx = mx;
}
```

偶数个：`3n/2 − 2` 次比较；奇数个：`3(n−1)/2` 次。作业写“不超过 3n/2 次比较”就交这段。

#### 方法 D · 分治递归

一分为二，各自求出 `[mn, mx]` 再合并。比较次数同样约 3n/2。

```c
void minmax_dc(int a[], int lo, int hi, int *pmn, int *pmx) {
    if (lo == hi) {                    /* 只剩一个 */
        *pmn = *pmx = a[lo];
        return;
    }
    if (hi == lo + 1) {                /* 只剩两个 */
        if (a[lo] < a[hi]) { *pmn = a[lo]; *pmx = a[hi]; }
        else               { *pmn = a[hi]; *pmx = a[lo]; }
        return;
    }
    int mid = lo + (hi - lo) / 2;
    int mn1, mx1, mn2, mx2;
    minmax_dc(a, lo, mid, &mn1, &mx1);
    minmax_dc(a, mid + 1, hi, &mn2, &mx2);
    *pmn = (mn1 < mn2) ? mn1 : mn2;
    *pmx = (mx1 > mx2) ? mx1 : mx2;
}
```

调用：`minmax_dc(a, 0, n - 1, &mn, &mx);`，深度 log₂n。

#### 方法 E · 要输出下标

把值换成下标：`>` 取第一个最大，`>=` 取最后一个。

```c
void minmax_idx(int a[], int n, int *pmin_i, int *pmax_i) {
    *pmin_i = *pmax_i = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] > a[*pmax_i])      *pmax_i = i;
        else if (a[i] < a[*pmin_i]) *pmin_i = i;
    }
}
```

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>

void minmax_pair(int a[], int n, int *pmn, int *pmx);

int a[100005];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    int mn, mx;
    minmax_pair(a, n, &mn, &mx);
    printf("%d %d\n", mn, mx);
    return 0;
}
```

#### 对照表与坑

| 方法 | 比较次数 | 特点 |
|---|---|---|
| A 两次遍历 | 2n − 2 | 最好写，两趟访存 |
| B 单趟双比较 | 2n − 2 | 一趟访存，工程常用 |
| C 成对比较 | ≈ 3n/2 | 比较最少，作业标准答案 |
| D 分治递归 | ≈ 3n/2 | 练递归 |
| E 下标版 | 2n − 2 | 返回值改成位置 |

1. `n = 1` 时不能取 `a[1]`，成对法必须真的判奇偶。
2. 初值别写 0 或 999999，全负数 / 全大数时会错。
3. 用 `INT_MIN` 要 `#include <limits.h>`，且别拿它做减法。
4. 指针输出参数必须有地方可写；`n <= 0` 直接返回。
5. 输出是一行 `min max` 还是两行，看样例。

#### 变体自测

- 同时求最大值和**次大值**。
- 输出最大值出现的**所有位置**。
- 求**极差** `max − min`。
- 二维数组按行求，再合并。

---

### 第 4 题 · 最大连续子数组和

**定位**：从暴力到动规的经典升级。问的是“连续子数组的最大和”，不是“最大子序列和”。全负数时答案就是最大的那个负数（PTA“最大子列和”题按题意全负输出 0，作答前看样例）。

**题面**：给定 `n` 个整数（可有负数），求和最大的非空连续子数组的元素和；扩展版还要输出区间 `[l, r]`（从 1 开始），答案并列时取“下标最小”的。

#### 方法 A · 暴力枚举（O(n³)）

枚举左端点 `i`、右端点 `j`，内层再求和。

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN];

long long max_sub_n3(int a[], int n) {
    long long best = a[0];
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++) {
            long long sum = 0;
            for (int k = i; k <= j; k++) sum += a[k];
            if (sum > best) best = sum;
        }
    return best;
}
```

n 上到 10⁵ 就超时，只适合手算和验证。

#### 方法 B · 枚举起点累加（O(n²)）

内层不用重算：`j` 每往右走一步，只加一个 `a[j]`。

```c
long long max_sub_n2(int a[], int n) {
    long long best = a[0];
    for (int i = 0; i < n; i++) {
        long long sum = 0;
        for (int j = i; j < n; j++) {
            sum += a[j];               /* 累出来的，不是重算的 */
            if (sum > best) best = sum;
        }
    }
    return best;
}
```

n ≤ 5000 能过；再大要 O(n log n) 或 O(n)。

#### 方法 C · 分治（O(n log n)）

最大子段要么全在左半，要么全在右半，要么**跨过中点**。跨界段 = 中点向左的最大后缀 + 中点向右的最大前缀。

```c
int max_cross(int a[], int l, int m, int r) {
    int left = a[m], s = 0;
    for (int i = m; i >= l; i--) { s += a[i]; if (s > left) left = s; }
    int right = a[m + 1]; s = 0;
    for (int i = m + 1; i <= r; i++) { s += a[i]; if (s > right) right = s; }
    return left + right;
}

int max_sub_dc(int a[], int l, int r) {
    if (l == r) return a[l];
    int m = l + (r - l) / 2;
    int L = max_sub_dc(a, l, m);
    int R = max_sub_dc(a, m + 1, r);
    int C = max_cross(a, l, m, r);
    int ans = L;
    if (R > ans) ans = R;
    if (C > ans) ans = C;
    return ans;
}
```

调用：`max_sub_dc(a, 0, n - 1)`。`max_cross` 的左半必须从 `a[m]` 开始累，`left` 初值取 `a[m]` 而不是 0。

#### 方法 D · Kadane / 动态规划（O(n)，必须掌握）

设 `dp[i]` 为“以 `a[i]` 结尾的最大子段和”，则：

```text
dp[i] = max(a[i], dp[i-1] + a[i])
```

只依赖上一项，用一个变量滚动即可。前缀为负就丢掉、从当前元素重新开始。

```c
long long max_sub_kadane(int a[], int n) {
    long long cur = a[0], best = a[0];
    for (int i = 1; i < n; i++) {
        cur = (cur > 0 ? cur : 0) + a[i];   /* 前缀为负不如从 i 重新开始 */
        if (cur > best) best = cur;
    }
    return best;
}
```

```mermaid
flowchart TD
    I["遍历到 a[i]"] --> Judge{"前一段累加和 cur > 0 ?"}
    Judge -- "是 (有正贡献)" --> Keep["延续：cur = cur + a[i]"]
    Judge -- "否 (拖后腿)" --> Reset["重启：cur = a[i]"]
    Keep --> Upd{"cur > best ?"}
    Reset --> Upd
    Upd -- 是 --> Set["best = cur (更新答案)"]
    Upd -- 否 --> Next["继续 i + 1"]
    Set --> Next
```

PTA“最大子列和”（全负答 0）把两个初值改成 0：`cur = 0; best = 0;` 循环从 0 开始即可。

#### 方法 E · 前缀和 + 最小前缀（O(n)，另一种理解）

子段和 `sum[r] − sum[l−1]`。对每个右端点，找它左边最小的前缀和，相减就是最大子段。

```c
#include <limits.h>

long long max_sub_prefix(int a[], int n) {
    long long best = LLONG_MIN, sum = 0, min_pref = 0;
    for (int i = 0; i < n; i++) {
        sum += a[i];
        if (sum - min_pref > best) best = sum - min_pref;
        if (sum < min_pref) min_pref = sum;   /* 更新在计算之后 */
    }
    return best;
}
```

先算“以 i 结尾”，再更新最小前缀，顺序不能反，否则成了空段。

#### 方法 F · 带区间输出

要在并列时取“起点最小、终点最小”，Kadane 记录当前段起点，只有**严格大于**才更新答案。

```c
void max_sub_interval(int a[], int n, int *pl, int *pr, long long *pbest) {
    long long cur = a[0], best = a[0];
    int start = 0, bl = 0, br = 0;

    for (int i = 1; i < n; i++) {
        if (cur + a[i] < a[i]) {          /* 前缀为负：从 i 重新开始 */
            cur = a[i];
            start = i;
        } else {
            cur += a[i];
        }
        if (cur > best) {                 /* 严格大于，并列时保留更早的 */
            best = cur;
            bl = start;
            br = i;
        }
    }
    *pl = bl + 1;                         /* 题面一般要求从 1 开始 */
    *pr = br + 1;
    *pbest = best;
}
```

#### 完整程序（Kadane）

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    long long cur = a[0], best = a[0];
    for (int i = 1; i < n; i++) {
        cur = (cur > 0 ? cur : 0) + a[i];
        if (cur > best) best = cur;
    }
    printf("%lld\n", best);
    return 0;
}
```

#### 对照表

| 方法 | 时间 | 空间 | 评价 |
|---|---|---|---|
| A 三重循环 | O(n³) | O(1) | 只能验算 |
| B 两重循环 | O(n²) | O(1) | n ≤ 5000 |
| C 分治 | O(n log n) | O(log n) 栈 | 练递归，可扩展成区间 |
| D Kadane | O(n) | O(1) | 首选，能还原区间 |
| E 前缀最小 | O(n) | O(1) | 另一种视角 |
| F 带区间 | O(n) | O(1) | 按题面 tie-break 调整 |

#### 坑

1. **全负数**：`best` 初值写 0 会答成 0；按题意决定 `a[0]` 还是 0。
2. **和的大小**：n 大、元素也大时会爆 `int`，用 `long long`，输出 `%lld`。
3. **区间并列**：判断用 `>` 不是 `>=`；要求“最短/最长”另有规则。
4. 分治的跨界段**必须包含 `a[m]` 和 `a[m+1]`**。
5. 题面说“非空”，就不能把空串的 0 当候选。
6. Kadane 重启条件是“前缀 < 0”，等于 0 时保留（更长的区间）。

#### 变体自测

- 输出最大子段和以及区间。
- 全负时输出 0 和区间 `[0,0]`。
- 求最大子段**积**（要同时维护最大最小）。
- 环形数组的最大子段和（破环成两段）。
- 长度不超过 k 的最大子段和（前缀和 + 单调队列）。

---

### 第 3 题 · 第 K 大 / 第 K 小元素

**定位**：考察“部分排序”“堆”“快速选择”。要明确是第 K **大**还是第 K **小**，下标从 1 计。

**题面约定**：本文以“第 K 小”为主，`1 ≤ k ≤ n`。**第 K 大** = 第 `n − k + 1` 小。

#### 方法 A · 直接排序（O(n log n)）

最稳，先排再取。`qsort` 要比写快排更不容易错。

```c
#include <stdio.h>
#include <stdlib.h>
#define MAXN 100005

int a[MAXN];

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

int kth_smallest_sort(int a[], int n, int k) {
    qsort(a, n, sizeof(int), cmp_int);
    return a[k - 1];
}
```

第 K 大：`qsort` 后取 `a[n - k]`。

#### 方法 B · K 趟选择 / 冒泡（O(nK)）

只做 K 趟：每趟把当前最小值放到第 i 位。K 小时比全排快。

```c
int kth_smallest_select(int a[], int n, int k) {
    for (int i = 0; i < k; i++) {        /* 只排前 k 趟 */
        int minj = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[minj]) minj = j;
        if (minj != i) { int t = a[i]; a[i] = a[minj]; a[minj] = t; }
    }
    return a[k - 1];
}
```

K 趟冒泡同理（每趟把最大值冒到最后，取第 n−k 个）。

#### 方法 C · 大小为 K 的堆（O(n log K)）

维护一个**大小为 K 的最大堆**，里面存当前见过的最小的 K 个数。新数比堆顶小就换掉堆顶再下沉。最后堆顶就是第 K 小。

```c
int heap[MAXN];                 /* 最大堆 */
int hsz;

void heap_push(int x) {         /* 上浮 */
    int i = hsz++;
    heap[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p] >= heap[i]) break;
        int t = heap[p]; heap[p] = heap[i]; heap[i] = t;
        i = p;
    }
}

void heap_replace_top(int x) {  /* 换掉堆顶，下沉 */
    heap[0] = x;
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < hsz && heap[l] > heap[big]) big = l;
        if (r < hsz && heap[r] > heap[big]) big = r;
        if (big == i) break;
        int t = heap[big]; heap[big] = heap[i]; heap[i] = t;
        i = big;
    }
}

int kth_smallest_heap(int a[], int n, int k) {
    hsz = 0;
    for (int i = 0; i < n; i++) {
        if (hsz < k)             heap_push(a[i]);
        else if (a[i] < heap[0]) heap_replace_top(a[i]);  /* 比堆顶小才换 */
    }
    return heap[0];             /* K 个最小里的最大 = 第 K 小 */
}
```

求第 K **大**就反过来：维护大小为 K 的**最小堆**，新数比堆顶大才替换，`kth_largest_heap(a, n, k)` 取堆顶（代码把比较方向反过来即可）。

#### 方法 D · 快速选择 Quickselect（平均 O(n)）

快排每一趟确定一个基准的最终位置，只往包含第 K 个的那一边递归。平均 O(n)，最坏 O(n²)。

```c
#include <stdlib.h>

int partition(int a[], int l, int r) {
    int mid = l + (r - l) / 2;
    int pivot = a[mid];          /* 取中间值作基准，抗有序数据 */
    int i = l, j = r;
    while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
            i++; j--;
        }
    }
    return i;                    /* [l, i-1] <= pivot，[i, r] >= pivot */
}

int quickselect(int a[], int l, int r, int k) {   /* k 为 [l, r] 内从 0 计的排名 */
    while (l < r) {
        int p = partition(a, l, r);
        if (k < p) r = p - 1;
        else       l = p;
    }
    return a[l];
}

int kth_smallest_qs(int a[], int n, int k) {
    return quickselect(a, 0, n - 1, k - 1);
}
```

要防恶意数据（已排好序、全相同）时，先洗牌或随机选基准：

```c
int pivot = a[l + rand() % (r - l + 1)];
```

#### 方法 E · 计数 / 桶（O(n + V)，值域小时最快）

若元素都是 `[0, V]` 内的小整数，数一数，从低到高累到第 K 个。

```c
#include <string.h>
#define MAXV 1000000

int cnt[MAXV + 1];
int kth_smallest_count(int a[], int n, int k) {
    memset(cnt, 0, sizeof(cnt));
    for (int i = 0; i < n; i++) cnt[a[i]]++;
    int acc = 0;
    for (int v = 0; v <= MAXV; v++) {
        acc += cnt[v];
        if (acc >= k) return v;
    }
    return -1;                   /* 不会到 */
}
```

负数或大值域要平移或改用哈希。

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>
#include <stdlib.h>
#define MAXN 100005

int a[MAXN];

int partition(int a[], int l, int r);
int quickselect(int a[], int l, int r, int k);

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    if (k < 1 || k > n) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    printf("%d\n", quickselect(a, 0, n - 1, k - 1));
    return 0;
}
```

#### 方法对照

| 方法 | 时间 | 空间 | 适用 |
|---|---|---|---|
| A 全排序 | O(n log n) | O(1) 原地 | 通用，代码短 |
| B K 趟选择 | O(nK) | O(1) | K 很小 |
| C 大小 K 堆 | O(n log K) | O(K) | 数据流、K 小 |
| D 快速选择 | 平均 O(n)，最坏 O(n²) | O(1) | 大批量、不要求排好 |
| E 计数 | O(n + V) | O(V) | 值域小且非负 |

#### 坑

1. **第 K 大 ≠ 第 K 小**：转换式 `k' = n − k + 1`。
2. K 从 1 开始；数组下标从 0 开始：`a[k-1]`。
3. 快速选择会**打乱原数组**；之后还要用原序时先备份。
4. 有重复元素：排序法取位置没问题；`partition` 对相等元素要两边同时移动，否则退化。
5. 大顶堆里存的是“最小的 K 个”，别把比较方向弄反。
6. `rand()` 前没 `srand` 也能用，但固定种子结果固定。

#### 变体自测

- 第 K 大的三种写法。
- 前 K 个最小元素（不排序输出）。
- 中位数（`k = (n+1)/2`，或双堆维护）。
- 输出频次第 K 高的数。

---

### 第 5 题 · 数组去重

**定位**：数组题的“留谁、删谁”。有序与无序、能不能改原数组、结果保不保序，都会改变最优解。

**题面**：删除数组中重复元素，只保留第一次出现，输出剩余元素（保序）。两种常见输入：无序数组、已升序数组（LeetCode 26 / 27 风格）。

#### 方法 A · 有序数组：快慢双指针（O(n)，原位）

已排序时重复的必然相邻。`slow` 指向结果末尾，`fast` 向后探路。

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN];

int unique_sorted(int a[], int n) {
    if (n == 0) return 0;            /* 这里不写的话 a[-1] 越界 */
    int slow = 1;                    /* a[0] 已在结果里 */
    for (int fast = 1; fast < n; fast++) {
        if (a[fast] != a[slow - 1])  /* 和结果最后一个比 */
            a[slow++] = a[fast];
    }
    return slow;                     /* 新长度 */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    int len = unique_sorted(a, n);
    for (int i = 0; i < len; i++)
        printf("%d%c", a[i], (i == len - 1) ? '\n' : ' ');
    return 0;
}
```

#### 方法 B · 无序：暴力检查（O(n²)，保序）

每遇到一个元素，扫一遍结果数组看有没有出现过；没有就追加。

```c
int b[MAXN];                          /* 结果数组 */

int unique_naive(int a[], int n) {
    int len = 0;
    for (int i = 0; i < n; i++) {
        int seen = 0;
        for (int j = 0; j < len; j++)
            if (b[j] == a[i]) { seen = 1; break; }
        if (!seen) b[len++] = a[i];
    }
    return len;
}
```

n ≤ 5000 够用；要保序又不想写哈希就用它。

#### 方法 C · 无序：标记数组（O(n + V)，保序）

元素是范围不大的非负整数时，开个 `seen[]`。

```c
#include <string.h>
#define MAXV 1000000

int seen[MAXV + 1];

int unique_mark(int a[], int n) {
    int len = 0;
    memset(seen, 0, sizeof(seen));    /* 多组数据必须清 */
    for (int i = 0; i < n; i++) {
        if (!seen[a[i]]) {
            seen[a[i]] = 1;
            b[len++] = a[i];
        }
    }
    return len;
}
```

负数或值很大时不能直接当下标。

#### 方法 D · 无序：哈希表拉链（O(n) 平均，保序）

自己写一张拉链表：`head[h]` 存桶首元素下标，`next[i]` 指向同桶下一个，冲突用链。

```c
#include <string.h>
#define HSIZE 100003

int head[HSIZE];                      /* 桶头，存的是下标 */
int nxt[MAXN];
int key[MAXN];                        /* 存已放入结果的值 */

int hash_insert_if_new(int len, int v) {  /* 返回新长度；重复则不变 */
    unsigned h = (unsigned)v % HSIZE;
    for (int e = head[h]; e != -1; e = nxt[e])
        if (key[e] == v) return len;  /* 已存在 */
    key[len] = v;
    nxt[len] = head[h];
    head[h] = len;
    return len + 1;
}

int unique_hash(int a[], int n) {
    int len = 0;
    memset(head, -1, sizeof(head));
    for (int i = 0; i < n; i++)
        len = hash_insert_if_new(len, a[i]);
    /* 结果就在 key[0..len-1] */
    for (int i = 0; i < len; i++) b[i] = key[i];
    return len;
}
```

`(unsigned)v` 让负数取模也落在非负范围；键是 0/1 之类时直接把键编进下标。

#### 方法 E · 先排序再去重（O(n log n)，不保序）

不要求保持原顺序时最省事：排序让相同的挨在一起，再扫一遍。

```c
#include <stdlib.h>

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

int unique_sort(int a[], int n) {
    if (n == 0) return 0;
    qsort(a, n, sizeof(int), cmp_int);
    int len = 1;
    for (int i = 1; i < n; i++)
        if (a[i] != a[len - 1]) a[len++] = a[i];
    return len;
}
```

#### 对照表

| 方法 | 前提 | 时间 | 额外空间 | 保序 |
|---|---|---|---|---|
| A 有序双指针 | 已排序 | O(n) | O(1) | 是 |
| B 暴力 | 无 | O(n²) | O(n) | 是 |
| C 标记数组 | 非负小值域 | O(n + V) | O(V) | 是 |
| D 哈希拉链 | 无 | 平均 O(n) | O(n) | 是 |
| E 排序去重 | 无 | O(n log n) | O(1) | 否 |

#### 坑

1. **`n == 0` 要单独返回**，方法 A 否则访问 `a[-1]`。
2. 有序法里比较对象是 `a[slow-1]`（结果最后一个），不是 `a[fast-1]`。
3. 哈希表头要 `memset(head, -1, ...)`，用 -1 作“空”。
4. `seen`、`head` 多组数据要重置；否则上一组数据污染答案。
5. 保序题不能用方法 E。
6. PTA 的“删除重复元素”可能要求输出**删除的个数**或**剩余元素**，看清输出。

#### 变体自测

- 有序数组去重，返回新长度（LeetCode 26）。
- 每个元素最多出现两次（27 的变体：`slow - 2` 比较）。
- 去掉所有值为 `x` 的元素（27：快慢指针）。
- 无序去重保序（方法 D）。
- 两数组求交集/并集/差集（用标记或排序归并）。

---

## 阶段二 · 数值算法（题 9 · 8 · 10 · 11 · 7）

> 这一段题面短、套路固定。重点不是会写，而是**不溢出、不算慢**。

---

### 第 9 题 · 最大公约数 / 最小公倍数

**定位**：`gcd` 是后续分数化简、比例、周期问题的地基。要会证明 `gcd(a, b) = gcd(b, a % b)` 为什么对。

**题面**：输入两个非负整数 `a, b`（不同时为 0），输出 `gcd` 与 `lcm`。

#### 方法 A · 递归辗转相除（欧几里得算法，首选）

```c
#include <stdio.h>

long long gcd(long long a, long long b) {
    return b == 0 ? a : gcd(b, a % b);
}
```

- 终止：`b == 0` 时 `gcd(a, 0) = a`。
- 每步之后 `(a, b) → (b, a % b)`，第二个参数严格变小，必然停。
- 递归深度约 O(log min(a, b))，`long long` 也才几十层，不爆栈。
- 负数先取绝对值。

#### 方法 B · 循环辗转

不用递归，省栈。

```c
long long gcd_loop(long long a, long long b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}
```

#### 方法 C · 穷举（教学用，O(min(a, b))）

从较小者往下试，第一个能同时整除两者的就是 `gcd`。

```c
long long gcd_naive(long long a, long long b) {
    long long m = (a < b) ? a : b;
    for (long long d = m; d >= 1; d--)
        if (a % d == 0 && b % d == 0) return d;
    return 1;
}
```

#### 方法 D · 更相减损术（《九章算术》版）

“可半者半之，不可半者，副置分母、子之数，以少减多，更相减损，求其等也。”

```c
long long gcd_subtract(long long a, long long b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    if (a == 0) return b;
    if (b == 0) return a;
    while (a != b) {
        if (a > b) a -= b;
        else       b -= a;
    }
    return a;
}
```

数字差很多时减法次数很多（`gcd(1, 10⁹)` 要减近 10⁹ 次），效率不如取模。优化版把偶数提出来：

```c
long long gcd_subtract_opt(long long a, long long b) {
    long long k = 1;
    while (a != b) {
        if (a % 2 == 0 && b % 2 == 0) { a >>= 1; b >>= 1; k <<= 1; }
        else if (a % 2 == 0) a >>= 1;
        else if (b % 2 == 0) b >>= 1;
        else if (a > b) a -= b;
        else            b -= a;
    }
    return a * k;
}
```

#### 方法 E · Stein 算法（二进制 GCD）

不求余数，只用移位、比较、减法。嵌入式无除法器时有用。

```c
long long gcd_stein(long long a, long long b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    if (a == 0) return b;
    if (b == 0) return a;

    int shift = 0;
    while (((a | b) & 1) == 0) { a >>= 1; b >>= 1; shift++; }  /* 同偶 */
    while ((a & 1) == 0) a >>= 1;
    while (b != 0) {
        while ((b & 1) == 0) b >>= 1;      /* 去掉 b 的因子 2 */
        if (a > b) { long long t = a; a = b; b = t; }
        b = b - a;                          /* 此时 b 为偶数 */
    }
    return a << shift;
}
```

原理：`gcd(a, b) = 2·gcd(a/2, b/2)`（同偶）；`gcd(a, b) = gcd(a/2, b)`（a 偶）；`gcd(a, b) = gcd(a, b − a)`（同奇）。

#### 最小公倍数

```text
lcm(a, b) = a / gcd(a, b) * b
```

**先除后乘**，否则 `a * b` 先溢出。

```c
long long lcm(long long a, long long b) {
    if (a == 0 || b == 0) return 0;
    return a / gcd(a, b) * b;      /* 注意返回类型与中间值都是 long long */
}
```

#### 完整程序

```c
#include <stdio.h>

long long gcd(long long a, long long b) {
    return b == 0 ? a : gcd(b, a % b);
}

int main(void) {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) != 2) return 0;
    if (a < 0) a = -a;
    if (b < 0) b = -b;

    long long g = gcd(a, b);
    long long l = (g == 0) ? 0 : a / g * b;
    printf("%lld %lld\n", g, l);
    return 0;
}
```

多个数的 `gcd`：`g = a[0]; for i: g = gcd(g, a[i]);`；`lcm` 每次 `l = l / gcd(l, a[i]) * a[i]`。

#### 对照表

| 方法 | 时间 | 评价 |
|---|---|---|
| A 递归取模 | O(log min) | 首选，一行写完 |
| B 循环取模 | O(log min) | 不占栈 |
| C 穷举 | O(min(a,b)) | 只适合极小数据 |
| D 更相减损 | O(a+b) 级别 | 慢；优化版适合手写展示 |
| E Stein | O(log) | 无除法，嵌入式 |

#### 坑

1. **`a * b` 溢出**：先除后乘；`a`、`b` 都可能是 10⁹。
2. **`gcd(0, 0)`** 未定义，题面通常排除；要防御判一下。
3. 负数、0 的边界先取绝对值。
4. 输出顺序是 `gcd lcm` 还是分开两行看样例。
5. `%lld` 别配 `%d`。

#### 变体自测

- 三个数的 `lcm`（防溢出）。
- 分数化简 `p/q`（同除 `gcd`）。
- 求扩展欧几里得 `ax + by = gcd` 的解。
- 给定 `a, b`，求最小正整数 `n` 使 `a|n` 且 `b|n`（即 `lcm`）。

---

### 第 8 题 · 素数判断 / 筛素数

**定位**：单个数判断用试除；要求 `[2, n]` 内所有素数用筛法。`√n` 优化（6k±1）是常考的常数优化。

**题面**：单点：输入 `n`，判断是否素数。批量：输出 `1..n` 内所有素数（或个数）。

#### 方法 A · 试除法（O(√n)）

只需试 `2 .. sqrt(n)`，因为因子成对出现。

```c
#include <stdio.h>

int is_prime(int n) {
    if (n < 2) return 0;              /* 0、1 和负数不是素数 */
    for (int i = 2; (long long)i * i <= n; i++)   /* 用 long long 防 i*i 溢出 */
        if (n % i == 0) return 0;
    return 1;
}
```

#### 方法 A′ · `6k ± 1` 优化（O(√n / 6)）

大于 3 的素数一定形如 `6k ± 1`（因为 `6k, 6k+2, 6k+3, 6k+4` 都被 2 或 3 整除）。

```c
int is_prime_6k(int n) {
    if (n < 2) return 0;
    if (n == 2 || n == 3) return 1;
    if (n % 2 == 0 || n % 3 == 0) return 0;
    for (long long i = 5; i * i <= n; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0) return 0;   /* 试 6k-1 和 6k+1 */
    }
    return 1;
}
```

#### 方法 B · 埃拉托斯特尼筛（O(n log log n)）

标记 2 的所有倍数、3 的所有倍数……剩下来的就是素数。从 `i*i` 开始划，因为更小的倍数已经被划过了。

```c
#include <string.h>
#define MAXN 1000000

int is_comp[MAXN + 1];                /* 1 表示合数 */
int primes[MAXN + 1], pc;

void sieve(int n) {
    memset(is_comp, 0, sizeof(int) * (n + 1));
    pc = 0;
    for (int i = 2; i <= n; i++) {
        if (!is_comp[i]) {
            primes[pc++] = i;          /* 收集素数 */
            if ((long long)i * i <= n)
                for (long long j = (long long)i * i; j <= n; j += i)
                    is_comp[j] = 1;
        }
    }
}

int is_prime_by_sieve(int n, int limit) {   /* 需先 sieve(limit) */
    return n >= 2 && n <= limit && !is_comp[n];
}
```

#### 方法 C · 线性筛（欧拉筛，O(n)）

每个合数只被它的**最小质因数**标记一次。内层遇到 `i % primes[j] == 0` 就 `break`。

```c
void linear_sieve(int n) {
    memset(is_comp, 0, sizeof(int) * (n + 1));
    pc = 0;
    for (int i = 2; i <= n; i++) {
        if (!is_comp[i]) primes[pc++] = i;
        for (int j = 0; j < pc && (long long)i * primes[j] <= n; j++) {
            is_comp[i * primes[j]] = 1;
            if (i % primes[j] == 0) break;    /* 后面的交给更大的数去划 */
        }
    }
}
```

#### 完整程序（埃氏筛输出素数表）

```c
#include <stdio.h>
#include <string.h>
#define MAXN 1000000
#define MAXP 80000

int is_comp[MAXN + 1];
int primes[MAXP], pc;

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    if (n > MAXN) n = MAXN;                  /* 防越界，按题面给上限 */

    for (int i = 2; i <= n; i++) {
        if (!is_comp[i]) {
            primes[pc++] = i;
            if ((long long)i * i <= n)
                for (long long j = (long long)i * i; j <= n; j += i)
                    is_comp[j] = 1;
        }
    }

    printf("%d\n", pc);
    for (int i = 0; i < pc; i++)
        printf("%d%c", primes[i], (i == pc - 1) ? '\n' : ' ');
    return 0;
}
```

#### 对照表

| 方法 | 用途 | 时间 | 空间 |
|---|---|---|---|
| A 试除 | 单数判断 | O(√n) | O(1) |
| A′ 6k±1 | 单数判断 | O(√n/6) | O(1) |
| B 埃氏筛 | `[2,n]` 全部 | O(n log log n) | O(n) |
| C 线性筛 | `[2,n]` 全部 | O(n) | O(n) |

#### 坑

1. `1` 不是素数，判断从 `n < 2` 开始。
2. `i * i` 溢出 `int`：`n` 到 2·10⁹ 时必须写 `(long long)i * i`。
3. 筛的循环变量 `j` 用 `long long`，边界才不溢出。
4. 多次筛同一张表要先清数组。
5. 埃氏从 `i * i` 开始，不是 `2 * i`（从 `2*i` 开始也对，只是多划一遍）。
6. **PTA 注意**：有的题给的“筛法”只要求不超过 n 的**素数个数**或“最小 prime”；输出逗号分隔。看样例。

#### 变体自测

- 输出区间 `[L, R]` 内的素数（`R ≤ 10⁶` 或大区间）。
- 分解质因数：`n` 试除到 `√n`，剩下的 `> 1` 的因子也是素数。
- 求 `[1, n]` 内最大素数。
- 统计 `[L, R]` 中素数个数（筛后前缀和）。

---

### 第 10 题 · 进制转换

**定位**：`除基取余，逆序排列`。输入输出进制要分清，`10` 以上用字母 `A–F`。

**题面**：输入十进制 `n` 和进制 `b`（`2 ≤ b ≤ 16`），输出 `n` 的 `b` 进制表示。

#### 方法 A · 除基取余 + 数组逆序

余数依次是**低位到高位**，所以要倒着输出。

```c
#include <stdio.h>

void convert_arr(int n, int b) {          /* 只处理非负 */
    if (n == 0) { putchar('0'); putchar('\n'); return; }
    char buf[70];                          /* 64 位二进制最多 64 位 */
    int len = 0;
    while (n > 0) {
        int d = n % b;
        buf[len++] = (d < 10) ? (char)('0' + d) : (char)('A' + d - 10);
        n /= b;
    }
    while (len--) putchar(buf[len]);
    putchar('\n');
}

int main(void) {
    int n, b;
    if (scanf("%d %d", &n, &b) != 2) return 0;
    if (n < 0) { putchar('-'); n = -n; }
    convert_arr(n, b);
    return 0;
}
```

带小数的“乘基取整”顺带提一下：小数部分乘 `b`，取整数位作第一位，直到小数为 0 或达到精度。

#### 方法 B · 递归输出

递归回来时正好是高位在前，不需要数组。

```c
void convert_rec(int n, int b) {           /* n >= 0 */
    if (n >= b) convert_rec(n / b, b);     /* 先输出高位商 */
    int d = n % b;                          /* 再输出本位 */
    putchar(d < 10 ? '0' + d : 'A' + d - 10);
}
```

调用后自己补换行：`convert_rec(n, b); putchar('\n');`。递归深度 = 位数 ≤ 32（`int`）。

#### 方法 C · 位运算 / 查表（b = 2, 8, 16 专用，O(1) 位数）

```c
void to_binary(unsigned x) {               /* 32 位二进制，高位在前 */
    for (int i = 31; i >= 0; i--)
        putchar(((x >> i) & 1u) ? '1' : '0');
    putchar('\n');
}

void to_octal(unsigned x) {                /* 32 位按 3 位一组：11 组 */
    for (int k = 30; k >= 0; k -= 3)
        putchar((char)('0' + ((x >> k) & 7u)));
    putchar('\n');
}

void to_hex(unsigned x) {
    static const char H[] = "0123456789ABCDEF";
    for (int i = 28; i >= 0; i -= 4)       /* 32 位 = 8 个十六进制位 */
        putchar(H[(x >> i) & 15u]);
    putchar('\n');
}
```

`putchar` 输出单个字符，别写成 `printf` 里忘了 `%c`。要整数形式输出可以直接 `printf("%X", x)`（大写）/`"%x"`（小写）。

#### 方法 D · 任意进制 → 十进制（Horner，反方向）

```c
#include <ctype.h>

long long to_decimal(const char *s, int b) {   /* 返回十进制值，s 以 '\0' 结尾 */
    long long v = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        int d;
        if (c >= '0' && c <= '9')      d = c - '0';
        else if (c >= 'A' && c <= 'F') d = c - 'A' + 10;
        else if (c >= 'a' && c <= 'f') d = c - 'a' + 10;
        else break;                            /* 非法字符停 */
        v = v * b + d;
    }
    return v;
}
```

输入 `"%s"` 读字符串，再调 `to_decimal`。超过 `long long` 的范围需要大数。

#### 坑

1. **0 要特判**，否则 `while (n > 0)` 一次不进，什么都不输出。
2. 负数：先输出 `-` 再处理绝对值。
3. `10` 以上字母大小写按题面（`A–F` 还是 `a–f`）。
4. 输入是 `%s` 的字符串，不是 `%d`（`1010` 作为二进制不能当十进制读）。
5. 大数（50 位以上）需 `char` 数组手算。
6. `putchar` 输出数字要加 `'0'`。

#### 变体自测

- `a` 进制转 `b` 进制（先转十进制再转，或用大数）。
- 8 位二进制补码转十进制。
- 统计 `n` 的二进制中 `1` 的个数（`while (x) { cnt += x & 1; x >>= 1; }` 或 `__builtin_popcount`）。
- 判断一个数是否回文进制。

---

### 第 11 题 · 幂运算 `a^b`

**定位**：暴力是 O(b)，快速幂把它降到 O(log b)。还有“结果模 m”这种必须边乘边取模的版本。

**题面**：输入 `a, b`（`b` 非负），输出 `a^b`；变形：输出 `a^b mod m`。

#### 方法 A · 普通循环（O(b)）

```c
long long power_loop(long long a, long long b) {
    long long r = 1;
    while (b-- > 0) r *= a;            /* 可能很快溢出 */
    return r;
}
```

`b` 到 10⁹ 就超时，只适合 `b` 很小或只求末几位。

#### 方法 B · 递归二分（O(log b)）

```text
a^b = (a^(b/2))^2        （b 偶）
a^b = a * (a^(b/2))^2    （b 奇）
```

```c
long long power_rec(long long a, long long b) {
    if (b == 0) return 1;
    long long h = power_rec(a, b / 2);
    return (b % 2 == 0) ? h * h : h * h * a;
}
```

`h` 只算一次，别写成 `power_rec(a, b/2) * power_rec(a, b/2)`，那样退化成 O(b)。

#### 方法 C · 迭代快速幂 + 取模（O(log b)，考场必备）

把 `b` 看成二进制：`a^b = a^(2^k1) · a^(2^k2) ……`。`a` 不断平方，`b` 不断右移，遇到最低位为 1 就把当前 `a` 乘进答案。

```c
long long mod_pow(long long a, long long b, long long m) {
    long long r = 1 % m;               /* m = 1 时答案是 0 */
    a %= m;
    if (a < 0) a += m;                 /* 负底数 */
    while (b > 0) {
        if (b & 1) r = r * a % m;      /* m <= 1e9 时 r*a < 1e18，不溢出 long long */
        a = a * a % m;
        b >>= 1;
    }
    return r;
}
```

不取模时把 `% m` 去掉即可，注意实际数值会溢出，只适用于小结果。

#### 方法 D · 递归快速幂（取模版）

```c
long long mod_pow_rec(long long a, long long b, long long m) {
    if (b == 0) return 1 % m;
    long long h = mod_pow_rec(a, b / 2, m);
    h = h * h % m;
    if (b & 1) h = h * a % m;
    return h;
}
```

调用：`printf("%lld\n", mod_pow(a, b, MOD));`。

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>

long long mod_pow(long long a, long long b, long long m);

int main(void) {
    long long a, b, m;
    if (scanf("%lld %lld %lld", &a, &b, &m) != 3) return 0;
    if (b < 0 || m <= 0) return 0;     /* 负数指数或非正模数防御 */
    printf("%lld\n", mod_pow(a, b, m));
    return 0;
}
```

#### 对照表

| 方法 | 时间 | 适用 |
|---|---|---|
| A 循环乘 | O(b) | b 很小 |
| B 递归二分 | O(log b) | 结果不取模且能装下 |
| C 迭代快速幂 | O(log b) | 通用、取模 |
| D 递归快速幂 | O(log b) | 写法另一种 |

#### 坑

1. **指数为 0**：任何非零数 `a^0 = 1`；`0^0` 一般约定为 1，按题面。
2. 指数别写 `while (b--)` 再取模，会算错循环次数。
3. 取模时 `r` 初值 `1 % m`；`m = 1` 时答案为 0。
4. 乘法溢出：`m` 接近 10⁹ 时 `r * a` 可达 10¹⁸，仍在 `long long` 内；若 `m` 到 10¹⁸ 需要 `__int128` 或龟速乘。
5. 负底数 `-2` 在取模前要归一到非负。
6. `b` 是非负整数；分数指数超出范围。

#### 变体自测

- 求 `a^b` 的末三位（即模 1000）。
- 求 `a^b mod (10^9+7)`。
- 求 `(a^b) mod p` 且 `b` 很大（费马小定理降幂，扩展）。
- 幂取模的“欧拉降幂”。

---

### 第 7 题 · 斐波那契 / 爬楼梯

**定位**：递归入门第一题，但**朴素递归是 O(2^n)**。必须能说出为什么慢（重复子问题）以及如何记忆化、迭代、矩阵加速。

**题面**：`F(0) = 0, F(1) = 1, F(n) = F(n-1) + F(n-2)`；输出 `F(n)`，或 `F(n) mod M`。爬楼梯：每次走 1 或 2 级，走 `n` 级的方法数 = `F(n+1)`。

#### 方法 A · 朴素递归（O(2^n)）

```c
long long fib_rec(int n) {
    if (n <= 1) return n;
    return fib_rec(n - 1) + fib_rec(n - 2);
}
```

```mermaid
flowchart TD
    F5["fib(5)"] --> F4["fib(4)"]
    F5 --> F3b["fib(3) ⚡重复"]
    F4 --> F3a["fib(3) ⚡重复"]
    F4 --> F2b["fib(2) ⚡重复"]
    F3a --> F2a["fib(2) ⚡重复"]
    F3a --> F1a["fib(1)"]
    F3b --> F2c["fib(2) ⚡重复"]
    F3b --> F1b["fib(1)"]

    style F3a fill:#ffe0e0,stroke:#d33
    style F3b fill:#ffe0e0,stroke:#d33
    style F2a fill:#fff3cd,stroke:#f0ad4e
    style F2b fill:#fff3cd,stroke:#f0ad4e
    style F2c fill:#fff3cd,stroke:#f0ad4e
```

`n = 40` 就调用约 3 亿次，超时。它价值在于展示“重复计算”：`fib(3)`、`fib(2)` 被算了很多遍。

#### 方法 B · 记忆化递归（O(n)）

开备忘录，算过的直接取。

```c
#include <string.h>

long long memo[100];

long long fib_memo(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];    /* 算过 */
    return memo[n] = fib_memo(n - 1) + fib_memo(n - 2);
}

/* 使用前：memset(memo, -1, sizeof(memo)); */
```

`memset(..., -1, ...)` 得到的是全 `0xFF`，对补码 `long long` 就是 -1。`n` 要小于数组长度；`n` 很大要改矩阵。

#### 方法 C · 迭代滚动（O(n)，空间 O(1)，首选）

只保留前两项。

```c
long long fib_iter(int n) {
    if (n <= 1) return n;
    long long a = 0, b = 1;               /* a = F(i-1), b = F(i) */
    for (int i = 2; i <= n; i++) {
        long long c = a + b;
        a = b;
        b = c;
    }
    return b;
}
```

取模版把 `a + b` 改成 `(a + b) % MOD`。`n = 10⁶` 也就一瞬。

#### 方法 D · 矩阵快速幂（O(log n)）

```text
[F(n+1)  F(n) ]   =  [1 1]^n
[F(n)    F(n-1)]     [1 0]
```

```c
typedef struct { long long m[2][2]; } Mat;
long long MOD;                            /* 题面给的模数，不取模设大 */

Mat mat_mul(Mat A, Mat B) {
    Mat C = {0};
    for (int i = 0; i < 2; i++)
        for (int k = 0; k < 2; k++)
            for (int j = 0; j < 2; j++)
                C.m[i][j] = (C.m[i][j] + A.m[i][k] * B.m[k][j]) % MOD;
    return C;
}

Mat mat_pow(Mat A, long long e) {
    Mat R = {{{1, 0}, {0, 1}}};           /* 单位矩阵 */
    while (e > 0) {
        if (e & 1) R = mat_mul(R, A);
        A = mat_mul(A, A);
        e >>= 1;
    }
    return R;
}

long long fib_matrix(long long n) {
    if (n == 0) return 0;
    Mat M = {{{1, 1}, {1, 0}}};
    Mat P = mat_pow(M, n);
    return P.m[0][1];                     /* 即 F(n) mod MOD */
}
```

`n` 到 `10^18` 也能算；代价是常数比迭代大，`n` 小的时候没必要。

#### 爬楼梯（同题变形）

```c
int climbStairs(int n) {                  /* 结果作 int 或取模按题面 */
    if (n <= 2) return n;
    long long a = 1, b = 2;               /* 1 级 1 种，2 级 2 种 */
    for (int i = 3; i <= n; i++) {
        long long c = a + b;
        a = b;
        b = c;
    }
    return (int)b;
}
```

第 `n` 级可以从 `n−1` 或 `n−2` 上来，所以 `dp[n] = dp[n−1] + dp[n−2]`，`dp[1] = 1, dp[2] = 2`，即 `dp[n] = F(n+1)`。

#### 对照表

| 方法 | 时间 | 空间 | 说明 |
|---|---|---|---|
| A 朴素递归 | O(2^n) | O(n) 栈 | 只用于讲递归 |
| B 记忆化 | O(n) | O(n) | 递归式 DP |
| C 迭代滚动 | O(n) | O(1) | **首选** |
| D 矩阵快速幂 | O(log n) | O(1) | `n` 极大 |
| 爬楼梯 | 同 C | O(1) | 边界 `n=1,2` |

#### 坑

1. `F(0) = 0, F(1) = 1`；有的题从 `F(1)=F(2)=1` 开始，先对一下样例。
2. 不取模时 `F(46)` 就渐近 `int` 上限，`F(93)` 超 `long long`；题面给了模数就一定取模。
3. `memo` 必须初始化成 -1，否则 0 值也被当成“算过”。
4. 记忆化数组开多大：看 `n` 的上界。
5. 爬楼梯从 1 级开始，别把 `dp[0]` 当答案。

#### 变体自测

- `F(n) mod 10007`，`n ≤ 10⁶`。
- `F(n) mod M`，`n ≤ 10¹⁸`（矩阵）。
- 爬楼梯，每步 1/2/3 级（三项递推）。
- 用递归求 `F(n)` 的调用次数（并解释指数增长）。
- 快速求 `F(2n)`、`F(2n+1)`（奇偶公式，扩展）。

---

## 阶段三 · 递归与分治（题 16 · 13 · 14 · 15 · 12 · 6）

> 递归题先写**终止条件**和**递归式**，再盯住有没有重复子问题。画不出调用树就先用小数据手算。

---

### 第 16 题 · 递归求数组和 / 最大值 / 反转

**定位**：同一件事的两种写法——循环用“下标推进”，递归用“规模缩小”。指针版把 `a[i]` 写成 `*p`，是下一阶段的热身。

**题面**：不用全局变量，用递归求 `a[0..n-1]` 的和、最大值，并把数组原地反转。

#### 方法 A · 循环版（参照组）

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN];

int sum_loop(int a[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += a[i];
    return s;
}

int max_loop(int a[], int n) {
    int mx = a[0];
    for (int i = 1; i < n; i++) if (a[i] > mx) mx = a[i];
    return mx;
}

void reverse_loop(int a[], int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}
```

#### 方法 B · 递归版（从“前 n 个”缩小到“前 n−1 个”）

```c
int sum_rec(int a[], int n) {
    if (n == 0) return 0;               /* 空数组和为 0 */
    return a[n - 1] + sum_rec(a, n - 1);
}

int max_rec(int a[], int n) {           /* 调用前保证 n >= 1 */
    if (n == 1) return a[0];
    int m = max_rec(a, n - 1);
    return (a[n - 1] > m) ? a[n - 1] : m;
}

void reverse_rec(int a[], int l, int r) {
    if (l >= r) return;                 /* 空区间或只剩一个 */
    int t = a[l]; a[l] = a[r]; a[r] = t;
    reverse_rec(a, l + 1, r - 1);
}
```

调用：`reverse_rec(a, 0, n - 1);`。**注意** `sum_rec` 的递归深度是 `n`；`n = 10⁵` 时可能爆栈（一般 8MB 栈、每帧几十字节，约 10⁵ 帧危险）。大题用 `n` 较大就改循环或指针尾递归。

#### 方法 C · 指针版（递归 + 指针）

```c
int sum_ptr(int *p, int n) {
    if (n == 0) return 0;
    return *p + sum_ptr(p + 1, n - 1);
}

int max_ptr(int *p, int n) {
    if (n == 1) return *p;
    int m = max_ptr(p + 1, n - 1);
    return (*p > m) ? *p : m;
}

void reverse_ptr(int *l, int *r) {      /* l, r 指向首尾元素 */
    if (l >= r) return;
    int t = *l; *l = *r; *r = t;
    reverse_ptr(l + 1, r - 1);
}

/* 调用：reverse_ptr(a, a + n - 1); */
```

`p + 1` 是指针加法，等价于 `&p[1]`；`l >= r` 比较的是地址。

#### 尾递归写法（部分编译器会优化成循环）

```c
int sum_tail(int a[], int n, int acc) {
    if (n == 0) return acc;
    return sum_tail(a, n - 1, acc + a[n - 1]);
}
```

C 标准不保证尾调用优化，但很多 GCC `-O2` 会做；考试写“尾递归”是指把累加结果放参数里。

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>

int sum_rec(int a[], int n);
int max_rec(int a[], int n);
void reverse_rec(int a[], int l, int r);

int main(void) {
    int n, arr[1000];                   /* 演示用小数组，避免爆栈 */
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);

    printf("%d %d\n", sum_rec(arr, n), max_rec(arr, n));
    reverse_rec(arr, 0, n - 1);
    for (int i = 0; i < n; i++)
        printf("%d%c", arr[i], (i == n - 1) ? '\n' : ' ');
    return 0;
}
```

#### 对照表与坑

| 方法 | 思想 | 栈深度 | 适用 |
|---|---|---|---|
| 循环 | 下标推进 | O(1) | 大数组，首选 |
| 递归 | 规模缩小 | O(n) | 练递归 |
| 指针递归 | 地址推进 | O(n) | 链表、数组通用 |

1. **空数组**：`sum_rec(a, 0) = 0`，`max_rec` 要求 `n ≥ 1`。
2. **数组作为参数**会退化成指针，`sizeof` 拿不到长度，所以必须另传 `n`。
3. **递归段错误**：`n` 太大；PTA 上 10⁵ 级不递归。
4. 反转的终止条件是 `l >= r`，写 `l == r` 在偶数长度时会漏。
5. 递归中不要用静态变量存中间结果，多组数据会互相污染。

#### 变体自测

- 递归求数组平均值（先求和）。
- 递归求数组的**方差**。
- 递归实现字符串长度、数组求和（下一阶段）。
- 递归求 `a` 中偶数的个数。

---

### 第 13 题 · 汉诺塔

**定位**：递归树的典型例题。重点是三根柱子的角色轮换：`from → via → to`，先把上面 `n−1` 个挪到中间，再把最下面一个挪到目标，最后把 `n−1` 个挪到目标。

**题面**：三根柱 A（起始）、B（辅助）、C（目标），A 柱上从下到上有 `n` 个大小不一的盘。每次只能移动一个盘，且大盘不能压在小盘上。输出完成所需的**移动序列**（如 `A -> C`）及**最少步数**。

#### 方法 A · 递归（首选，代码最短）

```c
#include <stdio.h>

void hanoi(int n, char from, char via, char to) {
    if (n == 1) { printf("%c -> %c\n", from, to); return; }
    hanoi(n - 1, from, to, via);        /* ① 上面 n-1 个：from → 经 to → via */
    printf("%c -> %c\n", from, to);     /* ② 最大盘：from → to */
    hanoi(n - 1, via, from, to);        /* ③ 上面 n-1 个：via → 经 from → to */
}
```

```mermaid
flowchart TD
    H3["hanoi(3, A, B, C)"] --> H2_1["① hanoi(2, A, C, B)<br/>上面2个：A → B"]
    H3 --> M3["② 移动盘3: A → C"]
    H3 --> H2_2["③ hanoi(2, B, A, C)<br/>上面2个：B → C"]

    H2_1 --> M1a["A→C"]
    H2_1 --> M2a["A→B"]
    H2_1 --> M1b["C→B"]

    H2_2 --> M1c["B→A"]
    H2_2 --> M2b["B→C"]
    H2_2 --> M1d["A→C"]
```

为什么最少是 `2^n − 1`：把 `n−1` 个移到中间需 `T(n−1)`，最大盘一步，再移回来 `T(n−1)`，所以 `T(n) = 2T(n−1) + 1`，`T(1) = 1`，解为 `2^n − 1`。

```c
long long hanoi_moves(int n) {          /* n ≤ 62 时用，64 位 */
    long long t = 1;
    for (int i = 1; i <= n; i++) t *= 2;
    return t - 1;                       /* 2^n - 1 */
}
```

`n ≥ 64` 时 `2^64 − 1 = 18446744073709551615` 已超 `long long` 有符号上限，要用 `unsigned long long` 或大数。

#### 方法 B · 显式栈模拟（迭代，不占递归栈）

把自己的递归改写成手动压栈。压栈顺序与执行顺序相反。

```c
#include <stdio.h>

typedef struct { int n, from, via, to, is_move; } Frame;

void hanoi_iter(int n, int from, int via, int to) {
    Frame st[2 * 100 + 10];             /* n <= 100 够用 */
    int top = 0;
    st[top++] = (Frame){n, from, via, to, 0};

    while (top > 0) {
        Frame f = st[--top];
        if (f.is_move) {                /* 只有移动这一步才打印 */
            printf("%d -> %d\n", f.from, f.to);
            continue;
        }
        if (f.n <= 0) continue;

        st[top++] = (Frame){f.n - 1, f.via, f.from, f.to, 0};         /* ③ */
        st[top++] = (Frame){0, f.from, -1, f.to, 1};                  /* ② */
        st[top++] = (Frame){f.n - 1, f.from, f.to, f.via, 0};         /* ① */
    }
}
```

栈里每轮最多压 3 个，最多约 `2n` 个元素。这是所有“递归转迭代”的通用方法。

#### 方法 C · 小盘轮转法（二进制版迭代思路）

直接按步模拟：`n` 为奇数时小盘按 `A → C → B → A` 循环，偶数时按 `A → B → C → A`。其余步在另外两根柱之间做唯一合法的移动。

```c
#include <stdio.h>

void hanoi_cycle(int n) {               /* 柱编号 0,1,2 分别代表 A,B,C */
    int peg[3][70], sz[3] = {n, 0, 0};
    for (int i = 0; i < n; i++) peg[0][i] = n - i;   /* 顶在数组末尾 */
    int dir = (n % 2 == 1) ? 2 : 1;     /* 奇：A→C；偶：A→B */
    long long total = (1LL << n) - 1;   /* 演示限 n <= 62 */
    int pos = 0;                         /* 小盘当前所在柱 */

    for (long long step = 0; step < total; step++) {
        if (step % 2 == 0) {            /* 偶数步：移动小盘 */
            int to = (pos + dir) % 3;
            int d = peg[pos][--sz[pos]];
            peg[to][sz[to]++] = d;
            printf("%c -> %c\n", 'A' + pos, 'A' + to);
            pos = to;
        } else {                        /* 奇数步：另外两柱间唯一合法移动 */
            int a = -1, b = -1;
            for (int k = 0; k < 3; k++)
                if (k != pos) { if (a < 0) a = k; else b = k; }
            int ta = sz[a] ? peg[a][sz[a] - 1] : 999;
            int tb = sz[b] ? peg[b][sz[b] - 1] : 999;
            if (ta < tb) {              /* a 顶更小 → 移到 b */
                peg[b][sz[b]++] = peg[a][--sz[a]];
                printf("%c -> %c\n", 'A' + a, 'A' + b);
            } else {
                peg[a][sz[a]++] = peg[b][--sz[b]];
                printf("%c -> %c\n", 'A' + b, 'A' + a);
            }
        }
    }
}
```

不用递归，但每步都要找两柱顶盘，常数大；适合“不能用递归”的场合。注意 `999` 只是比任何盘都大的哨兵。

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>

void hanoi(int n, char from, char via, char to);

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    if (n > 25) { printf("too many moves\n"); return 0; }  /* 演示限步数 */
    hanoi(n, 'A', 'B', 'C');
    printf("Total: %lld\n", (1LL << n) - 1);
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 说明 |
|---|---|---|---|
| A 递归 | O(2^n) | O(n) 栈 | 首选 |
| B 显式栈 | O(2^n) | O(n) | 无递归 |
| C 轮转法 | O(2^n) | O(n) | 纯迭代 |

1. 递归里三行顺序不能乱：**第一步的 `(to, via)` 交换**最容易写错。
2. `n = 0` 不输出；`n = 1` 只需一步。
3. 步数 `2^n − 1`：`n ≥ 63` 超出有符号 `long long`；题目给大 `n` 多半只求步数（可用 `2^n − 1` 的大数或模）。
4. 输出格式：箭头两边有没有空格、是字母还是数字、是否要求第几步编号，照题面。
5. 递归深度为 `n`，`n` 稍大就栈溢出（但实际上 `n > 25` 时输出本身已是天文数字）。

#### 变体自测

- 只输出步数 `2^n − 1`（`n ≤ 10^9`，按模或大数）。
- 一次只能移到相邻柱（Hanoi 变体，步数 `3^n − 1`）。
- 把最大盘移到中间再恢复。
- 输出第 `k` 步移动的是哪个盘（可递归定位）。

---

### 第 14 题 · 全排列生成

**定位**：回溯法入手题。核心是**做选择 → 递归 → 撤销选择**。要能处理重复元素和“第 k 个排列”。

**题面**：输入 `n` 个互不相同的数（或 `1..n`），按字典序输出所有排列，每行一个。

#### 方法 A · 递归交换法（原地，代码短）

第 `k` 位依次与后面的每个位置交换，然后递归处理 `k+1`。

```c
#include <stdio.h>
#define MAXN 10

int a[MAXN], n;

void perm_swap(int k) {
    if (k == n) {
        for (int i = 0; i < n; i++)
            printf("%d%c", a[i], (i == n - 1) ? '\n' : ' ');
        return;
    }
    for (int i = k; i < n; i++) {
        int t = a[k]; a[k] = a[i]; a[i] = t;
        perm_swap(k + 1);
        t = a[k]; a[k] = a[i]; a[i] = t;   /* 回溯：恢复现场 */
    }
}
```

若初始数组按升序，输出恰好是字典序。**有重复元素时**要先排序，并加去重：

```c
    for (int i = k; i < n; i++) {
        if (i > k && a[i] == a[k]) continue;   /* 相同值不重复选 */
        /* swap → 递归 → 恢复 */
    }
```

（这一行去重的前提是数组已升序。）

#### 方法 B · 递归 + 标记数组（used[]，天然字典序）

按值从小到大枚举，没被用过的就选。适合输入不是 `1..n` 时排序后使用。

```c
#include <stdio.h>
#include <string.h>
#define MAXN 10

int a[MAXN], path[MAXN], used[MAXN];
int n, depth;

void perm_used(void) {
    if (depth == n) {
        for (int i = 0; i < n; i++)
            printf("%d%c", path[i], (i == n - 1) ? '\n' : ' ');
        return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;  /* 去重 */
        used[i] = 1;
        path[depth++] = a[i];
        perm_used();
        depth--;                          /* 撤销 */
        used[i] = 0;
    }
}

/* 主程序：读入 a[0..n-1]，qsort 升序，memset(used,0,...)，depth=0；perm_used(); */
```

```mermaid
flowchart TD
    Root["path = []"] --> A1["选 1"]
    Root --> A2["选 2"]
    Root --> A3["选 3"]

    A1 --> B12["[1,2]"] --> C123["[1,2,3] ✓"]
    A1 --> B13["[1,3]"] --> C132["[1,3,2] ✓"]
    A2 --> B21["[2,1]"] --> C213["[2,1,3] ✓"]
    A2 --> B23["[2,3]"] --> C231["[2,3,1] ✓"]
    A3 --> B31["[3,1]"] --> C312["[3,1,2] ✓"]
    A3 --> B32["[3,2]"] --> C321["[3,2,1] ✓"]
```

去重条件 `a[i] == a[i-1] && !used[i-1]`：值相同的元素只按顺序用，前一个没用过就不许用这一个。

#### 方法 C · 字典序下一个排列（非递归，适合“第 k 个排列”）

```c
void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }

int next_permutation(int a[], int n) {   /* 没有下一个时返回 0 */
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;  /* 找最右的“上升点” */
    if (i < 0) return 0;                      /* 已是最大排列 */
    int j = n - 1;
    while (a[j] <= a[i]) j--;                 /* 右侧找第一个比 a[i] 大的 */
    swap(&a[i], &a[j]);
    for (int l = i + 1, r = n - 1; l < r; l++, r--) swap(&a[l], &a[r]); /* 升序化后缀 */
    return 1;
}
```

用法：先 `qsort` 升序，然后 `do { 输出 } while (next_permutation(a, n));`。**要求初始升序**。求第 k 个排列时循环 `k−1` 次即可（`n` 大要用阶乘进制/康托展开）。

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define MAXN 10

int a[MAXN], path[MAXN], used[MAXN], n, depth;

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

void perm_used(void);

int main(void) {
    if (scanf("%d", &n) != 1 || n > MAXN) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp_int);      /* 字典序前提 */
    depth = 0;
    memset(used, 0, sizeof(used));
    perm_used();
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 特点 |
|---|---|---|---|
| A 交换法 | O(n·n!) | O(n) 栈 | 原地、代码短 |
| B 标记法 | O(n·n!) | O(n) | 天然字典序，去重清晰 |
| C 下一个排列 | O(n) / 次 | O(1) | 适合第 k 个 |

1. `n` 最多到 10（`10!` 已 360 万），递归栈和输出量都在爆炸。
2. **回溯一定要撤销**：交换要换回、`used` 要清零、`depth` 要减。
3. 去重条件写错会把重复排列全输出。
4. `n = 1` 也输出一行。
5. 输出格式：空格分隔还是每行一个？有没有前置序号？
6. 若题目要求“逆字典序”，可以先升序生成再逆序存，或调整比较方向。

#### 变体自测

- 有重复元素（如 `1 1 2`）去重全排列。
- 输出第 k 个字典序排列（`k ≤ 10^9`）。
- 全排列中“下一个排列”实现（LeetCode 31）。
- 字符串的全排列。

---

### 第 15 题 · 组合数计算 `C(n, k)`

**定位**：杨辉三角的“只取一个位置”。四种角度：递归定义、二维递推、一维滚动、乘法公式。要会判断结果是否溢出。

**题面**：输入 `n, k`（`0 ≤ k ≤ n ≤ 60`），输出 `C(n, k)`；变形：`C(n, k) mod 1000000007`。

#### 方法 A · 递归公式（会指数重复，必须记忆化）

```text
C(n, k) = C(n-1, k-1) + C(n-1, k)
C(n, 0) = C(n, n) = 1
```

```c
long long comb_rec(int n, int k) {
    if (k == 0 || k == n) return 1;
    return comb_rec(n - 1, k - 1) + comb_rec(n - 1, k);
}
```

不加优化是 O(2^n) 级调用，`n = 30` 就慢。加上二维备忘录才是 O(nk)。

#### 方法 B · 二维数组递推（O(nk)，与杨辉三角同构）

```c
#include <stdio.h>

long long C[61][61];

long long comb_dp(int n, int k) {
    for (int i = 0; i <= n; i++) {
        C[i][0] = C[i][i] = 1;
        for (int j = 1; j < i; j++)
            C[i][j] = C[i - 1][j - 1] + C[i - 1][j];
    }
    return C[n][k];
}
```

只算到目标行也可；`n = 60` 时 `C(60,30) ≈ 1.18 × 10¹⁷`，仍在 `long long`（9.22 × 10¹⁸）之内。

#### 方法 C · 一维滚动（O(k) 空间）

`C[i][j] = C[i-1][j-1] + C[i-1][j]`。只用一行时**从右往左**更新，避免用同一行的新值。

```c
long long comb_1d(int n, int k) {
    if (k > n - k) k = n - k;          /* C(n,k) = C(n,n-k)，少算 */
    long long c[61] = {0};
    c[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int j = (i < k ? i : k); j >= 1; j--)
            c[j] += c[j - 1];
    return c[k];
}
```

内层 `j` 从大到小是滚动数组的关键；从小到大就会用错“第 i 行”的值。

#### 方法 D · 乘法公式（O(k)，无需递推表）

```text
C(n, k) = n·(n-1)···(n-k+1) / k!
```

每步乘完立刻除，整数结果始终是整数。

```c
long long comb_formula(int n, int k) {
    if (k < 0 || k > n) return 0;
    if (k > n - k) k = n - k;
    long long r = 1;
    for (int i = 1; i <= k; i++)
        r = r * (n - i + 1) / i;      /* 先乘后除，且每步整除 */
    return r;
}
```

取模版不能直接除法（模下无逆元），需要 `MOD` 为素数且 `k < MOD` 时用逆元，或直接上二维 DP：

```c
long long comb_dp_mod(int n, int k) {
    if (k > n) return 0;
    long long c[1005] = {0};
    c[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int j = (i < k ? i : k); j >= 1; j--)
            c[j] = (c[j] + c[j - 1]) % 1000000007LL;
    return c[k];
}
```

#### 大 `n` 小 `k` 的取模公式（逆元）

```c
long long mod_pow(long long a, long long e, long long m) {
    long long r = 1 % m;
    while (e > 0) { if (e & 1) r = r * a % m; a = a * a % m; e >>= 1; }
    return r;
}

long long comb_mod_prime(long long n, long long k, long long p) { /* p 为素数，k < p */
    if (k < 0 || k > n) return 0;
    long long num = 1, den = 1;
    for (long long i = 1; i <= k; i++) {
        num = num * ((n - k + i) % p) % p;
        den = den * i % p;
    }
    return num * mod_pow(den, p - 2, p) % p;   /* 费马小定理 */
}
```

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>

long long comb_1d(int n, int k);

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    if (k < 0 || k > n) { printf("0\n"); return 0; }
    printf("%lld\n", comb_1d(n, k));
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 何时用 |
|---|---|---|---|
| A 递归定义 | O(2^n) | O(n) | 只讲定义，不实用 |
| B 二维 DP | O(nk) | O(nk) | 方法直观 |
| C 一维滚动 | O(nk) | O(k) | 推荐，空间小 |
| D 乘法公式 | O(k) | O(1) | 单个组合数，不取模 |
| 逆元公式 | O(k + log p) | O(1) | 大 `n` 取模，`p` 素数 |

1. **`k > n` 或 `k < 0` 返回 0**；题面可能约定输出 0 或非法。
2. 乘法公式“先乘后除”，中间乘积别溢出：`n ≤ 60` 时最坏 `r * (n-i+1)` 约 `1.18e17 × 60 = 7e18`，接近 `long long` 上限；保险用 `__int128` 或上 DP。
3. 取模下**不要用除法**；一定要用逆元，且模必须是素数（费马）或 `k!` 与模互素。
4. 一维滚动 `j` 必须倒序。
5. `C(n, k) = C(n, n-k)` 可以先用，减少循环。
6. `C(60,30)` 不溢出；`C(70,35)` 已超 `long long`，题面给 60 恰好是有意安排。

#### 变体自测

- 杨辉三角第 `n` 行。
- 组合数模 `1e9+7`，`n ≤ 10^9, k ≤ 10^5`。
- 多重集组合（隔板法）。
- 卡特兰数 `C(2n,n)/(n+1)`。

---

### 第 12 题 · 杨辉三角

**定位**：二维递推的模板题，也是组合数的三角形表示。考察数组下标的初始化和边界。

**题面**：输入行数 `n`，输出杨辉三角的前 `n` 行（第 `i` 行有 `i+1` 个数，一般从第 0 行 `1` 开始）。

#### 方法 A · 二维数组（最直白）

```c
#include <stdio.h>
#define MAXN 30

long long tri[MAXN][MAXN];

void yanghui_2d(int n) {
    for (int i = 0; i < n; i++) {
        tri[i][0] = tri[i][i] = 1;      /* 每行首尾都是 1 */
        for (int j = 1; j < i; j++)
            tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];
    }
}
```

C 语言变长数组 `long long tri[n][n]` 在 `n` 小、局部时也可用，但太大会爆栈，用全局定长安全。

#### 方法 B · 一维滚动（空间 O(n)）

第 `i` 行从第 `i−1` 行递推而来：从右往左 `c[j] += c[j-1]`。

```c
void yanghui_1d(int n) {
    long long c[MAXN] = {0};
    c[0] = 1;                            /* 第 0 行 */
    for (int i = 0; i < n; i++) {
        for (int j = 0; j <= i; j++)
            printf("%lld%c", c[j], (j == i) ? '\n' : ' ');
        for (int j = i + 1; j >= 1; j--)  /* 下一行 */
            c[j] += c[j - 1];
    }
}
```

`j = i + 1` 时 `c[i+1]` 原来为 0，自动得到 1。**更新必须倒序**，正序会用刚算好的值。

#### 方法 C · 组合数公式逐项算（不存数组）

第 `i` 行第 `j` 项 `C(i, j)`。用递推式 `C(i,j) = C(i,j-1) * (i-j+1) / j`。

```c
long long comb_row(int i, int j) {
    long long r = 1;
    for (int t = 1; t <= j; t++)
        r = r * (i - t + 1) / t;
    return r;
}
```

行内边算边打印也可以：

```c
void yanghui_formula(int n) {
    for (int i = 0; i < n; i++) {
        long long c = 1;
        for (int j = 0; j <= i; j++) {
            printf("%lld%c", c, (j == i) ? '\n' : ' ');
            c = c * (i - j) / (j + 1);   /* 从 C(i,j) 到 C(i,j+1) */
        }
    }
}
```

#### 取模版

```c
#define MOD 1000000007LL
void yanghui_mod(int n) {
    long long c[MAXN] = {0};
    c[0] = 1;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j <= i; j++)
            printf("%lld%c", c[j], (j == i) ? '\n' : ' ');
        for (int j = i + 1; j >= 1; j--)
            c[j] = (c[j] + c[j - 1]) % MOD;
    }
}
```

#### 完整程序

```c
#include <stdio.h>
#define MAXN 30

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    if (n > MAXN) n = MAXN;

    long long c[MAXN] = {0};
    c[0] = 1;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j <= i; j++)
            printf("%lld%c", c[j], (j == i) ? '\n' : ' ');
        for (int j = i + 1; j >= 1; j--)
            c[j] += c[j - 1];
    }
    return 0;
}
```

#### 对照表与坑

| 方法 | 空间 | 说明 |
|---|---|---|
| 二维数组 | O(n²) | 直观，方便取某一行任一项 |
| 一维滚动 | O(n) | 推荐 |
| 组合公式 | O(1) | 只求单个值 |
| 取模 | O(n) | `n` 大时必加 |

1. 行号从 0 还是 1：从 0 开始 `n` 行是 `1` 到 `n` 个数；有些题输出前 `n` 行从 `1,1` 开始。
2. 一维滚动更新倒序；否则用到“新行”的值。
3. 输出是空格分隔还是居中对齐，样例说话。
4. `n = 25` 时 `C(24,12) = 2,704,156`，还小；`n = 30` 已到亿万级，注意 `long long`。
5. 二维数组开全局，别在 `main` 里 `long long a[1000][1000]` = 8MB 栈爆。

#### 变体自测

- 输出第 `n` 行（单行）。
- 杨辉三角每行求和（= `2^n`）。
- 杨辉三角模 `m`。
- 求 `C(n, k)`（用第 `n` 行第 `k` 项）。

---

### 第 6 题 · 数组循环左移

**定位**：移动数组最考“原地、不额外开数组”。三次翻转是标准答案；辅助数组是最容易写对的。顺带练边界：`k` 可能大于 `n`、可能为 0。

**题面**：把长度为 `n` 的数组循环左移 `k` 位（`k` 可大于 `n`），输出结果。

#### 方法 A · 逐位左移（O(nk)，最直观）

执行 `k` 轮：每轮把第一个元素拿出来，其余左移一格，放回末尾。

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN];

void left_one(int a[], int n) {
    int first = a[0];
    for (int i = 0; i + 1 < n; i++) a[i] = a[i + 1];
    a[n - 1] = first;
}

void rotate_naive(int a[], int n, int k) {
    if (n <= 0) return;
    k %= n;
    for (int i = 0; i < k; i++) left_one(a, n);
}
```

`n` 大、`k` 大时超时；只用来理解。

#### 方法 B · 三次翻转（O(n)，原地，必背）

左移 `k` 位 = 把前 `k` 个与后 `n−k` 个**交换位置**。做法：前段翻转、后段翻转、整体翻转。

```mermaid
flowchart TD
    S0["原数组 (k = 2)<br/>[ 1  2 | 3  4  5 ]"]
    -->|"① 翻转前 k 个 [0, k-1]"| S1["[ 2  1 | 3  4  5 ]"]
    -->|"② 翻转后 n-k 个 [k, n-1]"| S2["[ 2  1 | 5  4  3 ]"]
    -->|"③ 整体翻转 [0, n-1]"| S3["[ 3  4  5  1  2 ]"]
```

```c
void reverse_seg(int a[], int l, int r) {
    while (l < r) {
        int t = a[l]; a[l] = a[r]; a[r] = t;
        l++; r--;
    }
}

void rotate_3rev(int a[], int n, int k) {
    if (n <= 0) return;
    k %= n;                          /* 防 k 大于 n */
    if (k == 0) return;
    reverse_seg(a, 0, k - 1);        /* 前 k 个翻转 */
    reverse_seg(a, k, n - 1);        /* 后 n-k 个翻转 */
    reverse_seg(a, 0, n - 1);        /* 整体翻转 */
}
```

#### 方法 C · 辅助数组（O(n) 时间 O(n) 空间，最不容易错）

```c
int b[MAXN];

void rotate_aux(int a[], int n, int k) {
    if (n <= 0) return;
    k %= n;
    for (int i = 0; i < n; i++) b[i] = a[(i + k) % n];
    for (int i = 0; i < n; i++) a[i] = b[i];
}
```

#### 方法 D · 按最大公约数分组轮换（O(n)，原地，常数更小）

每轮只换 `n/gcd(n,k)` 个位置，共 `gcd(n,k)` 轮。以 `n=5, k=2` 为例，`gcd=1`：位置按 `0 → 2 → 4 → 1 → 3 → 0` 轮换。

```c
int gcd_int(int x, int y) { return y == 0 ? x : gcd_int(y, x % y); }

void rotate_gcd(int a[], int n, int k) {
    if (n <= 0) return;
    k %= n;
    if (k == 0) return;
    int g = gcd_int(n, k);
    for (int start = 0; start < g; start++) {
        int tmp = a[start];
        int i = start;
        for (;;) {
            int next = (i + k) % n;
            if (next == start) break;
            a[i] = a[next];
            i = next;
        }
        a[i] = tmp;
    }
}
```

#### 完整程序（三次翻转）

```c
#include <stdio.h>
#define MAXN 100005

int a[MAXN];

void reverse_seg(int a[], int l, int r) {
    while (l < r) {
        int t = a[l]; a[l] = a[r]; a[r] = t;
        l++; r--;
    }
}

void rotate_3rev(int a[], int n, int k) {
    if (n <= 0) return;
    k %= n;
    if (k == 0) return;
    reverse_seg(a, 0, k - 1);
    reverse_seg(a, k, n - 1);
    reverse_seg(a, 0, n - 1);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    rotate_3rev(a, n, k);
    for (int i = 0; i < n; i++)
        printf("%d%c", a[i], (i == n - 1) ? '\n' : ' ');
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 说明 |
|---|---|---|---|
| A 逐位 | O(nk) | O(1) | 只适合小数据 |
| B 三次翻转 | O(n) | O(1) | **首选**，逆序操作巧 |
| C 辅助数组 | O(n) | O(n) | 最容易写对 |
| D 分组轮换 | O(n) | O(1) | 常数最优，边界繁琐 |

1. **`k %= n`**：`k = 10`、`n = 5` 时不移或移 0 位，必须先取模。
2. `n = 0` 或 `k = 0` 直接返回。
3. 反转区间：`[0, k−1]` 与 `[k, n−1]`，下标不能写成 `[0, k]`。
4. 右移 `k` 位 = 左移 `n − k` 位；但三次翻转的顺序是：先整体、再前 `n−k`、再后 `k`（或按下标自己推）。
5. 输出是移位后的**整个数组**还是只输出前几位，读题。
6. 辅助数组注意每次多用重置。

#### 变体自测

- 右移 `k` 位。
- 数组区间逆序 `[l, r]`（第 6 题的基础）。
- 将数组按奇偶重排（奇数在前偶数在后）。
- 二维矩阵顺时针旋转 90°（转置 + 翻转）。
- 字符串左移（同一套翻转逻辑）。

---

## 阶段四 · 字符串与指针（题 18 · 19 · 20 · 21 · 22 · 23）

> 字符串的三条铁律：**以 `'\0'` 结尾、数组要留出末尾那一格、初始化要写 `= {0}` 或 `= ""`**。本章所有函数都假设目标缓冲区足够大。

---

### 第 18 题 · 字符串长度 / 拷贝 / 连接 / 比较

**定位**：C 语言字符串的四件套。标准库 `strlen / strcpy / strcat / strcmp` 已经提供，但机试常要求**手写**，考的是循环终止条件和对 `'\0'` 的处理。

**题面**：不用 `string.h` 的四个函数，手写：
- `my_strlen(s)`：长度（不含 `'\0'`）
- `my_strcpy(dst, src)`：把 `src` 拷到 `dst`
- `my_strcat(dst, src)`：把 `src` 接到 `dst` 末尾
- `my_strcmp(a, b)`：`a < b` 返回负数，相等返回 0，`a > b` 返回正数

#### 方法 A · 数组下标法

```c
#include <stdio.h>

int my_strlen_arr(const char s[]) {
    int i = 0;
    while (s[i] != '\0') i++;              /* 看的是结尾 0，不是长度 */
    return i;
}

void my_strcpy_arr(char dst[], const char src[]) {
    int i = 0;
    while ((dst[i] = src[i]) != '\0') i++; /* 赋值结果当条件，连同 '\0' 一起拷 */
}

void my_strcat_arr(char dst[], const char src[]) {
    int i = 0, j = 0;
    while (dst[i] != '\0') i++;            /* 先走到 dst 的末尾 */
    while ((dst[i++] = src[j++]) != '\0')  /* 再把 src（含 '\0'）追加 */
        ;
}

int my_strcmp_arr(const char a[], const char b[]) {
    int i = 0;
    while (a[i] != '\0' && a[i] == b[i]) i++;
    return (unsigned char)a[i] - (unsigned char)b[i];
}
```

#### 方法 B · 指针移动法（写起来更短）

用“移动的指针”代替下标变量。

```c
int my_strlen_ptr(const char *s) {
    const char *p = s;
    while (*p != '\0') p++;
    return (int)(p - s);                   /* 两个指针相减 = 元素个数 */
}

char *my_strcpy_ptr(char *dst, const char *src) {
    char *r = dst;                         /* 留一份原首地址用于返回 */
    while ((*dst++ = *src++) != '\0')
        ;
    return r;                              /* 和标准 strcpy 行为一致 */
}

char *my_strcat_ptr(char *dst, const char *src) {
    char *r = dst;
    while (*dst != '\0') dst++;            /* 先到末尾 */
    while ((*dst++ = *src++) != '\0')
        ;
    return r;
}

int my_strcmp_ptr(const char *a, const char *b) {
    while (*a != '\0' && *a == *b) { a++; b++; }
    return (unsigned char)*a - (unsigned char)*b;
}
```

自增 `*dst++` 的优先级：`++` 后置，先取 `*dst` 用，再让 `dst` 前进。`(*dst)++` 是另一个意思（改的是字符本身）。

#### 方法 C · 递归法

```c
int my_strlen_rec(const char *s) {
    return (*s == '\0') ? 0 : 1 + my_strlen_rec(s + 1);
}

void my_strcpy_rec(char *dst, const char *src) {
    *dst = *src;
    if (*src != '\0') my_strcpy_rec(dst + 1, src + 1);
}

int my_strcmp_rec(const char *a, const char *b) {
    if (*a != *b) return (unsigned char)*a - (unsigned char)*b;
    if (*a == '\0') return 0;
    return my_strcmp_rec(a + 1, b + 1);
}
```

递归长度在字符串很长时会爆栈（10⁵ 级危险），只是展示思路。

#### 用标准库（工程里直接用）

```c
#include <string.h>
/* strlen(s), strcpy(dst, src), strcat(dst, src), strcmp(a, b) 行为与上面一致 */
```

变体：`strncpy(dst, src, n)` 不保证补 `'\0'`；`snprintf(buf, sizeof(buf), "%s%s", a, b)` 更安全。

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>

int my_strlen_ptr(const char *s);
char *my_strcpy_ptr(char *dst, const char *src);
char *my_strcat_ptr(char *dst, const char *src);
int my_strcmp_ptr(const char *a, const char *b);

int main(void) {
    char a[128], b[128], buf[256];
    if (scanf("%127s %127s", a, b) != 2) return 0;

    printf("%d\n", my_strlen_ptr(a));
    my_strcpy_ptr(buf, a);
    my_strcat_ptr(buf, b);
    printf("%s\n", buf);
    printf("%d\n", my_strcmp_ptr(a, b));
    return 0;
}
```

`%127s` 限宽，防止输入太长溢出 `a`。

#### 对照表与坑

| 方法 | 特点 | 注意 |
|---|---|---|
| 下标法 | 最直观 | 循环变量是下标 |
| 指针法 | 代码短，工程风格 | 保存首地址以便返回 |
| 递归法 | 展示“规模缩小” | 长串可能爆栈 |
| 标准库 | 不用重写 | 包含 `string.h` |

1. **拷贝后必须有 `'\0'`**：手工写 `for (i=0; i<n; i++) dst[i]=src[i];` 忘了结尾，后面全是乱码。
2. **`dst` 容量**：至少 `strlen(src) + 1`；`strcat` 的容量是两者之和再加 1。
3. `strcmp` 依次比较字符，不是比长度。
4. 返回差值要用 `unsigned char` 转换，否则中文/高位字符可能得到负值。
5. `char s[] = "abc"` 容量 4，`char *s = "abc"` 指向常量区，**不能改**。
6. 局部 `char buf[100];` 未初始化时有垃圾，拼接前要先 `buf[0] = '\0'`。
7. 读入：纯词用 `%s`（遇空格停），整行用 `fgets`。

#### 变体自测

- 手写 `strncpy` / `strncat` / `strncmp`。
- 字符串转整数（`atoi`）与整数转字符串。
- 在长串中找子串（下一题）。
- 计算两个字符串的最长公共前缀。

---

### 第 19 题 · 字符串反转 / 回文判断

**定位**：双指针的第一道字符串题。原地反转只换 `strlen(s)/2` 次；回文就是“首尾配对看是否相同”。

**题面**：输入一行字符串，输出反转后的字符串，并判断是否回文。

#### 方法 A · 双指针原地反转（O(n), O(1)）

```c
#include <stdio.h>
#include <string.h>
#define MAXL 100005

char s[MAXL];

void reverse_2p(char s[]) {
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) {
        char t = s[l]; s[l] = s[r]; s[r] = t;
        l++; r--;
    }
}

int is_pal_2p(const char s[]) {
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) {
        if (s[l] != s[r]) return 0;
        l++; r--;
    }
    return 1;
}
```

`strlen` 返回 `size_t`（无符号），减 1 后直接赋给 `int` 要强制转换；空串时 `strlen = 0`，`r = -1`，循环不进入，没问题。

#### 方法 B · 辅助数组

不破坏原串：先拷一份，再原地反转，或反过来输出。

```c
void reverse_aux(const char s[], char out[]) {
    int n = (int)strlen(s);
    for (int i = 0; i < n; i++) out[i] = s[n - 1 - i];
    out[n] = '\0';                          /* 手动补结束符 */
}

int is_pal_aux(const char s[]) {
    int n = (int)strlen(s);
    for (int i = 0; i < n / 2; i++)
        if (s[i] != s[n - 1 - i]) return 0;
    return 1;
}
```

#### 方法 C · 递归首尾

```c
int is_pal_rec(const char *s, int l, int r) {
    if (l >= r) return 1;                   /* 空或只剩一个：是回文 */
    if (s[l] != s[r]) return 0;
    return is_pal_rec(s, l + 1, r - 1);
}

void print_rev_rec(const char *s) {          /* 递归倒序输出，不改原串 */
    if (*s == '\0') return;
    print_rev_rec(s + 1);
    putchar(*s);
}
```

#### 方法 D · 忽略大小写和标点的回文（PTA/LeetCode 常考）

只比较字母和数字，统一转小写。`tolower` 要 `<ctype.h>`，参数先转 `unsigned char`。

```c
#include <ctype.h>

int is_pal_ignore(const char *s) {
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return 0;
        l++; r--;
    }
    return 1;
}
```

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>
#include <string.h>

void reverse_2p(char s[]);
int is_pal_2p(const char s[]);

int main(void) {
    char s[1005];
    if (fgets(s, sizeof(s), stdin) == NULL) return 0;

    size_t len = strlen(s);
    if (len > 0 && s[len - 1] == '\n') s[len - 1] = '\0';   /* 去掉换行 */
    if (len > 1 && s[len - 2] == '\r') s[len - 2] = '\0';   /* Windows 行尾 */

    int pal = is_pal_2p(s);
    reverse_2p(s);
    printf("%s\n", s);
    printf("%s\n", pal ? "Yes" : "No");
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 特点 |
|---|---|---|---|
| A 双指针 | O(n) | O(1) | 原地反转 + 判断 |
| B 辅助数组 | O(n) | O(n) | 保留原串 |
| C 递归 | O(n) | O(n) 栈 | 可顺带倒序输出 |
| D 过滤版 | O(n) | O(1) | 忽略大小写/标点 |

1. 首尾下标：`r = strlen(s) - 1`，写成 `strlen(s)` 会越界访问 `'\0'` 之后。
2. `fgets` 会保留 `'\n'`，判断回文前必须去掉，否则末尾的换行参与比较。
3. 回文**长度奇偶都行**，循环条件用 `l < r`，不要 `l != r`。
4. 辅助数组要补 `'\0'`。
5. 改变原串后如果想同时输出原串和反转串，先备份。
6. 空串 `""` 视为回文；`"a"` 也是。

#### 变体自测

- 只反转字符串中的字母（LeetCode 917）。
- 反转字符串中的每个单词（下一题）。
- 判断同构字符串 / 字母异位词（排序或计数）。
- 最长回文子串（中心扩展 O(n²) 或 Manacher）。

---

### 第 20 题 · 子串查找

**定位**：从 O(nm) 的朴素匹配走到 O(n+m) 的 KMP。KMP 的 `next/pi` 数组是期末高频考点。

**题面**：在文本串 `t` 中查找模式串 `p` 第一次出现的位置（下标从 0 起），没有返回 `-1`。

#### 方法 A · 朴素双重循环（O(nm) 最坏）

对每个起点 `i`，逐位比较 `t[i+j]` 与 `p[j]`。

```c
#include <stdio.h>
#include <string.h>

int strstr_naive(const char *t, const char *p) {
    int n = (int)strlen(t), m = (int)strlen(p);
    if (m == 0) return 0;                   /* 空模式：按常见约定返回 0 */
    for (int i = 0; i + m <= n; i++) {      /* i <= n - m 也可 */
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) return i;
    }
    return -1;
}
```

#### 方法 B · 首字符优化（仍是 O(nm)，常数小）

先用 `t[i] == p[0]` 过滤绝大多数起点，再比剩余字符。

```c
int strstr_firstchar(const char *t, const char *p) {
    int n = (int)strlen(t), m = (int)strlen(p);
    if (m == 0) return 0;
    if (m > n) return -1;
    for (int i = 0; i + m <= n; i++) {
        if (t[i] != p[0]) continue;         /* 首字符不对直接跳过 */
        int j = 1;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) return i;
    }
    return -1;
}
```

#### 方法 C · KMP（O(n + m)）

先求前缀函数 `pi[i]`（模式 `p[0..i]` 的最长相等真前后缀长度），失配时用 `pi` 让模式右滑，文本指针不回退。

```c
#define MAXL 100005

void build_pi(const char *p, int pi[]) {
    int m = (int)strlen(p);
    pi[0] = 0;
    for (int i = 1, k = 0; i < m; i++) {    /* k = 当前已匹配的前缀长度 */
        while (k > 0 && p[i] != p[k]) k = pi[k - 1];
        if (p[i] == p[k]) k++;
        pi[i] = k;
    }
}

int strstr_kmp(const char *t, const char *p) {
    int n = (int)strlen(t), m = (int)strlen(p);
    if (m == 0) return 0;
    if (m > n) return -1;

    int pi[MAXL];                            /* 栈上 400KB，m 大时改全局 */
    build_pi(p, pi);

    for (int i = 0, k = 0; i < n; i++) {
        while (k > 0 && t[i] != p[k]) k = pi[k - 1];
        if (t[i] == p[k]) k++;
        if (k == m) return i - m + 1;        /* 首次匹配 */
    }
    return -1;
}
```

要输出**所有**匹配位置，把 `return i - m + 1;` 换成记录 `i - m + 1` 然后 `k = pi[k - 1];` 继续。

#### 前缀函数怎么理解

```text
p = "ababaca"
pi = [0, 0, 1, 2, 3, 0, 1]
```

```mermaid
flowchart LR
    subgraph Match["模式串 p = ababaca"]
        direction LR
        p0["0: a<br/>pi=0"] --- p1["1: b<br/>pi=0"] --- p2["2: a<br/>pi=1"] --- p3["3: b<br/>pi=2"] --- p4["4: a<br/>pi=3"] --- p5["5: c<br/>pi=0"] --- p6["6: a<br/>pi=1"]
    end
    p5 -.->|"index 5 失配<br/>查 pi[4]=3 → 跳到 3"| p3
```

`pi[4] = 3` 表示 `"ababa"` 的最长相等前后缀是 `"aba"`（长度 3）。文本读到 `"ababac"` 与模式 `"ababaca"` 在第 6 位失配时，`"ababa"` 的后缀 `"aba"` 就是模式前缀 `"aba"`，模式直接跳到 `k = 3` 继续比，而不是回到 0。

#### 方法 D · 标准库 `strstr`

```c
#include <string.h>
char *hit = strstr(t, p);                    /* 找不到返回 NULL */
int pos = hit ? (int)(hit - t) : -1;
```

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>
#include <string.h>
#define MAXL 100005

int pi[MAXL];

void build_pi(const char *p, int pi[]);
int strstr_kmp(const char *t, const char *p);

int main(void) {
    char t[MAXL], p[MAXL];
    if (scanf("%100000s %100000s", t, p) != 2) return 0;
    printf("%d\n", strstr_kmp(t, p));
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 适用 |
|---|---|---|---|
| A 朴素 | O(nm) | O(1) | 短串、教学 |
| B 首字符优化 | O(nm) | O(1) | 一般能过 |
| C KMP | O(n+m) | O(m) | 长串、期末大题 |
| D `strstr` | 库实现 | - | 允许用库 |

1. **空模式串**：`m == 0` 时要单独约定（返回 0 或 -1 看题）。
2. 循环条件 `i + m <= n` 而不是 `i < n`（否则访问越界）。
3. KMP 的 `pi` 数组是**模式串**的，不是文本的。
4. `while` 里的 `k = pi[k - 1]` 不是 `k--`；`k` 可以是 0。
5. `build_pi` 里 `pi[0] = 0`，`k` 从 0 开始。
6. 要输出**所有**出现位置、是否重叠、位置从 1 还是 0 开始，看清题。
7. 求 `next` 数组的题（某些教材下标从 1）和这里的 `pi` 差一位，别混用。

#### 变体自测

- 输出所有匹配位置（允许重叠）。
- 统计子串出现次数。
- 求模式串首次出现位置（KMP），以及 `next` 数组。
- 判断 `t` 是否是 `p` 重复若干次得到的（KMP 周期：`n % (n - pi[n-1]) == 0`）。
- 最长公共前后缀。

---

> **同型题 20-2、20-3**：以下两题与原题同属「子串查找」考点，继续放在第 20 题下，不另占新编号。20-2 侧重多模式首次匹配，20-3 补上含空格文本的输入边界；解法用 KMP、Z 函数与双模哈希。

#### 同型题 20-2 · 字符串匹配算法比较（PTA 原索引 146）

**定位**：多模式串的首次出现位置；用同一主串反复匹配，练 KMP、Z 函数与哈希三种线性思路。

**题面**：给定由英文字母组成的字符串 `string` 和 `pattern`，求 `pattern` 在 `string` 中第一次出现的位置，并输出从该位置到 `string` 末尾的子串；找不到输出 `Not Found`。数据 0 为小规模；数据 1～4 为随机数据，`string` 长 $10^5$、`pattern` 长依次为 $10,10^2,10^3,10^4$；数据 5、6 中 `string` 长 $10^6$、`pattern` 长 $10^5$，分别构造尾字符、首字符不匹配的情形。时间限制 400 ms，内存 64 MB。

输入第一行是 `string`（非空，长度不超过 $10^6$）；第二行是正整数 $n\le 10$；随后 $n$ 行每行一个非空 `pattern`（仅英文字母，长度不超过 $10^5$）。每个 `pattern` 输出一行：首次出现位置起的后缀，或 `Not Found`。

样例输入：
```
abcabcabcabcacabxy
3
abcabcacab
cabcabcd
abcabcabcabcacabxyz
```
样例输出：
```
abcabcacabxy
Not Found
Not Found
```

**核心思路**：
- 原页是**一个程序、多个模式串**，并不要求在程序里把几种算法都实现一遍；题名的“比较”主要体现在评测数据的性能区分。
- 数据 5、6 专门惩罚最坏 $O(nm)$ 的逐位暴力；对每个模式串独立做线性预处理，总扫描量才可控。
- 三种方法的共同目标：判断从每个起点 $i$ 出发能否匹配满 $m$ 位；差别在“失配后利用了多少已比较的信息”。

##### 方法 A · KMP（每模式 $O(n+m)$）

`fail[i]` 是 `pattern[0..i]` 最长相等真前后缀长度。主串指针不回退，失配时只把模式串指针沿失败链回退，因此每个字符均摊只看常数次。适合要求确定性线性时间的场合。

```c
#include <stdio.h>
#include <string.h>

#define MAXS 1000000
#define MAXP 100000

static char text[MAXS + 5], pat[MAXP + 5];
static int fail[MAXP + 5];

static void chomp(char *s)
{
    size_t n = strlen(s);
    while (n > 0 && (s[n - 1] == '\n' || s[n - 1] == '\r'))
        s[--n] = '\0';
}

/* KMP：返回首次出现的下标；主串与模式串都只向前扫描。 */
static int kmp_find(const char *s, int n, const char *t, int m)
{
    int i, k;

    if (m == 0) return 0;
    fail[0] = 0;
    for (i = 1; i < m; i++) {
        k = fail[i - 1];
        while (k > 0 && t[i] != t[k]) k = fail[k - 1];
        if (t[i] == t[k]) k++;
        fail[i] = k;
    }

    k = 0;
    for (i = 0; i < n; i++) {
        while (k > 0 && s[i] != t[k]) k = fail[k - 1];
        if (s[i] == t[k]) k++;
        if (k == m) return i - m + 1;
    }
    return -1;
}

int main(void)
{
    int q, i, m, pos;

    if (fgets(text, sizeof text, stdin) == NULL) return 0;
    chomp(text);
    if (scanf("%d", &q) != 1) return 0;

    for (i = 0; i < q; i++) {
        if (scanf("%100000s", pat) != 1) break;
        m = (int)strlen(pat);
        pos = kmp_find(text, (int)strlen(text), pat, m);
        if (pos < 0) puts("Not Found");
        else puts(text + pos);
    }
    return 0;
}
```

##### 方法 B · Z 函数 / 扩展 KMP（每模式 $O(n+m)$）

把模式串、隔离符 `'\0'` 和主串拼成一个串，求 Z 数组：`z[k]` 是后缀 `joined[k..]` 与整个拼接串前缀的最长公共前缀长度。模式串起点 `k=m+1+i` 处若 `z[k] >= m`，就得到一次匹配。与 KMP 同阶，但把“前缀与后缀比较”显式化。

```c
#include <stdio.h>
#include <string.h>

#define MAXS 1000000
#define MAXP 100000

static char text[MAXS + 5], pat[MAXP + 5];
static char joined[MAXS + MAXP + 5];
static int z[MAXS + MAXP + 5];

static void chomp(char *s)
{
    size_t n = strlen(s);
    while (n > 0 && (s[n - 1] == '\n' || s[n - 1] == '\r'))
        s[--n] = '\0';
}

/* 拼接 pat + '\0' + text，求扩展 KMP 的 z 数组，再找 z 值至少为 m 的位置。 */
static int z_find(const char *s, int n, const char *t, int m)
{
    int i, l = 0, r = 0, len;

    if (m == 0) return 0;
    if (m > n) return -1;
    memcpy(joined, t, (size_t)m);
    joined[m] = '\0';                       /* 输入不含 '\0'，可作隔离符 */
    memcpy(joined + m + 1, s, (size_t)n + 1);
    len = m + 1 + n;

    z[0] = len;
    for (i = 1; i < len; i++) {
        if (i < r) {
            int copy = z[i - l];
            z[i] = copy < r - i ? copy : r - i;
        } else {
            z[i] = 0;
        }
        while (i + z[i] < len && joined[z[i]] == joined[i + z[i]])
            z[i]++;
        if (i + z[i] > r) {
            l = i;
            r = i + z[i];
        }
    }

    for (i = 0; i + m <= n; i++)
        if (z[m + 1 + i] >= m) return i;
    return -1;
}

int main(void)
{
    int q, i, m, pos;

    if (fgets(text, sizeof text, stdin) == NULL) return 0;
    chomp(text);
    if (scanf("%d", &q) != 1) return 0;

    for (i = 0; i < q; i++) {
        if (scanf("%100000s", pat) != 1) break;
        m = (int)strlen(pat);
        pos = z_find(text, (int)strlen(text), pat, m);
        if (pos < 0) puts("Not Found");
        else puts(text + pos);
    }
    return 0;
}
```

##### 方法 C · 双模多项式哈希（预处理 $O(n)$，每模式期望 $O(m)$）

先算主串前缀哈希和幂，模式串哈希为 $H(t)$，区间哈希为 $H(s[l..r)) = pref[r]-pref[l]\cdot base^{r-l}$。两个约 $10^9$ 的模数同时相等才检查，并用 `memcmp` 逐字节验证，故不会把哈希碰撞当成真匹配；等串必同哈希，没有漏报。适合多次查询，不依赖字符相等时的失配跳转。

```c
#include <stdio.h>
#include <string.h>

#define MAXS 1000000
#define MAXP 100000
#define MOD1 1000000007LL
#define MOD2 1000000009LL
#define BASE1 911382323LL
#define BASE2 972663749LL

static char text[MAXS + 5], pat[MAXP + 5];
static int pow1[MAXS + 1], pow2[MAXS + 1];
static int pref1[MAXS + 1], pref2[MAXS + 1];

static void chomp(char *s)
{
    size_t n = strlen(s);
    while (n > 0 && (s[n - 1] == '\n' || s[n - 1] == '\r'))
        s[--n] = '\0';
}

static void build_hash(const char *s, int n)
{
    int i;

    pow1[0] = pow2[0] = 1;
    pref1[0] = pref2[0] = 0;
    for (i = 0; i < n; i++) {
        int v = (unsigned char)s[i] + 1;
        pow1[i + 1] = (int)((long long)pow1[i] * BASE1 % MOD1);
        pow2[i + 1] = (int)((long long)pow2[i] * BASE2 % MOD2);
        pref1[i + 1] = (int)(((long long)pref1[i] * BASE1 + v) % MOD1);
        pref2[i + 1] = (int)(((long long)pref2[i] * BASE2 + v) % MOD2);
    }
}

/* 双模多项式哈希 + memcmp 验证：等长才比较，哈希相同后再逐字节确认。 */
static int hash_find(const char *s, int n, const char *t, int m)
{
    int i;
    long long hp1 = 0, hp2 = 0;

    if (m == 0) return 0;
    if (m > n) return -1;
    for (i = 0; i < m; i++) {
        long long v = (unsigned char)t[i] + 1;
        hp1 = (hp1 * BASE1 + v) % MOD1;
        hp2 = (hp2 * BASE2 + v) % MOD2;
    }
    for (i = 0; i + m <= n; i++) {
        long long h1 = (pref1[i + m] - (long long)pref1[i] * pow1[m]) % MOD1;
        long long h2 = (pref2[i + m] - (long long)pref2[i] * pow2[m]) % MOD2;
        if (h1 < 0) h1 += MOD1;
        if (h2 < 0) h2 += MOD2;
        if (h1 == hp1 && h2 == hp2 && memcmp(s + i, t, (size_t)m) == 0)
            return i;
    }
    return -1;
}

int main(void)
{
    int q, i, m, pos;

    if (fgets(text, sizeof text, stdin) == NULL) return 0;
    chomp(text);
    if (scanf("%d", &q) != 1) return 0;
    build_hash(text, (int)strlen(text));

    for (i = 0; i < q; i++) {
        if (scanf("%100000s", pat) != 1) break;
        m = (int)strlen(pat);
        pos = hash_find(text, (int)strlen(text), pat, m);
        if (pos < 0) puts("Not Found");
        else puts(text + pos);
    }
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| KMP | 每模式 $O(n+m)$，总计 $O(qn+\sum m)$ | $O(m)$ | 需最坏情况稳定、代码模板要短 |
| Z 函数 | 每模式 $O(n+m)$ | $O(n+m)$ | 同阶确定算法，便于理解前后缀关系 |
| 双模哈希 | 预处理 $O(n)$，每模式期望 $O(m)$，真匹配再验 $O(m)$ | $O(n)$ | 多模式只读主串；不依赖失配结构 |

##### 坑

1. 输出的是从匹配位置开始的**后缀**，不是下标；失败串区分大小写，必须写 `Not Found`，不是 `NotFound` 或 `Not found`。
2. 模式可能比主串长（样例第三个）；此时直接 `Not Found`。多个模式要各输出一行，不能用 `scanf("%s")` 读主串而破坏行边界。
3. `fgets` 会读入 `\n`、Windows 下还可能带 `\r`，保存长度前必须去掉；大数组放 `static`，不要放栈上。
4. 纯暴力在最坏情况可达 $10^{11}$ 次字符比较；Sunday 等跳过算法在随机串上很快，但遇到尾字符不匹配或重复字符构造时仍可能退化，不能把它当最坏保证。
5. 哈希的模乘要转 `long long`；字符值转为 `unsigned char`；减法取模后要补回正数。单模哈希存在理论碰撞，本题代码用双模 + `memcmp` 把误判降到 0。

##### 变体自测

1. 若输入 `s=aaaaa`，模式为 `a`、`aa`、`aaaaaa`，各输出什么？
2. KMP 中 `fail[i]` 被定义成“长度”，与源页参考代码的 `nxt[i]=长度-1` 如何互换？
3. 能否把双模哈希的 `memcmp` 去掉而仍保证不误判？去掉后最坏时间如何变化？
4. 若要求输出所有出现位置，Z 函数至少要检查哪些 `z[k]`？如何处理重叠匹配？

---

#### 同型题 20-3 · 字符串匹配算法（PTA 原索引 266）

**定位**：带空格的两行文本中找首次匹配，输出后缀；同一模型下练 KMP 与哈希的输入边界。

**题面**：先后给出主串 $s$ 和模式串 $t$，每个非空字符串占一行，以回车结束（回车不算在字符串内）。若 $t$ 在 $s$ 中匹配成功，输出 $s$ 从 $t$ 首次出现的位置开始的子串；否则输出 `匹配失败。`（全角句号）。数据 0 为小规模；数据 1～4 为随机数据，主串长 $10^5$，模式串长依次为 $10,10^2,10^3,10^4$；数据 5、6 为主串长 $10^6$、模式串长 $10^5$，分别测尾字符、首字符不匹配。时间限制 400 ms，内存 64 MB。

样例 1 输入：
```
This is a simple test.
is
```
样例 1 输出：
```
is is a simple test.
```
样例 2 输入：
```
This is a test.
simple
```
样例 2 输出：
```
匹配失败。
```

**核心思路**：
- 串中可以有空格，按行读并只去掉行尾换行；不能 `scanf("%s")` 截断。
- 找到第一个满匹配就立即输出后缀并结束；扫描完仍未匹配才输出失败。
- 用 `unsigned char` 作为哈希字符值，ASCII 空格也能安全参与多项式；双模 + 验证避免把碰撞当匹配。

##### 方法 A · KMP + 前缀函数（$O(n+m)$ 时间，$O(m)$ 空间）

对模式串求 `fail` 后线性扫描主串。C 源文件里的失败提示用 UTF-8 十六进制转义，避免 Windows 控制台代码页把中文提示改坏；它与 `匹配失败。` 的 UTF-8 字节一致。

```c
#include <stdio.h>
#include <string.h>

#define MAXS 1000000
#define MAXT 100000

static char s[MAXS + 5], t[MAXT + 5];
static int fail[MAXT + 5];

static void chomp(char *str)
{
    size_t n = strlen(str);
    while (n > 0 && (str[n - 1] == '\n' || str[n - 1] == '\r'))
        str[--n] = '\0';
}

static int kmp_find(const char *a, int n, const char *b, int m)
{
    int i, k;

    if (m == 0) return 0;
    fail[0] = 0;
    for (i = 1; i < m; i++) {
        k = fail[i - 1];
        while (k > 0 && b[i] != b[k]) k = fail[k - 1];
        if (b[i] == b[k]) k++;
        fail[i] = k;
    }

    k = 0;
    for (i = 0; i < n; i++) {
        while (k > 0 && a[i] != b[k]) k = fail[k - 1];
        if (a[i] == b[k]) k++;
        if (k == m) return i - m + 1;
    }
    return -1;
}

int main(void)
{
    int pos;

    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    if (fgets(t, sizeof t, stdin) == NULL) return 0;
    chomp(s);
    chomp(t);                                /* 只去行尾，保留串内空格 */

    pos = kmp_find(s, (int)strlen(s), t, (int)strlen(t));
    if (pos < 0)
        puts("\xE5\x8C\xB9\xE9\x85\x8D\xE5\xA4\xB1\xE8\xB4\xA5\xE3\x80\x82"); /* 匹配失败。 */
    else
        puts(s + pos);
    return 0;
}
```

##### 方法 B · 双模多项式哈希（预处理 $O(n)$，查询期望 $O(m)$，空间 $O(n)$）

只用主串前缀和公式比较区间哈希；两个模数都相等时再 `memcmp` 确认。支持空格和制表符，不受字符集大小限制。提交时若缺少平台头文件，只需保留 `stdio.h`、`string.h`。

```c
#include <stdio.h>
#include <string.h>

#define MAXS 1000000
#define MAXT 100000
#define MOD1 1000000007LL
#define MOD2 1000000009LL
#define BASE1 911382323LL
#define BASE2 972663749LL

static char s[MAXS + 5], t[MAXT + 5];
static int pow1[MAXS + 1], pow2[MAXS + 1];
static int pref1[MAXS + 1], pref2[MAXS + 1];

static void chomp(char *str)
{
    size_t n = strlen(str);
    while (n > 0 && (str[n - 1] == '\n' || str[n - 1] == '\r'))
        str[--n] = '\0';
}

static void build_hash(const char *str, int n)
{
    int i;

    pow1[0] = pow2[0] = 1;
    pref1[0] = pref2[0] = 0;
    for (i = 0; i < n; i++) {
        long long v = (unsigned char)str[i] + 1;
        pow1[i + 1] = (int)((long long)pow1[i] * BASE1 % MOD1);
        pow2[i + 1] = (int)((long long)pow2[i] * BASE2 % MOD2);
        pref1[i + 1] = (int)(((long long)pref1[i] * BASE1 + v) % MOD1);
        pref2[i + 1] = (int)(((long long)pref2[i] * BASE2 + v) % MOD2);
    }
}

static int hash_find(const char *a, int n, const char *b, int m)
{
    int i;
    long long hp1 = 0, hp2 = 0;

    if (m == 0) return 0;
    if (m > n) return -1;
    for (i = 0; i < m; i++) {
        long long v = (unsigned char)b[i] + 1;
        hp1 = (hp1 * BASE1 + v) % MOD1;
        hp2 = (hp2 * BASE2 + v) % MOD2;
    }
    for (i = 0; i + m <= n; i++) {
        long long h1 = (pref1[i + m] - (long long)pref1[i] * pow1[m]) % MOD1;
        long long h2 = (pref2[i + m] - (long long)pref2[i] * pow2[m]) % MOD2;
        if (h1 < 0) h1 += MOD1;
        if (h2 < 0) h2 += MOD2;
        if (h1 == hp1 && h2 == hp2 && memcmp(a + i, b, (size_t)m) == 0)
            return i;
    }
    return -1;
}

int main(void)
{
    int pos;

    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    if (fgets(t, sizeof t, stdin) == NULL) return 0;
    chomp(s);
    chomp(t);
    build_hash(s, (int)strlen(s));

    pos = hash_find(s, (int)strlen(s), t, (int)strlen(t));
    if (pos < 0)
        puts("\xE5\x8C\xB9\xE9\x85\x8D\xE5\xA4\xB1\xE8\xB4\xA5\xE3\x80\x82"); /* 匹配失败。 */
    else
        puts(s + pos);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| KMP | $O(n+m)$ | $O(m)$ | 单次匹配、确定性最坏保证 |
| 双模哈希 | 预处理 $O(n)$，单次期望 $O(m)$ | $O(n)$ | 待匹配串固定、需保留任意字节字符 |

##### 坑

1. 用 `fgets` 读两行；`chomp` 只删末尾 `\n`、`\r`，不要 `trim` 掉串内或串尾空格。`puts(s+pos)` 会按原样输出首次出现位置起的后缀。
2. 失败提示是全角 `匹配失败。`，不是 `Not Found`，句号也不能换成英文 `.`；输出是后缀而不是位置。
3. 模式比主串长时应失败；模式等于整个主串时输出整个主串。每个测试只有两行，不要按样例排版里的空行额外读数据。
4. KMP 中当 `k==m` 立即返回，之后不能再拿 `t[k]` 比较；`m==0` 只是防御分支，题面保证非空。
5. 若用 Z 函数，要选一个输入中绝不会出现的隔离符；本题用 `'\0'`。哈希要转 `unsigned char`，否则负数索引会出错。

##### 变体自测

1. 主串 `"a b c"`、模式 `"b c"` 的输出是什么？若把读入改成 `scanf("%s")` 会错在哪里？
2. 主串 `"aaaaabaaaaa"`、模式 `"baaa"`，KMP 的 `k` 在匹配到哪个位置时首次达到 `m`？
3. 若要求匹配所有出现位置而不是第一处，KMP 找到一个后应如何继续，而不是直接返回？
4. 双模哈希若把两个模数改成同一个，理论碰撞率会怎样变化？

---

### 第 21 题 · 字符频率统计

**定位**：桶计数的字符版。核心是**把字符映射到数组下标**：`'a' → 0`、`'A' → 0` 或 `'A' → 65`。注意 `char` 是有符号的坑。

**题面**：输入一行字符串，统计每个字符出现次数（常按 26 个小写字母、大小写不敏感或 ASCII 全部字符三种口径输出）。

#### 方法 A · 26 个计数 + `switch-case`

适合只统计小写字母的作业题，逻辑最直白。

```c
#include <stdio.h>
#include <string.h>

void count_switch(const char *s, int cnt[26]) {
    for (int i = 0; s[i] != '\0'; i++) {
        switch (s[i]) {
            case 'a': cnt[0]++;  break;
            case 'b': cnt[1]++;  break;
            case 'c': cnt[2]++;  break;
            case 'd': cnt[3]++;  break;
            case 'e': cnt[4]++;  break;
            case 'f': cnt[5]++;  break;
            case 'g': cnt[6]++;  break;
            case 'h': cnt[7]++;  break;
            case 'i': cnt[8]++;  break;
            case 'j': cnt[9]++;  break;
            case 'k': cnt[10]++; break;
            case 'l': cnt[11]++; break;
            case 'm': cnt[12]++; break;
            case 'n': cnt[13]++; break;
            case 'o': cnt[14]++; break;
            case 'p': cnt[15]++; break;
            case 'q': cnt[16]++; break;
            case 'r': cnt[17]++; break;
            case 's': cnt[18]++; break;
            case 't': cnt[19]++; break;
            case 'u': cnt[20]++; break;
            case 'v': cnt[21]++; break;
            case 'w': cnt[22]++; break;
            case 'x': cnt[23]++; break;
            case 'y': cnt[24]++; break;
            case 'z': cnt[25]++; break;
            default: break;                  /* 非小写字母忽略 */
        }
    }
}
```

#### 方法 B · ASCII 256 计数（统计所有可见字符）

```c
#include <string.h>

void count_ascii(const char *s, int cnt[256]) {
    for (int i = 0; s[i] != '\0'; i++)
        cnt[(unsigned char)s[i]]++;          /* 先转 unsigned char 再当下标 */
}
```

输出时只打印“出现过”的字符（`cnt[c] > 0`）。

```c
void print_ascii(const int cnt[256]) {
    for (int c = 32; c < 127; c++)
        if (cnt[c] > 0) printf("'%c': %d\n", c, cnt[c]);
}
```

#### 方法 C · 26 个计数 + 统一小写（大小写不敏感）

```c
#include <ctype.h>

void count_lower(const char *s, int cnt[26]) {
    for (int i = 0; s[i] != '\0'; i++) {
        int c = tolower((unsigned char)s[i]);
        if (c >= 'a' && c <= 'z') cnt[c - 'a']++;
    }
}
```

#### 方法 D · 只统计元音/数字等子集

```c
int is_vowel(char c) {
    c = (char)tolower((unsigned char)c);
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

void count_vowels(const char *s, int *pv) {
    int v = 0;
    for (int i = 0; s[i] != '\0'; i++)
        if (is_vowel(s[i])) v++;
    *pv = v;
}
```

#### 完整程序（大小写不敏感按 a–z 输出非零项）

```c
#include <stdio.h>
#include <ctype.h>
#include <string.h>

int main(void) {
    char s[1005];
    if (fgets(s, sizeof(s), stdin) == NULL) return 0;
    s[strcspn(s, "\r\n")] = '\0';           /* 去掉行尾换行 */

    int cnt[26] = {0};                      /* 必须初始化 */
    for (int i = 0; s[i] != '\0'; i++) {
        int c = tolower((unsigned char)s[i]);
        if (c >= 'a' && c <= 'z') cnt[c - 'a']++;
    }

    for (int i = 0; i < 26; i++)
        if (cnt[i] > 0) printf("%c:%d\n", 'a' + i, cnt[i]);
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 口径 |
|---|---|---|---|
| A switch | O(n) | O(26) | 小写字母 |
| B ASCII[256] | O(n) | O(256) | 所有字符 |
| C 统一小写 | O(n) | O(26) | 大小写不敏感 |
| D 子集 | O(n) | O(1) | 元音/数字 |

1. `int cnt[26] = {0};` 不初始化就是垃圾值；多组数据每组清零。
2. `char` 默认可能是有符号的，`cnt[(unsigned char)c]`；下标是 `'a'` 时必须减 `'a'`。
3. `c - 'a'` 只在 `c` 是小写字母时合法，先判范围。
4. `fgets` 的换行：`s[strcspn(s, "\r\n")] = '\0'` 同时去 `\r`、`\n`；用 `gets` 已危险不要用。
5. 输入是单词还是整行：`%s` 遇空格停；空格也要统计必须 `fgets`。
6. 输出排序：按字母序 `a..z`，还是按出现次数降序（要二级排序）。
7. `num` 和字符 `'0'` 别混：统计数字字符用 `isdigit`。

#### 变体自测

- 输出出现次数**最多**的字符（并列取最小字母）。
- 判断两个字符串是否为字母异位词（Anagram）。
- 统计数字字符、空格、其他字符的个数。
- 输入 `n` 个字符串，按字母频率（仅 a–z）排序。
- 找到第一个只出现一次的字符。

---

### 第 22 题 · 句子单词反转

**定位**：综合题——字符串分割、双指针、下标边界。两种主流方案：**切词存二维数组再倒序输出**，或**原地整体反转后再逐词反转**。

**题面**：输入一行英文句子（单词间以空格分隔），把单词顺序反转，单词内部字母顺序不变。例如 `hello world` → `world hello`。

#### 方法 A · 二维字符数组切分 + 逆序输出

把每个单词切出来存进 `words[100][64]`，再倒着打印。

```c
#include <stdio.h>
#include <string.h>

#define MAXW 1005
#define MAXL 128

char words[MAXW][MAXL];                     /* 大数组放全局 */

int split_words(const char *s) {
    int nw = 0, i = 0, n = (int)strlen(s);
    while (i < n) {
        while (i < n && s[i] == ' ') i++;  /* 跳过空格 */
        if (i >= n) break;
        int j = 0;
        while (i < n && s[i] != ' ' && j < MAXL - 1)
            words[nw][j++] = s[i++];
        words[nw][j] = '\0';               /* 补结束符 */
        nw++;
    }
    return nw;
}

void print_words_reversed(const char *s) {
    int nw = split_words(s);
    for (int i = nw - 1; i >= 0; i--)
        printf("%s%c", words[i], (i == 0) ? '\n' : ' ');
}
```

#### 方法 B · 整体反转 + 单词内部反转（原地方案）

```text
"hello world"
整体反转 → "dlrow olleh"
逐词反转 → "world hello"
```

```c
void reverse_range(char *s, int l, int r) {   /* 翻转 s[l..r] */
    while (l < r) {
        char t = s[l]; s[l] = s[r]; s[r] = t;
        l++; r--;
    }
}

void reverse_words_inplace(char *s) {
    int n = (int)strlen(s);
    reverse_range(s, 0, n - 1);                /* ① 整体翻转 */

    int i = 0;
    while (i < n) {                            /* ② 每个单词内部再翻回来 */
        while (i < n && s[i] == ' ') i++;
        int start = i;
        while (i < n && s[i] != ' ') i++;
        if (start < i) reverse_range(s, start, i - 1);
    }
}
```

#### 方法 C · 指针从右向左做边界定位（不改原串）

```c
#include <stdio.h>
#include <string.h>

void print_words_rev_ptr(const char *s) {
    const char *end = s + strlen(s);
    int printed = 0;

    while (end > s) {
        while (end > s && end[-1] == ' ') end--;     /* 跳过尾部空格 */
        if (end == s) break;

        const char *start = end;                     /* 向左找词首 */
        while (start > s && start[-1] != ' ') start--;

        if (printed) putchar(' ');
        fwrite(start, 1, (size_t)(end - start), stdout);
        printed = 1;

        end = start;                                 /* 继续处理前面的词 */
    }
    putchar('\n');
}
```

#### 使用 `strtok`（库函数方案）

```c
#include <string.h>
char *tok = strtok(s, " ");                 /* 第一次传原串 */
while (tok != NULL) { /* 处理 tok */ tok = strtok(NULL, " "); }
```

#### 主程序示例（与本节前面的函数实现一起编译）

```c
#include <stdio.h>
#include <string.h>

void print_words_rev_ptr(const char *s);

int main(void) {
    char s[1005];
    if (fgets(s, sizeof(s), stdin) == NULL) return 0;
    s[strcspn(s, "\r\n")] = '\0';           /* 去掉行尾换行 */

    print_words_rev_ptr(s);
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 空间 | 特点 |
|---|---|---|---|
| A 切词二维数组 | O(n) | O(总字符数) | 易处理多空格 |
| B 三次反转 | O(n) | O(1) | 原地，单空格前提 |
| C 指针从右找 | O(n) | O(1) | 不改原串，不依赖切词 |
| `strtok` | O(n) | - | 改原串，不能重入 |

1. `fgets` 的换行要先去掉，否则单词 `world\n` 被当整体。
2. 多种连续空格、首尾空格：用方法 A 或 C，方法 B 需单空格。
3. 二维数组要补 `'\0'`；总字符数可能远超 1000，先算字数再决定数组大小。
4. 输出单词间只有一个空格，末尾不加空格。
5. `strtok(NULL, " ")` 第一次之后写 `NULL`。
6. 单词只有一个、空行：空行直接输出空行。

#### 变体自测

- 反转每个单词内部的字母（`hello world` → `olleh dlrow`）。
- 反转单词顺序并保持原空格数量（用方法 A 或 C）。
- 反转句子中的前 k 个词。
- 统计句子中最长的单词（长度、位置）。
- 删除句子中多余的空格（只留一个）。

---

### 第 23 题 · 字符串排序

**定位**：排序元素从 `int` 换成 `char[]`。要明白：字符串是数组，排序时到底是**搬内容**还是**换指针**；`qsort` 比较函数怎么写。

**题面**：输入 `n` 个单词，按字典序（`strcmp`）升序输出。

#### 方法 A · 交换字符串内容（冒泡/选择，最容易写）

```c
#include <stdio.h>
#include <string.h>

#define MAXN 1005
#define MAXL 64

char w[MAXN][MAXL];

void sort_swap_content(int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (strcmp(w[j], w[j + 1]) > 0) {
                char tmp[MAXL];
                strcpy(tmp, w[j]);
                strcpy(w[j], w[j + 1]);
                strcpy(w[j + 1], tmp);
            }
}
```

#### 方法 B · 只交换指针指向（不搬内容）

```c
char *p[MAXN];

void sort_swap_ptr(int n) {
    for (int i = 0; i < n; i++) p[i] = w[i];   /* 指针指向各字符串 */
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (strcmp(p[j], p[j + 1]) > 0) {
                char *t = p[j]; p[j] = p[j + 1]; p[j + 1] = t;
            }
}
```

#### 方法 C · 结构体保存字符串 + 字段排序（多关键字）

```c
#include <stdlib.h>

typedef struct { char s[MAXL]; int len; int id; } Word;

int cmp_word(const void *a, const void *b) {
    const Word *x = (const Word *)a, *y = (const Word *)b;
    int c = strcmp(x->s, y->s);
    if (c != 0) return c;                  /* 先按字典序 */
    return (x->len > y->len) - (x->len < y->len);
}

void sort_struct(Word arr[], int n) {
    qsort(arr, n, sizeof(Word), cmp_word);
}
```

#### 方法 D · 直接对二维数组用 `qsort`

```c
int cmp_row(const void *a, const void *b) {
    return strcmp((const char *)a, (const char *)b);
}

void sort_qsort(char arr[][MAXL], int n) {
    qsort(arr, n, MAXL, cmp_row);
}
```

#### 完整程序（指针版本）

```c
#include <stdio.h>
#include <string.h>
#define MAXN 1005
#define MAXL 64

char w[MAXN][MAXL];
char *p[MAXN];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    if (n > MAXN) return 0;
    for (int i = 0; i < n; i++) {
        if (scanf("%63s", w[i]) != 1) return 0;
        p[i] = w[i];
    }

    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (strcmp(p[j], p[j + 1]) > 0) {
                char *t = p[j]; p[j] = p[j + 1]; p[j + 1] = t;
            }

    for (int i = 0; i < n; i++) printf("%s\n", p[i]);
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 额外空间 | 何时用 |
|---|---|---|---|
| A 换内容 | O(n²·L) 冒泡 | O(L) | 直观，数据小 |
| B 换指针 | O(n²) 次 `strcmp` | O(n) | 推荐，快 |
| C 结构体 + qsort | O(n log n) | O(n) | 多关键字 |
| D 二维 qsort | O(n log n) | 原地 | 一行搞定 |

1. **`%s` 读字符串不要加 `&`**；读入长度要限宽（`%63s`）防溢出。
2. 交换内容要用 `strcpy`，别写 `tmp = w[j];`。
3. `strcmp` 的返回正负不能只判断 `!= 0` 就交换，要 `> 0`。
4. 指针数组 `p[i] = w[i]` 必须**在读入后**设置一次；`w` 是全局的，地址稳定。
5. 按长度排序要二级规则（长度相等按字典序）。
6. `qsort` 比较函数里必须有 `const` 转回；`sizeof(Word)` 别写成 `sizeof(Word *)`。
7. 题目要“不区分大小写”时先 `tolower` 比较，或用 `strcasecmp`（POSIX，非标准 C）。

#### 变体自测

- 按长度从短到长排序，等长按字典序。
- 按字符串的**数值**排序（如 `"10" > "9"` 用 `atoi` 比）。
- 忽略大小写排序后保留原串输出。
- 把单词按首字母分组。
- 从 `n` 个字符串中找最大的/最小的。

---

## 阶段五 · 结构体 / 共用体 / 枚举（题 24–31）

> 这一章从“算法”转到“数据怎么组织”。三件套分工记住：**结构体（struct）把不同字段捆在一起；共用体（union）让多个字段共用同一块内存；枚举（enum）给一组整型常量起名字。**

---

### 第 24 题 · 学生成绩管理

**定位**：结构体数组 + 排序的综合题。考察：怎么用 `struct` 建模、排序时怎么带多个关键字、结构体赋值与比较的写法。

**题面**：`n` 个学生，每人有学号（字符串）、姓名（字符串）、三门成绩。要求按总分从高到低排序；总分相同按学号字典序升序；输出名次、学号、姓名、总分。

#### 结构定义

```c
#define MAXN 10005
#define IDLEN 20
#define NAMELEN 32

typedef struct {
    char id[IDLEN];
    char name[NAMELEN];
    int math, c, eng;
    int total;
} Student;

Student s[MAXN];
int n;
```

#### 方法 A · 冒泡排序

```c
/* 返回负数表示 a 应排在 b 前：总分降序，学号升序 */
int cmp_stu(const Student *a, const Student *b) {
    if (a->total != b->total) return (a->total > b->total) ? -1 : 1;
    return strcmp(a->id, b->id);
}

void sort_bubble(Student a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - i; j++) {
            if (cmp_stu(&a[j], &a[j + 1]) > 0) {
                Student t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}
```

#### 方法 B · 插入排序

```c
void sort_insert(Student a[], int n) {
    for (int i = 1; i < n; i++) {
        Student key = a[i];
        int j = i - 1;
        while (j >= 0 && cmp_stu(&a[j], &key) > 0) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}
```

#### 方法 C · 选择排序

```c
void sort_select(Student a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int k = i;
        for (int j = i + 1; j < n; j++)
            if (cmp_stu(&a[j], &a[k]) < 0) k = j;
        if (k != i) { Student t = a[i]; a[i] = a[k]; a[k] = t; }
    }
}
```

#### 方法 D · 手写快速排序（O(n log n)）

```c
void sort_quick(Student a[], int l, int r) {
    if (l >= r) return;
    Student pivot = a[l + (r - l) / 2];
    int i = l, j = r;
    while (i <= j) {
        while (cmp_stu(&a[i], &pivot) < 0) i++;
        while (cmp_stu(&a[j], &pivot) > 0) j--;
        if (i <= j) {
            Student t = a[i]; a[i] = a[j]; a[j] = t;
            i++; j--;
        }
    }
    sort_quick(a, l, j);
    sort_quick(a, i, r);
}
```

#### 方法 E · `qsort` + 多关键字比较（工程首选）

```c
#include <stdlib.h>

int qsort_cmp(const void *p, const void *q) {
    return cmp_stu((const Student *)p, (const Student *)q);
}

void sort_qsort(Student a[], int n) {
    qsort(a, n, sizeof(Student), qsort_cmp);
}
```

#### 完整程序

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 10005
#define IDLEN 20
#define NAMELEN 32

typedef struct {
    char id[IDLEN];
    char name[NAMELEN];
    int math, c, eng;
    int total;
} Student;

int cmp_stu(const Student *a, const Student *b) {
    if (a->total != b->total) return (a->total > b->total) ? -1 : 1;
    return strcmp(a->id, b->id);
}
int qsort_cmp(const void *p, const void *q) {
    return cmp_stu((const Student *)p, (const Student *)q);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n > MAXN) return 0;

    Student *a = malloc(sizeof(Student) * (size_t)n);
    if (!a) return 0;

    for (int i = 0; i < n; i++) {
        if (scanf("%19s %31s %d %d %d", a[i].id, a[i].name,
                  &a[i].math, &a[i].c, &a[i].eng) != 5) { free(a); return 0; }
        a[i].total = a[i].math + a[i].c + a[i].eng;
    }

    qsort(a, (size_t)n, sizeof(Student), qsort_cmp);

    for (int i = 0; i < n; i++)
        printf("%s %s %d\n", a[i].id, a[i].name, a[i].total);

    free(a);
    return 0;
}
```

#### 对照表与坑

| 方法 | 时间 | 稳定性 | 说明 |
|---|---|---|---|
| 冒泡 | O(n²) | 稳定 | 加 `swapped` 优化 |
| 插入 | O(n²) 最坏，O(n) 最好 | 稳定 | 近乎有序时快 |
| 选择 | O(n²) | 不稳定 | 交换次数最少 |
| 手写快排 | 平均 O(n log n) | 不稳定 | 平均最快，最坏 O(n²) |
| `qsort` | O(n log n) | 不稳定 | 代码最短 |

1. **比较函数的方向**：`cmp_stu(a, b) < 0` 表示 `a` 在前。
2. 多关键字顺序：先比第一关键字，**不相等才比第二关键字**。
3. 结构体赋值 `Student t = a[i]` 会把字符数组一起复制；单独写 `a[i].name = a[j].name` 不行。
4. `scanf("%19s", a[i].id)` 限宽，防止越界；`%s` 不需要 `&`。
5. 排序后并列名次规则按题面（`1 1 3` 那样跳号）。

#### 变体自测

- 按总分降序、姓名升序。
- 输出每个学生的平均分（保留两位小数）。
- 按学号排名次并输出，不改变原顺序。
- 计算单科及格率与总分最高的人。

---

### 第 25 题 · 结构体查找

**定位**：同一个“查”字，查学号可以用二分，查姓名只能顺序（或先按姓名排序）。

**题面**：一组学生记录（学号、姓名、成绩）。查找指定学号的学生并输出其信息；若按姓名查，输出所有同名学生。

#### 方法 A · 顺序查找（无前提，O(n)）

```c
#include <stdio.h>
#include <string.h>
#define MAXN 10005

typedef struct { char id[20]; char name[32]; int score; } Student;
Student a[MAXN];

int find_by_id_seq(const Student a[], int n, const char *id) {
    for (int i = 0; i < n; i++)
        if (strcmp(a[i].id, id) == 0) return i;
    return -1;
}

int find_by_name(const Student a[], int n, const char *name) {
    int count = 0;
    for (int i = 0; i < n; i++)
        if (strcmp(a[i].name, name) == 0) {
            printf("%s %s %d\n", a[i].id, a[i].name, a[i].score);
            count++;
        }
    return count;
}
```

#### 方法 B · 按学号排序后二分查找（O(n log n) + O(log n)）

```c
#include <stdlib.h>

int cmp_by_id(const void *p, const void *q) {
    const Student *x = (const Student *)p, *y = (const Student *)q;
    return strcmp(x->id, y->id);
}

int find_by_id_bsearch(const Student a[], int n, const char *id) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int c = strcmp(a[mid].id, id);
        if (c == 0) return mid;
        if (c < 0) lo = mid + 1;
        else       hi = mid - 1;
    }
    return -1;
}
```

#### 方法 C · 按姓名字典序排序后二分 + 扫描同名

```c
int cmp_by_name(const void *p, const void *q) {
    const Student *x = (const Student *)p, *y = (const Student *)q;
    int c = strcmp(x->name, y->name);
    if (c != 0) return c;
    return strcmp(x->id, y->id);
}

void find_all_by_name(const Student a[], int n, const char *name) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (strcmp(a[mid].name, name) < 0) lo = mid + 1;
        else                               hi = mid;
    }
    for (int i = lo; i < n && strcmp(a[i].name, name) == 0; i++)
        printf("%s %s %d\n", a[i].id, a[i].name, a[i].score);
}
```

#### 主程序示例

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define MAXN 10005

typedef struct { char id[20]; char name[32]; int score; } Student;
Student a[MAXN];

int cmp_by_id(const void *p, const void *q) {
    return strcmp(((const Student *)p)->id, ((const Student *)q)->id);
}

int find_by_id_bsearch(const Student a[], int n, const char *id);

int main(void) {
    int n;
    char id[20];
    if (scanf("%d", &n) != 1 || n > MAXN) return 0;
    for (int i = 0; i < n; i++)
        if (scanf("%19s %31s %d", a[i].id, a[i].name, &a[i].score) != 3) return 0;
    if (scanf("%19s", id) != 1) return 0;

    qsort(a, (size_t)n, sizeof(Student), cmp_by_id);
    int pos = find_by_id_bsearch(a, n, id);
    if (pos < 0) printf("Not found\n");
    else printf("%s %s %d\n", a[pos].id, a[pos].name, a[pos].score);
    return 0;
}
```

#### 坑

1. `strcmp` 相等是 `== 0`，不是 `== 1`。
2. 二分里 `lo <= hi` 与 `lo = mid + 1 / hi = mid - 1` 配套。
3. 同名要输出全部，不能命中最左就返回。
4. 学号作为字符串：前导零有意义时别转成整数。

---

### 第 26 题 · 结构体统计

**定位**：一次遍历能完成的事不要多次遍历；分组统计就是“桶数组 + 累加”。

**题面**：一个班级 `n` 个学生，每人有班级编号（1~m）、性别、若干成绩。统计：总分、平均分、最高分、最低分；按班级统计人数与平均分；输出不及格学生名单。

#### 方法 A · 单次遍历累加

```c
#include <stdio.h>
#define MAXN 10005

typedef struct { int class_id; int score; } Student;
Student a[MAXN];

void stat_basic(const Student a[], int n, int *psum, int *pmax, int *pmin, int *ppass) {
    int sum = 0, max = a[0].score, min = a[0].score, pass = 0;
    for (int i = 0; i < n; i++) {
        sum += a[i].score;
        if (a[i].score > max) max = a[i].score;
        if (a[i].score < min) min = a[i].score;
        if (a[i].score >= 60) pass++;
    }
    *psum = sum; *pmax = max; *pmin = min; *ppass = pass;
}
```

#### 方法 B · 按班级分桶（组数小）

```c
#define MAXC 1005

int cnt[MAXC];
long long sum[MAXC];
int mx[MAXC];

void group_stat(const Student a[], int n, int m) {
    for (int c = 0; c <= m; c++) { cnt[c] = 0; sum[c] = 0; mx[c] = -1; }
    for (int i = 0; i < n; i++) {
        int c = a[i].class_id;
        cnt[c]++;
        sum[c] += a[i].score;
        if (a[i].score > mx[c]) mx[c] = a[i].score;
    }
}
```

#### 方法 C · 先排序再按组统计（不额外开桶）

```c
/* 调用前按 class_id 升序 qsort */
void group_by_sort(const Student a[], int n) {
    for (int i = 0; i < n; ) {
        int j = i; long long sum = 0;
        while (j < n && a[j].class_id == a[i].class_id) { sum += a[j].score; j++; }
        printf("class %d: count=%d avg=%.2f\n", a[i].class_id, j - i,
               (double)sum / (j - i));
        i = j;
    }
}
```

#### 完整程序

```c
#include <stdio.h>
#define MAXN 10005

typedef struct { int class_id; int score; } Student;
Student a[MAXN];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0 || n > MAXN) return 0;
    for (int i = 0; i < n; i++)
        if (scanf("%d %d", &a[i].class_id, &a[i].score) != 2) return 0;

    long long sum = 0;
    int mx = a[0].score, mn = a[0].score, fail = 0;
    for (int i = 0; i < n; i++) {
        sum += a[i].score;
        if (a[i].score > mx) mx = a[i].score;
        if (a[i].score < mn) mn = a[i].score;
        if (a[i].score < 60) fail++;
    }
    printf("sum=%lld avg=%.2f max=%d min=%d fail=%d\n",
           sum, (double)sum / n, mx, mn, fail);
    return 0;
}
```

---

### 第 27 题 · 枚举类型 / 状态映射

**定位**：`enum` 就是把一组整数常量命名。状态机的写法：查表、`switch` 转移、数组映射名字。

**题面**：一个任务状态机有 `IDLE / RUNNING / PAUSED / DONE / ERROR` 五个状态。实现：状态名输出、状态转移、非法转移提示。

#### 方法 A · `switch-case` 映射名字 / 处理事件

```c
#include <stdio.h>

enum State { STATE_IDLE = 0, STATE_RUNNING, STATE_PAUSED, STATE_DONE, STATE_ERROR };

const char *state_name(enum State s) {
    switch (s) {
        case STATE_IDLE:    return "IDLE";
        case STATE_RUNNING: return "RUNNING";
        case STATE_PAUSED:  return "PAUSED";
        case STATE_DONE:    return "DONE";
        case STATE_ERROR:   return "ERROR";
    }
    return "UNKNOWN";
}
```

#### 方法 B · 字符串表按枚举值作下标（O(1) 查名）

```c
const char *STATE_NAMES[] = { "IDLE", "RUNNING", "PAUSED", "DONE", "ERROR" };
#define STATE_COUNT 5
```

#### 方法 C · 转移表（状态 × 事件 → 新状态）

```c
enum Event { EV_START = 0, EV_PAUSE, EV_FINISH, EV_ERROR, EV_COUNT };

static const int next[STATE_COUNT][EV_COUNT] = {
    /* EV_START EV_PAUSE EV_FINISH EV_ERROR */
    { STATE_RUNNING, STATE_IDLE,    STATE_IDLE,    STATE_ERROR },  /* IDLE */
    { STATE_RUNNING, STATE_PAUSED,  STATE_DONE,    STATE_ERROR },  /* RUNNING */
    { STATE_RUNNING, STATE_PAUSED,  STATE_IDLE,    STATE_ERROR },  /* PAUSED */
    { STATE_DONE,    STATE_DONE,    STATE_DONE,    STATE_DONE  },  /* DONE（吸收态） */
    { STATE_ERROR,   STATE_ERROR,   STATE_ERROR,   STATE_ERROR },  /* ERROR（吸收态） */
};

enum State step(enum State s, enum Event e) {
    if ((int)s < 0 || (int)s >= STATE_COUNT) return STATE_ERROR;
    return (enum State)next[(int)s][(int)e];
}
```

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> RUNNING : EV_START
    IDLE --> ERROR : EV_ERROR
    RUNNING --> PAUSED : EV_PAUSE
    RUNNING --> DONE : EV_FINISH
    RUNNING --> ERROR : EV_ERROR
    PAUSED --> RUNNING : EV_START
    PAUSED --> IDLE : EV_FINISH
    PAUSED --> ERROR : EV_ERROR
    DONE --> DONE : 吸收态
    ERROR --> ERROR : 吸收态
```

#### 完整程序

```c
#include <stdio.h>

enum State { STATE_IDLE = 0, STATE_RUNNING, STATE_PAUSED, STATE_DONE, STATE_ERROR };
enum Event { EV_START = 0, EV_PAUSE, EV_FINISH, EV_ERROR, EV_COUNT };

static const char *STATE_NAMES[] = { "IDLE", "RUNNING", "PAUSED", "DONE", "ERROR" };
static const int next[5][EV_COUNT] = {
    { STATE_RUNNING, STATE_IDLE,    STATE_IDLE,    STATE_ERROR },
    { STATE_RUNNING, STATE_PAUSED,  STATE_DONE,    STATE_ERROR },
    { STATE_RUNNING, STATE_PAUSED,  STATE_IDLE,    STATE_ERROR },
    { STATE_DONE,    STATE_DONE,    STATE_DONE,    STATE_DONE  },
    { STATE_ERROR,   STATE_ERROR,   STATE_ERROR,   STATE_ERROR },
};

int main(void) {
    int e;
    enum State s = STATE_IDLE;
    while (scanf("%d", &e) == 1) {
        if (e < 0 || e >= EV_COUNT) continue;
        s = (enum State)next[s][e];
        printf("state=%s\n", STATE_NAMES[s]);
    }
    return 0;
}
```

---

### 第 28 题 · 用枚举表示星期 / 月份 / 颜色

**定位**：枚举的典型应用——给固定集合起名字。

**题面**：定义星期、月份、颜色三个枚举类型，输入编号输出对应的名称。

#### 完整程序（含指定初始化器与闰年天数）

```c
#include <stdio.h>

enum Week { MONDAY = 1, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY };
enum Month { JAN = 1, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC };
enum Color { RED = 0, GREEN, BLUE };

int main(void) {
    int d, m, c;
    if (scanf("%d %d %d", &d, &m, &c) != 3) return 0;

    enum Week w = (enum Week)d;
    switch (w) {
        case MONDAY:    printf("Monday\n");    break;
        case TUESDAY:   printf("Tuesday\n");   break;
        case WEDNESDAY: printf("Wednesday\n"); break;
        case THURSDAY:  printf("Thursday\n");  break;
        case FRIDAY:    printf("Friday\n");    break;
        case SATURDAY:  printf("Saturday\n");  break;
        case SUNDAY:    printf("Sunday\n");    break;
        default:        printf("Invalid\n");   break;
    }

    static const int days[13] = { 0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
    if (m >= JAN && m <= DEC) printf("%d\n", days[m]);
    else                      printf("Invalid\n");

    static const char *colors[3] = { "Red", "Green", "Blue" };
    if (c >= 0 && c < 3) printf("%s\n", colors[c]);
    else                 printf("Invalid\n");

    return 0;
}
```

---

### 第 29 题 · 用共用体判断大小端

**定位**：共用体（union）所有成员共享同一段内存。

**概念**：
- 大端（big-endian）：高位字节存低地址。`0x12345678` 在内存里是 `12 34 56 78`。
- 小端（little-endian）：低位字节存低地址。`0x12345678` 在内存里是 `78 56 34 12`。
- x86 / 多数 ARM 是小端；网络字节序规定为大端。

```mermaid
flowchart LR
    subgraph Mem_LE["小端 Little-Endian (低位在低地址)"]
        direction LR
        le0["addr+0<br/>0x78"] --- le1["addr+1<br/>0x56"] --- le2["addr+2<br/>0x34"] --- le3["addr+3<br/>0x12"]
    end
    subgraph Mem_BE["大端 Big-Endian (高位在低地址)"]
        direction LR
        be0["addr+0<br/>0x12"] --- be1["addr+1<br/>0x34"] --- be2["addr+2<br/>0x56"] --- be3["addr+3<br/>0x78"]
    end
```

#### 方法 A · union 共享内存（最标准的写法）

```c
#include <stdio.h>
#include <stdint.h>

int is_little_endian_union(void) {
    union {
        uint32_t x;
        uint8_t b[4];
    } u;
    u.x = 0x12345678u;
    return u.b[0] == 0x78u;
}
```

#### 方法 B · 指针强制转换到 `unsigned char *`

```c
int is_little_endian_ptr(void) {
    uint32_t x = 0x12345678u;
    const unsigned char *p = (const unsigned char *)&x;
    return p[0] == 0x78u;
}
```

#### 方法 C · `memcpy` 到字节数组

```c
#include <string.h>

int is_little_endian_memcpy(void) {
    uint32_t x = 0x12345678u;
    unsigned char b[4];
    memcpy(b, &x, sizeof b);
    return b[0] == 0x78u && b[3] == 0x12u;
}
```

---

### 第 30 题 · 用共用体解析数据

**定位**：协议解析、寄存器访问常用“同一块内存按不同方式看”。

#### 方法 A · 按字节下标 + 位运算（最稳，推荐）

```c
#include <stdio.h>
#include <stdint.h>

typedef struct { int version, header_len, ttl, total_len; } Parsed;

Parsed parse_bytes(const uint8_t b[4]) {
    Parsed p;
    p.version    = (b[0] >> 4) & 0x0F;
    p.header_len = (b[0] & 0x0F) * 4;
    p.ttl        = b[1];
    p.total_len  = ((int)b[2] << 8) | b[3];
    return p;
}

int main(void) {
    int x[4];
    if (scanf("%d %d %d %d", &x[0], &x[1], &x[2], &x[3]) != 4) return 0;
    uint8_t b[4];
    for (int i = 0; i < 4; i++) b[i] = (uint8_t)(x[i] & 0xFF);

    Parsed p = parse_bytes(b);
    printf("version=%d header_len=%d ttl=%d total_len=%d\n",
           p.version, p.header_len, p.ttl, p.total_len);
    return 0;
}
```

---

### 第 31 题 · 共用体 / 结构体混合记录

**定位**：一条记录可能存 `int`、`double` 或字符串，用“**类型标签 + 联合体**”统一管理。

```c
#include <stdio.h>
#include <string.h>

typedef enum { REC_INT = 1, REC_DOUBLE = 2, REC_STR = 3 } RecType;

typedef struct {
    RecType type;
    union {
        int i;
        double d;
        char s[32];
    } v;
} Record;
```

- 文本读写：`I 42` / `D 3.14` / `S hello`，`fscanf(fp, " %c", &tag)` 注意前导空格跳过换行。
- 二进制读写：`fwrite`/`fread`，保存前 `memset(0)`，注意含指针的结构体不能直接 `fwrite`。

---

## 阶段六 · 文件与综合（题 32 · 33 · 34 · 37 · 35 · 36 · 38 · 39 · 40）

> 文件题的固定套路：**`fopen` 判空 → 循环读 → 处理 → 写 → `fclose` → 处理错误**。

---

### 第 32 题 · 文件字符 / 行 / 单词统计

**定位**：`wc` 的简化版。核心是**状态机**：当前是否在单词里（`in_word`）。

```mermaid
stateDiagram-v2
    [*] --> OutWord : in_word = 0
    OutWord --> OutWord : isspace(c)
    OutWord --> InWord : !isspace(c) / words++
    InWord --> InWord : !isspace(c)
    InWord --> OutWord : isspace(c)
```

```c
#include <stdio.h>
#include <ctype.h>

typedef struct { long long chars, lines, words; } Stat;

void count_fgetc(FILE *fp, Stat *st) {
    int c, in_word = 0;
    long long chars = 0, lines = 0, words = 0;
    int last = '\n';

    while ((c = fgetc(fp)) != EOF) {
        chars++;
        if (c == '\n') lines++;
        if (isspace(c)) in_word = 0;
        else if (!in_word) { in_word = 1; words++; }
        last = c;
    }
    if (chars > 0 && last != '\n') lines++;

    st->chars = chars; st->lines = lines; st->words = words;
}
```

---

### 第 33 题 · 文件复制

#### 块拷贝（二进制安全，推荐）

```c
#include <stdio.h>

int copy_by_block(const char *src, const char *dst) {
    FILE *in = fopen(src, "rb");
    if (in == NULL) return 0;
    FILE *out = fopen(dst, "wb");
    if (out == NULL) { fclose(in); return 0; }

    unsigned char buf[8192];
    size_t n;
    int ok = 1;
    while ((n = fread(buf, 1, sizeof buf, in)) > 0)
        if (fwrite(buf, 1, n, out) != n) { ok = 0; break; }
    if (ferror(in)) ok = 0;
    if (fclose(out) != 0) ok = 0;
    fclose(in);
    return ok;
}
```

---

### 第 34 题 · 文件过滤 / 去空行

#### 方法 A · `fgets` 按行过滤（推荐）

```c
#include <stdio.h>
#include <ctype.h>

int is_blank_line(const char *line) {
    for (int i = 0; line[i] != '\0'; i++)
        if (!isspace((unsigned char)line[i])) return 0;
    return 1;
}

void filter_fgets(FILE *in, FILE *out) {
    char line[4096];
    while (fgets(line, sizeof line, in) != NULL) {
        if (!is_blank_line(line)) fputs(line, out);
    }
}
```

#### 方法 B · `fgetc` 逐字符（已清理冗余变量）

```c
#include <ctype.h>
#include <stdio.h>

void filter_fgetc(FILE *in, FILE *out) {
    int c;
    char buf[4096];
    size_t len = 0;
    int has_content = 0;

    for (;;) {
        c = fgetc(in);
        if (c == '\n' || c == EOF) {
            if (has_content) {
                fwrite(buf, 1, len, out);
                fputc('\n', out);
            }
            len = 0; has_content = 0;
            if (c == EOF) break;
            continue;
        }
        if (c == '\r') continue;

        if (!isspace(c)) has_content = 1;
        if (len == sizeof(buf)) {
            if (has_content) fwrite(buf, 1, len, out);
            len = 0;
        }
        buf[len++] = (char)c;
    }
}
```

---

### 第 37 题 · 文件加密 / 解密

- 凯撒移位：`k %= 26; if (k < 0) k += 26;`
- 异或加密：`c ^ key`，加解密同代码
- 查表替换：`dec[enc[i]] = i`

---

### 第 35 题 · 文件记录排序并写回

- 方法 A：全读入结构体数组 → `qsort` → 重新 `"w"` 写回（原文件必须在全读完后再打开 `"w"`）。
- 方法 B：边读边插入有序数组。
- 方法 C：`fseek` 文件内定长记录交换。

---

### 第 36 题 · 合并两个有序文件

```mermaid
flowchart LR
    A["文件 a.txt (升序)<br/>当前值 x"] --> Cmp{"x <= y ?"}
    B["文件 b.txt (升序)<br/>当前值 y"] --> Cmp
    Cmp -- 是 --> OutA["写入 x 到 out.txt<br/>读取 a.txt 下一个"]
    Cmp -- 否 --> OutB["写入 y 到 out.txt<br/>读取 b.txt 下一个"]
    OutA --> Done["任一结束 → 将另一路剩余全部追加"]
    OutB --> Done
```

#### 双文件流式归并（O(1) 额外内存）

```c
#include <stdio.h>

int merge_files_stream(const char *fa, const char *fb, const char *fo) {
    FILE *a = fopen(fa, "r");
    FILE *b = fopen(fb, "r");
    if (a == NULL || b == NULL) {
        if (a) fclose(a);
        if (b) fclose(b);
        return 0;
    }
    FILE *out = fopen(fo, "w");
    if (out == NULL) { fclose(a); fclose(b); return 0; }

    int x, y;
    int ha = (fscanf(a, "%d", &x) == 1);
    int hb = (fscanf(b, "%d", &y) == 1);
    int ok = 1;

    while (ha && hb) {
        if (x <= y) {
            if (fprintf(out, "%d\n", x) < 0) { ok = 0; break; }
            ha = (fscanf(a, "%d", &x) == 1);
        } else {
            if (fprintf(out, "%d\n", y) < 0) { ok = 0; break; }
            hb = (fscanf(b, "%d", &y) == 1);
        }
    }
    while (ok && ha) {
        if (fprintf(out, "%d\n", x) < 0) { ok = 0; break; }
        ha = (fscanf(a, "%d", &x) == 1);
    }
    while (ok && hb) {
        if (fprintf(out, "%d\n", y) < 0) { ok = 0; break; }
        hb = (fscanf(b, "%d", &y) == 1);
    }

    fclose(a); fclose(b);
    if (fclose(out) != 0) ok = 0;
    return ok;
}
```

---

### 第 38 题 · 结构体数据持久化

#### 方法 B · 二进制格式 `fwrite` / `fread`（已去重）

```c
#include <stdio.h>

typedef struct { int id; char name[20]; double score; } Student;

int save_bin(const char *path, const Student a[], int n) {
    FILE *fp = fopen(path, "wb");
    if (fp == NULL) return 0;
    size_t wn = fwrite(a, sizeof(Student), (size_t)n, fp);
    if (fclose(fp) != 0) return 0;
    return wn == (size_t)n;
}

int load_bin(const char *path, Student a[], int maxn) {
    FILE *fp = fopen(path, "rb");
    if (fp == NULL) return -1;
    int n = (int)fread(a, sizeof(Student), (size_t)maxn, fp);
    fclose(fp);
    return n;
}
```

---

### 第 39 题 · 文件配置读取

核心：`fgets` 读行 → 跳过 `#` 注释与空行 → `strchr(p, '=')` 切分 → `trim` 去首尾空白。

---

### 第 40 题 · 通用排序 / 查找接口

```c
#include <stddef.h>

static void swap_bytes(void *a, void *b, size_t size) {
    unsigned char *x = (unsigned char *)a;
    unsigned char *y = (unsigned char *)b;
    for (size_t i = 0; i < size; i++) {
        unsigned char t = x[i]; x[i] = y[i]; y[i] = t;
    }
}

void generic_sort(void *base, size_t n, size_t size,
                  int (*cmp)(const void *, const void *)) {
    unsigned char *a = (unsigned char *)base;
    for (size_t i = 0; i + 1 < n; i++) {
        int swapped = 0;
        for (size_t j = 0; j + 1 < n - i; j++) {
            void *p = a + j * size;
            void *q = a + (j + 1) * size;
            if (cmp(p, q) > 0) {
                swap_bytes(p, q, size);
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}
```

---

## 阶段七 · 算法专题（题 41–52）

> 这一阶段含 12 个新题型（41–52）、20 道题例；另有 2 道字符串匹配题并入第 20 题「子串查找」。
> 每个新题型下用「例 41-1、41-2…」区分同考点题例；括号里的「PTA 原索引」用于回查题库。

| 题型 | 同考点题例（PTA 原索引） | 核心模型 / 先看什么 | 方法数 |
|---|---|---|---|
| **41 · 滑动窗口** | 最短达标区间（10） / 爆气球定长覆盖（159） / 窗口极值（180） | 正权最短达标区间 / 定长覆盖 / 窗口最值：双指针、前缀和二分、单调队列 | 6 |
| **42 · 矩阵置零** | 矩阵置零（22） | 先标记后写：O(m+n) 行列标记 / 借首行首列 O(1) 原地标记 | 2 |
| **43 · 置换环** | 与零交换（133） | 只能和 0 交换的复原：位置映射贪心模拟 / 排列循环分解 | 2 |
| **44 · 逆序对** | 归并排序求逆序对（213） / 子数组反转的逆序对贡献（170） | 归并分治计数 / 值域树状数组；子数组反转的贡献公式 | 4 |
| **45 · 0-1 背包** | 整数重量离散背包（231） / 打卡奖励（173） / 实数重量 0-1 背包（341） | 二维/一维逆推、按金币数的最小耗时 DP、回溯剪枝与分支限界 | 8 |
| **46 · 最长公共子序列** | 最长公共子序列（330） | 二维 DP 回溯输出方案 / Hirschberg 线性空间分治还原 | 2 |
| **47 · 树的同构** | 树的同构（184） | 递归双指针配对 / 括号串规范表示 | 2 |
| **48 · 拓扑排序** | 拆积木（202） | 网格依赖转 DAG：隐式释放 + 小根堆 / 显式建边 + 线段树 | 2 |
| **49 · 关键路径** | 求关键活动（313） | AOE 网：Kahn 拓扑 + ve/vl 正反 DP / 三色 DFS 正反 DP | 2 |
| **50 · 对顶堆** | 对顶堆中位数（352） | 小半最大堆 + 大半最小堆：即时平衡 / 延迟再平衡 | 2 |
| **51 · 回溯与分支限界** | 分书（327） / N 皇后（328） / 旅行商（329） | 分书 used[] 回溯/位掩码 DP；N 皇后冲突数组/位掩码；TSP 分支限界/Held-Karp | 6 |
| **52 · 区间调度** | 带权活动安排（331） / 教室安排（332） | 带权活动用前缀/后缀 DP + 二分；最少教室数 = 最大重叠，双指针/小根堆 | 4 |
| **合计** | **20 道题例** | **12 个新题型；另有 2 道并入第 20 题** | **42** |

> 题面与复杂度均以仓库中的 PTA 原题页为准；原页文字若有歧义或与参考代码不一致，已在对应题目的「核心思路」或「坑」里明确标注。
> 函数题的完整程序都保留了原函数签名并附本地驱动 `main`；实际提交时只需复制该函数及其依赖，不要把驱动一起交。

---

### 第 41 题 · 滑动窗口：最短区间、定长覆盖与极值

#### 例 41-1 · 最短达标区间（PTA 原索引 10）

**定位**：正数数组上的“最短达标连续段”，同时练滑动窗口、前缀和二分与指针输出参数。

**题面**：

已知某人连续 $n$ 天的步数，以及一个目标步数 $s$。请找出一段连续的日期，使这段时间的步数总和不小于 $s$，并且包含的天数尽可能少。

如果有多段日期的天数同为最少，选择开始日期最早的一段。如果所有天的步数加起来仍不足 $s$，则表示无法达标。日期从第 1 天开始编号。

- `steps`：每天的步数。
- `n`：天数。
- `s`：目标步数。
- `start`、`end`：通过指针返回所选日期段的开始、结束日期。
- 返回值：能达标时返回最少天数，并写入开始、结束日期；无法达标时返回 `0`，并将开始、结束日期均设为 `0`。函数不进行输入输出。
- 数据范围：`1 <= n <= 100000`；每天的步数为 `1` 至 `10000`；`1 <= s <= 1000000000`。
- 函数接口：`int find_days(int *steps, int n, int s, int *start, int *end);`
- 本地驱动的输入输出：第一行 `n s`，第二行 `n` 个步数；输出 `days start end`。

原页截图未附官方样例，以下为原页自测数据（非官方）：

| 输入（第一行；第二行） | 输出 | 说明 |
|---|---|---|
| `5 7`；`1 2 3 4 5` | `2 3 4` | 第 3–4 天合计 7，与第 4–5 天的 9 同为 2 天，选更早的第 3 天 |
| `5 5`；`1 2 3 4 5` | `1 5 5` | 第 5 天单独达到 5 |
| `5 16`；`1 2 3 4 5` | `0 0 0` | 总和仅 15，不足 16 |
| `4 3`；`2 1 1 2` | `2 1 2` | 两段长度 2 都合计 3，选更早的第 1–2 天 |
| `5 7`；`4 1 3 2 5` | `2 4 5` | 最短是第 4–5 天 `2 + 5 = 7` |

**核心思路**：

步数全为正数，固定左端时区间和随右端右移严格增加，因此可以用双指针，也可以在前缀和上二分。两种做法都从左到右考察起点或右端，并且只在长度**严格变小**时更新，从而保留并列中最早的开始日期；最后把 0 起始下标统一加 1。区间和用 `long long`。

原题为函数题：实际提交只粘贴 `find_days` 函数，下面每份带 `main` 的完整程序用于本地编译验证。

```mermaid
flowchart LR
    R["右端 right 加入 sum"] --> W{"sum >= s ?"}
    W -->|"是"| C["记录最短；左端右移并扣值"]
    C --> W
    W -->|"否"| N["right 前进一步"]
```

##### 方法 A · 滑动窗口（O(n) 时间，O(1) 额外空间）

窗口 `[left, right]` 的和达到 `s` 后不断右移 `left` 并扣掉离开值，直到再次小于 `s`。`right` 与 `left` 都只增不减，每个元素至多进出窗口一次；每个可行窗口都会被检查，长度相同时不覆盖已有答案。

```c
#include <stdio.h>

int find_days(int *steps, int n, int s, int *start, int *end)
{
    int left = 0;
    int best_len = n + 1;
    int best_start = 0, best_end = 0;
    long long sum = 0;

    for (int right = 0; right < n; ++right) {
        sum += steps[right];
        while (left <= right && sum >= (long long)s) {
            int len = right - left + 1;
            if (len < best_len) {
                best_len = len;
                best_start = left;
                best_end = right;
            }
            sum -= steps[left++];
        }
    }

    if (best_len == n + 1) {
        *start = 0;
        *end = 0;
        return 0;
    }
    *start = best_start + 1;
    *end = best_end + 1;
    return best_len;
}

int main(void)
{
    static int steps[100000];
    int n, s;
    int start, end, days;

    if (scanf("%d %d", &n, &s) != 2) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &steps[i]) != 1) return 0;
    }

    days = find_days(steps, n, s, &start, &end);
    printf("%d %d %d\n", days, start, end);
    return 0;
}
```

##### 方法 B · 单调前缀和 + 二分（O(n log n) 时间，O(n) 空间）

定义 `pref[0] = 0`、`pref[i + 1] = pref[i] + steps[i]`。因步数为正，`pref` 严格递增；枚举左端 `left`，二分第一个满足 `pref[r + 1] - pref[left] >= s` 的 `r`，即该左端下的最短可行段。左端从小到大枚举且仅在更短时更新，自然得到最早的起点。

```c
#include <stdio.h>

int find_days(int *steps, int n, int s, int *start, int *end)
{
    static long long pref[100001];
    pref[0] = 0;
    for (int i = 0; i < n; ++i) {
        pref[i + 1] = pref[i] + steps[i];
    }

    int best_len = n + 1, best_start = 0, best_end = 0;
    for (int left = 0; left < n; ++left) {
        long long target = pref[left] + (long long)s;
        int lo = left + 1, hi = n;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (pref[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        if (lo <= n && pref[lo] >= target) {
            int len = lo - left;
            if (len < best_len) {
                best_len = len;
                best_start = left;
                best_end = lo - 1;
            }
        }
        if (pref[n] - pref[left] < (long long)s) break;
    }

    if (best_len == n + 1) {
        *start = 0;
        *end = 0;
        return 0;
    }
    *start = best_start + 1;
    *end = best_end + 1;
    return best_len;
}

int main(void)
{
    static int steps[100000];
    int n, s;
    int start, end, days;

    if (scanf("%d %d", &n, &s) != 2) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &steps[i]) != 1) return 0;
    }

    days = find_days(steps, n, s, &start, &end);
    printf("%d %d %d\n", days, start, end);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A 滑动窗口 | O(n) | O(1)，不计输入 | 非负数，最优；只需找最短段 |
| B 前缀和二分 | O(n log n) | O(n) | 前缀单调时直观；便于扩展为多次区间和查询 |

##### 坑

1. 并列要选最早开始：只在 `len < best_len` 时更新，不要写 `<=`。
2. 返回的是天数，但 `start`、`end` 是 1 起始的日期；失败时返回 `0` 且两个输出指针都要写成 `0`。
3. 累加用 `long long`，比较时把 `s` 转成 `long long`；不要用 `int` 硬扛边界相加。
4. 滑动窗口依赖步数为正；出现 0 或负数时“右移右端，和必增”等性质不再成立。
5. 二分的候选下标是前缀下标 `lo`，右端数组下标是 `lo - 1`，区间长度是 `lo - left`，三者不要混。

##### 变体自测

1. 如果步数允许为负，滑动窗口和前缀二分分别会怎样失效？可以改用哪些模型？
2. 如果并列时要求选**结束日期最晚**的一段，更新条件应怎样改？
3. `n = 1`、`steps[0] = 3`、`s = 4` 时应输出什么？
4. 如果要求输出所有天数最少且起点最早的区间，应如何改？
---

#### 例 41-2 · 爆气球：定长区间最多覆盖（PTA 原索引 159）

**定位**：升序坐标上的定长闭区间覆盖，练双指针滑动窗口与“区间最大重叠”事件扫描。

**题面**：

爆气球对孩子们来说是很好玩的游戏。假设有 `n` 只气球被布置在一条直线上，游戏的目标很简单，就是爆掉尽可能多的气球。但是这里加一条特殊的规则——你只能跳一次。假设聪明的娃穿了件浑身带刺的衣服，跳到某个位置，躺平，这样气球只要碰到娃身体的任何部分都会立刻爆炸。任务就是告诉娃应该跳到哪里，才能一次爆掉最多的气球。

按原页样例与参考解法，从落点 `x` 躺平可覆盖闭区间 `[x, x + h]` 上的气球。

- 输入格式：第一行有两个正整数 `n`（`n <= 10^5`）为气球数量、`h`（`h <= 10^3`）为孩子伸直双臂能达到的高度；第二行给出 `n` 个整数，每个对应一只气球在直线轴上的坐标。题目保证坐标按递增顺序给出，所有坐标值在 `[-10^6, 10^6]` 区间内。
- 输出格式：一行输出孩子跳跃的位置坐标，使跳到这里躺平能爆掉最多气球；随后输出能爆掉的气球最大数量。若坐标不唯一，输出最小的那个值。一行中的数字间应有 1 个空格，行首尾不得多余空格。

输入样例：

```text
11 120
-120 -40 0 80 122 140 160 220 240 260 300
```

输出样例：

```text
120 5
```

原页附注：

> 注意：跳到从 120 到 140，或 240 到 260 之间的任何位置，都可以爆掉 5 只气球，所以 120 作为最小的坐标被输出。

**核心思路**：

以覆盖闭区间 `[x, x + h]` 建模：固定右端气球 `j`、让窗口左端尽量靠右，窗口内坐标差不超过 `h` 的连续气球可同时被覆盖。要得到该组气球的最小落点，把覆盖区间右端压在 `a[j]` 上，落点就是 `a[j] - h`；按 `j` 递增，第一次达到最终最大数量时给出的就是最小落点。或者反过来，把每只气球看成“能爆掉它的落点集合” `[a[i] - h, a[i]]`，问题变成求闭区间最大重叠点，扫描端点即可。

> 源页存疑：原页附注“从 120 到 140 或 240 到 260 之间任何位置都可以”与 `[x, x+h]` 模型对不上。按该模型，样例达到 5 只的落点并集是 `[120, 122] ∪ {140}`（例如 123 落在 `[123, 243]` 只有 4 只）；对应的覆盖区间右端点才是 `[240, 242] ∪ {260}`。下面以原页参考代码、样例输出 120 5 为准建模。

##### 方法 A · 排序 + 双指针滑动窗口（O(n) 时间，O(1) 额外空间）

气球坐标已升序，不用再排序。对每个右端 `j`，`while` 把左端 `i` 右移到 `a[j] - a[i] <= h`，此时 `i..j` 是覆盖 `a[j]` 且左端最靠右的最大窗口，数量为 `j - i + 1`。只有数量严格大于历史最大值才更新答案与 `a[j] - h`：`j` 递增使候选落点不降，因此并列时自然保留最小的落点。

```c
#include <stdio.h>

#define MAXN 100005

static int a[MAXN];

int main(void)
{
    int n, h;
    if (scanf("%d %d", &n, &h) != 2) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1) return 0;
    }

    int left = 0;
    int best = 0;
    int bestX = 0;

    for (int right = 0; right < n; ++right) {
        while (left <= right && a[right] - a[left] > h) ++left;
        int count = right - left + 1;
        if (count > best) {
            best = count;
            bestX = a[right] - h;
        }
    }

    printf("%d %d\n", bestX, best);
    return 0;
}
```

##### 方法 B · 落点区间最大重叠扫描（O(n log n) 时间，O(n) 空间）

气球 `i` 能被落点 `x` 爆掉，当且仅当 `a[i] - h <= x <= a[i]`。把每只气球变成一条闭区间，生成两个事件：左端点 `a[i] - h` 时活跃数加 1，右端点 `a[i]` 时活跃数减 1。按坐标升序扫描；同一坐标内先结算所有“进入”再结算所有“离开”，因为两端都算覆盖。活跃数首次严格增大时的坐标就是并列中最小的落点。

```c
#include <stdio.h>
#include <stdlib.h>

#define MAXN 100005

typedef struct {
    int x;
    int delta;
} Event;

static Event events[2 * MAXN];

static int cmp_event(const void *pa, const void *pb)
{
    const Event *a = pa;
    const Event *b = pb;
    if (a->x < b->x) return -1;
    if (a->x > b->x) return 1;
    return 0;
}

int main(void)
{
    int n, h;
    if (scanf("%d %d", &n, &h) != 2) return 0;

    int m = 0;
    for (int i = 0; i < n; ++i) {
        int x;
        if (scanf("%d", &x) != 1) return 0;
        events[m].x = x - h;
        events[m].delta = 1;
        ++m;
        events[m].x = x;
        events[m].delta = -1;
        ++m;
    }

    qsort(events, (size_t)m, sizeof events[0], cmp_event);

    int active = 0, best = 0, bestX = 0;
    int k = 0;
    while (k < m) {
        int x = events[k].x;
        int add = 0, remove = 0;
        while (k < m && events[k].x == x) {
            if (events[k].delta > 0) ++add;
            else ++remove;
            ++k;
        }

        active += add;                 /* 闭区间：先算左端进入 */
        if (active > best) {
            best = active;
            bestX = x;
        }
        active -= remove;              /* 再算右端离开；得分为 x 处覆盖数 */
    }

    printf("%d %d\n", bestX, best);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A 升序双指针 | 输入已升序时 O(n) | O(1)，不计输入数组 | 原题直接可用；最简、常数最小 |
| B 区间事件扫描 | O(n log n) | O(n)，`2n` 个事件 | 不要求已排序；也是“区间最大重叠 / 最少点覆盖”的通用模板 |

##### 坑

1. 落点区间是闭区间 `[x, x + h]`：气球跨度恰好等于 `h` 也要算进去，滑动窗口用 `> h` 才缩，不要写成 `>= h`。
2. 候选落点是 `a[right] - h`，不是 `a[right]`、`a[left]`；负坐标也要按有符号整数正常输出。
3. 数量并列时要最小落点，只有 `count > best` 才更新；`count == best` 时不要覆盖 `bestX`。
4. 事件扫描中同一坐标的“进入”必须在“离开”之前结算：一个区间在右端点 `a[i]` 仍算覆盖，另一个区间也可能刚好从该点开始。
5. 源页附注存在前述歧义；按 `[x, x+h]` 模型，样例 5 只气球的最小落点是 120，不是 240 或 260。不要把附注中的数字范围当公式。
6. 方法 A 依赖坐标已升序；若输入乱序，应先排序或改用方法 B。`n = 1` 时输出 `a[0] - h 1`。

##### 变体自测

1. 若并列时要求输出**最大**落点，方法 A 的更新条件与候选落点应如何改？
2. 如果 `h = 0`，且坐标无重复，答案是什么？
3. 样例中落点 120、122、123、140、240、260 分别爆掉几只？由此解释源页附注的问题。
4. 如果孩子躺下覆盖长度是 `2h`，两种方法各改哪里？
---

#### 例 41-3 · 滑动窗口的极值（PTA 原索引 180）

**定位**：固定长度的窗口最大值，练单调双端队列与 O(n) 分块前缀/后缀最大值这两套线性算法。

**题面**：

给定一个数组和一个整数 `k`，请设计一个线性时间的算法来计算每个长度为 `k` 的相邻子数组的最大值。

设长度为 `k` 的相邻子数组的左端点为 `left`，则其右端点就是 `left + k - 1`，称区间 `[left, left + k - 1]` 为一个观察窗口。令 `left` 从数组下标 0 开始向右滑动，则观察窗口相应向右滑动。要求输出滑动过程中每个窗口内的最大值。例如 `k = 3` 时，数组 `{1, 2, 3, 1, 4, 5, 2, 3, 6}` 的输出为 `{3, 3, 4, 5, 5, 5, 6}`。

- 输入格式：第一行给出正整数 `n`（`2 < n <= 10^5`）和 `k`（`1 < k <= 10^4` 且 `k < n`）；下一行给出 `n` 个数组中的数字，是不超过 `10^9` 的正整数，数字间以空格分隔。
- 输出格式：一行输出从左到右每个长度为 `k` 的相邻子数组的最大值，数字间以 1 个空格分隔，行首尾不得有多余空格。

输入样例：

```text
9 3
1 2 3 1 4 5 2 3 6
```

输出样例：

```text
3 3 4 5 5 5 6
```

**核心思路**：

原题明确要求线性时间，所以下面两种正解均为 O(n)：方法 A 用单调双端队列维护“当前窗口内的候选最大值”；方法 B 把数组按 `k` 个一组分块，预处理块内前缀最大值与后缀最大值，每个窗口横跨至多两个块，取两部分最大值即可。O(n log n) 的堆虽然能过规模，但不满足题面的“线性时间”要求，不列为最终模板。

##### 方法 A · 单调双端队列（O(n) 时间，总空间 O(n)，队列 O(k)）

队列存下标 `dq[head..tail-1]`，对应的 `a` 值从队首到队尾严格递减，因此队首永远是当前窗口最大值。读入 `a[i]` 时，先弹出队尾所有值 `<= a[i]` 的下标（它们既不可能再当最大值，过期判断也不需要它们），再把 `i` 入队；接着弹出队首所有已滑出窗口 `[i-k+1, i]` 的下标。窗口形满后输出 `a[dq[head]]`。每个下标至多入队、出队一次，总计 O(n)。

```c
#include <stdio.h>

#define MAXN 100005

static int a[MAXN];
static int dq[MAXN];

int main(void)
{
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;

    int head = 0, tail = 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1) return 0;

        while (head < tail && a[dq[tail - 1]] <= a[i]) --tail;
        dq[tail++] = i;

        while (head < tail && dq[head] < i - k + 1) ++head;

        if (i >= k - 1) {
            if (i > k - 1) putchar(' ');
            printf("%d", a[dq[head]]);
        }
    }
    putchar('\n');
    return 0;
}
```

##### 方法 B · 分块前后缀最大值（O(n) 时间，O(n) 空间）

把数组按下标每 `k` 个分成一块。`prefix[i]` 是 `i` 所在块从头到 `i` 的最大值（每到 `i % k == 0` 就用 `a[i]` 重置）；`suffix[i]` 是 `i` 所在块从 `i` 到块尾的最大值（在块尾 `(i+1) % k == 0` 或数组末尾 `n-1` 重置）。长度恰为 `k` 的窗口 `[left, left+k-1]` 要么正好是一整块，要么横跨相邻两块；后一种情形下它正好由 `suffix[left]` 覆盖的“左块后缀”和 `prefix[left+k-1]` 覆盖的“右块前缀”拼成，取两者较大值即可。三趟线性扫描，无队列。

```c
#include <stdio.h>

#define MAXN 100005

static int a[MAXN];
static int prefix_max[MAXN];
static int suffix_max[MAXN];

int main(void)
{
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1) return 0;
    }

    for (int i = 0; i < n; ++i) {
        if (i % k == 0) prefix_max[i] = a[i];
        else prefix_max[i] = prefix_max[i - 1] > a[i] ?
                             prefix_max[i - 1] : a[i];
    }

    for (int i = n - 1; i >= 0; --i) {
        if (i == n - 1 || (i + 1) % k == 0) suffix_max[i] = a[i];
        else suffix_max[i] = suffix_max[i + 1] > a[i] ?
                             suffix_max[i + 1] : a[i];
    }

    for (int left = 0; left + k <= n; ++left) {
        int right = left + k - 1;
        int answer = prefix_max[right] > suffix_max[left] ?
                     prefix_max[right] : suffix_max[left];
        if (left > 0) putchar(' ');
        printf("%d", answer);
    }
    putchar('\n');
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A 单调双端队列 | O(n) | O(n) 输入数组 + O(k) 队列；可改在线读入 | 流式数据、窗口最大值/最小值通用模板 |
| B 分块前后缀最大值 | O(n) | O(n)，`prefix_max` 与 `suffix_max` | 离线、定长窗口；三趟顺序扫描，无需双端队列；也适用于结合律运算 |

##### 坑

1. 单调队列存的是**下标**而不是值；存值无法判断队首是否已滑出窗口。
2. 弹队尾用 `<=`：相等也用新下标替换旧下标，可避免旧下标滞留；单调性对应值从队首到队尾严格递减。
3. 必须先入队再检查/弹出队首过期下标；这里用 `while` 比 `if` 更稳妥。队首出队后仍有元素，因为刚入队的 `i` 始终在窗口内。
4. 分块法的 `prefix_max` 在每块起点（`i % k == 0`）重置，`suffix_max` 在每个块尾（`(i+1) % k == 0` 或 `i == n-1`）重置；最后一块不足 `k` 个也必须正确重置。
5. 窗口数是 `n - k + 1`，循环条件写 `left + k <= n`；输出不能有行首空格或行末空格，但在每个数字之间必须有一个空格。
6. 原题要求线性算法；`O(n log n)` 的堆或者暴力的 `O(nk)` 不是这里的正解模板（`k` 可达 `10^4`，`nk` 可达 `10^9`）。

##### 变体自测

1. 如果把“最大值”改为“最小值”，方法 A 的哪个比较符号要改？方法 B 要改哪些取最大操作？
2. 为什么固定长度 `k` 的窗口在按 `k` 分块后至多跨越两个块？长度改成 `k+1` 时还成立吗？
3. 样例中 `i = 5` 入队前，单调队列内可能有哪些下标？入队后又有哪些？
4. 如果要求同时输出最大值及其最左下标，两种方法各需要额外记录什么？

---

### 第 42 题 · 矩阵置零

#### 例 42-1 · 矩阵置零（PTA 原索引 22）

**定位**：二维数组的“先标记、后修改”范式，以及借首行首列把标记空间压到 O(1) 的原地技巧。

**题面**：

本题要求实现一个函数，将一个二维矩阵中所有为 `0` 的元素所在行和列的元素全部置为 `0`。

- 函数接口：`void SetZero(int A[m][n]);`
- `m` 为矩阵行数，`n` 为矩阵列数，二者为裁判程序已定义的全局变量；`1 <= m,n <= 100`。
- 本地驱动输入：第一行 `m n`，随后 `m` 行每行 `n` 个整数，构成矩阵。
- 本地驱动输出：调用 `SetZero` 后按行输出矩阵；同行数字以一个空格分隔，行末换行。

输入样例 1：

```text
3 4
1 2 3 4
5 0 7 8
0 10 11 12
```

输出样例 1：

```text
0 0 3 4
0 0 0 0
0 0 0 0
```

输入样例 2：

```text
4 5
1 2 3 4 5
6 0 8 9 10
11 12 13 14 15
0 17 18 19 20
```

输出样例 2：

```text
0 0 3 4 5
0 0 0 0 0
0 0 13 14 15
0 0 0 0 0
```

**核心思路**：

不能边扫描边置零：新写出的 0 会被后续扫描误认成“原本的 0”，造成整矩阵连锁清零。必须先完整收集“哪些原始行、哪些原始列含 0”，再第二遍统一修改。方法 A 直接开行列标记数组；方法 B 把第 0 行、第 0 列借来当标记区，另用两个布尔量保护它们原有信息。

原题为函数题：实际提交只粘贴 `SetZero` 函数；`m`、`n` 已由裁判程序定义，下面程序自带同名全局变量和驱动 `main` 供本地验证。

##### 方法 A · 行列标记数组（O(mn) 时间，O(m+n) 额外空间）

第一遍只记录：遇到 `A[i][j] == 0` 就令 `row[i] = col[j] = 1`，绝不修改矩阵。第二遍若某位置所在行或列被标记，就把它写成 0；标记数组初始化为全 0。

```c
#include <stdio.h>

int m, n;

void SetZero(int A[m][n])
{
    int row[100] = {0};
    int col[100] = {0};

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (A[i][j] == 0) {
                row[i] = 1;
                col[j] = 1;
            }
        }
    }

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (row[i] || col[j]) A[i][j] = 0;
        }
    }
}

int main(void)
{
    if (scanf("%d %d", &m, &n) != 2) return 0;
    int A[m][n];
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (scanf("%d", &A[i][j]) != 1) return 0;
        }
    }

    SetZero(A);

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j > 0) putchar(' ');
            printf("%d", A[i][j]);
        }
        putchar('\n');
    }
    return 0;
}
```

##### 方法 B · 借首行首列原地标记（O(mn) 时间，O(1) 额外空间）

先用两个变量记下第 0 行、第 0 列本来是否含 0；再扫描内部 `1..m-1 × 1..n-1`，遇到 0 就把 `A[i][0]` 和 `A[0][j]` 写成 0 作为标记。随后用首行首列标记清内部，最后按两个变量决定是否清首行、首列。只用常数个布尔量，额外空间 O(1)。

```c
#include <stdio.h>

int m, n;

void SetZero(int A[m][n])
{
    int first_row_has_zero = 0;
    int first_col_has_zero = 0;

    for (int j = 0; j < n; ++j) {
        if (A[0][j] == 0) first_row_has_zero = 1;
    }
    for (int i = 0; i < m; ++i) {
        if (A[i][0] == 0) first_col_has_zero = 1;
    }

    for (int i = 1; i < m; ++i) {
        for (int j = 1; j < n; ++j) {
            if (A[i][j] == 0) {
                A[i][0] = 0;
                A[0][j] = 0;
            }
        }
    }

    for (int i = 1; i < m; ++i) {
        for (int j = 1; j < n; ++j) {
            if (A[i][0] == 0 || A[0][j] == 0) A[i][j] = 0;
        }
    }

    if (first_row_has_zero) {
        for (int j = 0; j < n; ++j) A[0][j] = 0;
    }
    if (first_col_has_zero) {
        for (int i = 0; i < m; ++i) A[i][0] = 0;
    }
}

int main(void)
{
    if (scanf("%d %d", &m, &n) != 2) return 0;
    int A[m][n];
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (scanf("%d", &A[i][j]) != 1) return 0;
        }
    }

    SetZero(A);

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j > 0) putchar(' ');
            printf("%d", A[i][j]);
        }
        putchar('\n');
    }
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A 行列标记数组 | O(mn) | O(m+n) | 最直观、不易错；64 MB 下完全够用 |
| B 首行首列原地标记 | O(mn) | O(1) | 面试追问“原地、常数空间”；必须额外保护首行首列 |

##### 坑

1. 不要边扫边清：第一行或第一列刚被写成 0，就可能被误当成原始 0，把其他行列也连锁清掉。
2. 方法 A 的 `row`、`col` 必须初始化为 0；`int row[100] = {0}` 才会全部清零。
3. 方法 B 必须在用首行首列作标记**之前**记下它们原来是否含 0；否则无法区分“原生的 0”和“后来借用的标记 0”。
4. 方法 B 的最后两步顺序不能漏：即使首行原先没有 0，若某列内部有 0，首行对应的格子已经因列标记被写 0，这是正确的；但首列其余格不能仅因标记 0 被全清，必须看 `first_col_has_zero`。
5. `m == 1` 或 `n == 1` 时内部循环不执行，方法 B 仍靠两个布尔量正确清整行或整列；不要以为此时“无内部元素”就提前返回。
6. 函数签名中的 `m`、`n` 来自文件作用域全局变量；若在函数内再声明同名局部变量，会遮蔽它们并破坏变长数组寻址。

##### 变体自测

1. `m = 1, n = 1` 且矩阵为 `{{0}}` 或 `{{5}}`，输出分别是什么？
2. 若矩阵只有第 0 行的一个原始 0，为什么方法 B 不能省略 `first_row_has_zero`？
3. 方法 B 若改用某个特殊整数（如 `INT_MIN`）当哨兵，而矩阵允许任意 `int`，会出现什么问题？
4. 如果要置零的是“值为 1 的元素所在的整行整列”，两种模板需要改哪里？

---

### 第 43 题 · 置换环：与零交换

#### 例 43-1 · 与零交换（PTA 原索引 133）

**定位**：排列的循环分解；把“只能和 0 交换”的限制转成环长计数，练清“值”与“下标”的区别。

**题面**：

将 `{0, 1, 2, ..., N-1}` 的任意一个排列进行排序并不困难，这里加一点难度，要求你只能通过一系列的 `Swap(0, *)` —— 即将一个数字与 `0` 交换 —— 的操作，将初始序列增序排列。例如对于初始序列 `{4, 0, 2, 1, 3}`，可以通过下列操作完成排序：

- `Swap(0, 1)` → `{4, 1, 2, 0, 3}`
- `Swap(0, 3)` → `{4, 1, 2, 3, 0}`
- `Swap(0, 4)` → `{0, 1, 2, 3, 4}`

本题要求你找出将前 `N` 个非负整数的给定排列进行增序排序所需要的最少的与 `0` 交换的次数。

- 输入格式：第一行给出正整数 `N`（`N <= 10^5`）；随后一行给出 `{0, 1, 2, ..., N-1}` 的一个排列，数字间以空格分隔。
- 输出格式：在一行中输出将给定序列进行增序排序所需要的最少的与 `0` 交换的次数。
- 注意：`Swap(0, x)` 交换的是**数值** 0 与**数值** x，不是下标 0 与下标 x。

输入样例：

```text
10
3 5 7 2 6 4 9 0 8 1
```

输出样例：

```text
9
```

**核心思路**：

把排列看成映射“下标 → 该位置上的值”，它分解成若干不相交的循环。一次 `Swap(0, x)` 交换的是值 0 与值 x，等价于调整零所在位置和值 x 所在位置。于是可以模拟“每次让一个值归位”，也可以直接数每个循环的长度。两者都是 O(N) 时间、O(N) 空间，N 可达 10^5。

##### 方法 A · 位置映射 + 贪心模拟（O(N) 时间，O(N) 空间）

记 `pos[v]` 为值 `v` 当前的下标。若 0 不在下标 0，设它在下标 `p`；下标 `p` 上正确应放的值就是 `p`，把值 0 与值 `p` 交换即可让值 `p` 归位。若 0 已在下标 0 但数组未排好，任选一个未归位的值 `i` 与 0 交换，相当于让 0“走进”它的循环，之后再逐个归位；指针 `i` 单调右扫保证总时间线性。

```c
#include <stdio.h>

#define MAXN 100005

static int pos[MAXN];

int main(void)
{
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; ++i) {
        int value;
        if (scanf("%d", &value) != 1) return 0;
        pos[value] = i;
    }

    int answer = 0;
    int i = 1;
    for (;;) {
        /* 0 在下标 p：把值 p 换到位置 p，0 移到值 p 原来的位置 */
        while (pos[0] != 0) {
            int p = pos[0];
            pos[0] = pos[p];
            pos[p] = p;
            ++answer;
        }

        /* 0 已在下标 0：找下一个尚未归位的值，与 0 交换以进入它的循环 */
        while (i < n && pos[i] == i) ++i;
        if (i == n) break;

        pos[0] = pos[i];
        pos[i] = 0;
        ++answer;
    }

    printf("%d\n", answer);
    return 0;
}
```

##### 方法 B · 排列循环分解计数（O(N) 时间，O(N) 空间）

设含 0 的循环长度为 `L0`：若 `L0 = 1` 无需操作，否则用 `L0 - 1` 次交换即可把该循环全部归位。对于不含 0 的循环，长度 `L >= 2` 时先花 1 次交换让 0 进入该环，合并后的环再花 `L` 次排好，共 `L + 1` 次；其他环中的固定点（`L = 1`）本来就在正确位置，不操作。用访问数组一次遍历所有环并求和。

```c
#include <stdio.h>

#define MAXN 100005

static int a[MAXN];
static unsigned char seen[MAXN];

int main(void)
{
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1) return 0;
    }

    int answer = 0;
    for (int v = 0; v < n; ++v) {
        if (seen[v]) continue;

        int len = 0;
        for (int u = v; !seen[u]; u = a[u]) {
            seen[u] = 1;
            ++len;
        }

        if (v == 0) {
            answer += len - 1;             /* 零所在环 */
        } else if (len > 1) {
            answer += len + 1;             /* 不含零且非平凡的环 */
        }
    }

    printf("%d\n", answer);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A 位置映射模拟 | O(N) | O(N)，`pos` | 不想推公式、需要直观验证每一步；注意 `i` 只前进 |
| B 循环分解计数 | O(N) | O(N)，`a` + `seen` | 一眼得到闭合公式；也适合解释“为什么是最少” |

##### 坑

1. `Swap(0, p)` 不是交换下标 0 和下标 p；样例第一步把数值 1 与 0 交换即可验证，因此方法 A 的下标和值不要混用。
2. `pos[v]` 存的是值 `v` 的位置，不是位置 `v` 上的值；`a[i]` 才表示位置 `i` 上的值。
3. 方法 A 当 0 已经在位置 0、但仍有环未归位时，必须额外做一次“进入环”的交换；漏掉这一步会少算每个非零非平凡环的 1 次。
4. 方法 B 的非零环只有 `L >= 2` 才加 `L + 1`；固定点不能也加 `L + 1`，否则答案虚增。
5. 方法 A 的扫描指针 `i` 要从上次停下的位置继续，而不是每次都从 1 重扫。
6. `N = 1`、排列为 `{0}` 时两种方法都应输出 `0`。

##### 变体自测

1. 若允许交换任意两个元素，最少交换次数与本题的公式相差在哪里？
2. `N = 6`，排列 `{0, 2, 1, 4, 5, 3}` 的循环长度各是多少？最少需要几次与 0 交换？
3. 为什么含 0 的环用 `L0 - 1` 次，而不含 0 的长度 `L` 环要用 `L + 1` 次？试着把交换过程画出来。
4. 如果要求每次还必须输出具体交换的两个值，循环分解法如何恢复操作序列？

---

### 第 44 题 · 逆序对：归并分治与树状数组

#### 例 44-1 · 归并排序兼求逆序对数量（PTA 原索引 213）

**定位**：归并分治在合并时顺便统计跨区间逆序对；另给值域树状数组的在线计数法，并与 $O(n^2)$ 暴力核对。

**题面**：

请编写程序，实现排序兼求逆序对数量的算法。**逆序对**是指：序列中两个元素 $a_i$ 和 $a_j$ 满足条件 $i < j$ 且 $a_i > a_j$，则被称为一个逆序对。

- 输入格式：首先给出一个正整数 $n$（$n \le 100$），随后一行给出 $n$ 个不超过 $10^3$ 的待排序正整数。同行数字间以空格分隔。
- 输出格式：首先在一行中输出 `count = x`，其中 `x` 为逆序对的个数。随后一行输出按非递减序排列好的有序序列。为简化输出处理，每个数字后面跟一个空格（末尾数字后也有一个空格）。

输入样例：

```text
9
3 7 9 1 4 6 2 5 8
```

输出样例（第二行末尾有一个空格）：

```text
count = 16
1 2 3 4 5 6 7 8 9 
```

**核心思路**：

- 方法 A：归并排序区间 `[lo, hi)`。合并时若右段当前元素 `a[j]` 小于左段当前元素 `a[i]`，则左段从 `i` 到 `mid-1` 的所有元素都大于 `a[j]`，一次产生 `mid - i` 个逆序对；相等时必须先取左边，不计逆序。
- 方法 B：从左到右扫描，值域树状数组维护此前各值的出现次数。扫到下标 `i` 的 `a[i]` 时，此前共 `i` 个数，其中不大于 `a[i]` 的有 `prefixSum(a[i])` 个，所以此前严格大于它的有 `i - prefixSum(a[i])` 个；统计后再把 `a[i]` 插入树状数组。最后用 `qsort` 排成非递减序。
- 暴力双重循环 $O(n^2)$ 只适合小数据对拍：原题 $n \le 100$ 虽然能过，但若 n 增大就会超时，不作为本笔记的正解模板。

```mermaid
flowchart LR
    A["递归排左半、右半"] --> B["合并：i 指左段，j 指右段"]
    B --> C{"a[i] <= a[j] ?"}
    C -->|"是"| D["取左边 a[i]，不计逆序"]
    C -->|"否"| E["取右边 a[j]，答案加 mid - i"]
    D --> B
    E --> B
```

##### 方法 A · 归并分治计数（O(n log n) 时间，O(n) 空间）

递归参数是左闭右开区间 `[lo, hi)`。每次取右段元素时把 `mid - i` 累加进 `long long invCount`；合并完成后写回原数组。递归深度 O(log n)，临时数组 O(n)。下面程序可直接编译运行。

```c
#include <stdio.h>

#define MAXN 105

static int a[MAXN], tmp[MAXN];
static long long invCount;

/* 归并排序 a[lo..hi)，合并时累加跨左右两段的逆序对。 */
static void mergeSort(int lo, int hi)
{
    int mid, i, j, k;

    if (hi - lo < 2) return;
    mid = (lo + hi) / 2;
    mergeSort(lo, mid);
    mergeSort(mid, hi);

    i = lo;
    j = mid;
    k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) {
            tmp[k++] = a[i++];          /* 相等时先取左边，不计逆序 */
        } else {
            invCount += mid - i;        /* a[i..mid-1] 都大于 a[j] */
            tmp[k++] = a[j++];
        }
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    for (k = lo; k < hi; ++k) a[k] = tmp[k];
}

int main(void)
{
    int n, i;

    if (scanf("%d", &n) != 1) return 0;
    for (i = 0; i < n; ++i) scanf("%d", &a[i]);

    mergeSort(0, n);
    printf("count = %lld\n", invCount);
    for (i = 0; i < n; ++i) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

##### 方法 B · 值域树状数组（O(n log MAXV + n log n) 时间，O(n + MAXV) 空间）

树状数组下标是元素值（1..1000）。查询 `prefixSum(x)` 得到此前值 ≤ x 的个数，用已扫描个数 `i` 减去它即为此前严格大于 `x` 的个数；再 `add(x)`。逆序对统计完后用标准库 `qsort` 排序。MAXV = 1000 很小，时间由每次树状数组 O(log 1000) 与排序 O(n log n) 决定。

```c
#include <stdio.h>
#include <stdlib.h>

#define MAXN 105
#define MAXV 1000

static int a[MAXN];
static int bit[MAXV + 1];   /* 值域树状数组：下标 1..MAXV */

static void add(int x)
{
    for (; x <= MAXV; x += x & -x) ++bit[x];
}

/* 此前已经插入的、值 <= x 的元素个数 */
static int prefixSum(int x)
{
    int s = 0;
    for (; x > 0; x -= x & -x) s += bit[x];
    return s;
}

static int cmpInt(const void *p, const void *q)
{
    int x = *(const int *)p;
    int y = *(const int *)q;
    return (x > y) - (x < y);
}

int main(void)
{
    int n, i;
    long long invCount = 0;

    if (scanf("%d", &n) != 1) return 0;
    for (i = 0; i < n; ++i) scanf("%d", &a[i]);

    /* 从左到右扫描：此前已扫过 i 个数，其中 > a[i] 的个数 = i - (<= a[i] 的个数)。 */
    for (i = 0; i < n; ++i) {
        invCount += (long long)i - prefixSum(a[i]);
        add(a[i]);
    }

    printf("count = %lld\n", invCount);
    qsort(a, (size_t)n, sizeof(a[0]), cmpInt);
    for (i = 0; i < n; ++i) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A 归并分治 | O(n log n) | O(n) 临时数组 + O(log n) 递归栈 | 通用、与排序合一；适合大 n 和在线排序 |
| B 值域树状数组 + qsort | O(n log MAXV + n log n)，MAXV = 1000 | O(n + MAXV) | 值域小且有上界；容易改成在线查询前缀计数；值域大时需离散化 |

##### 坑

1. 合并时相等必须取左边：`if (a[i] <= a[j]) tmp[k++] = a[i++];`。若写成 `<`，相等元素会被当成逆序计入。
2. 取右段 `a[j]` 时，与它构成逆序的是左段当前从 `i` 到 `mid-1` 的所有元素，增量是 `mid - i`；不要写成 1 或 `hi - j`。
3. 逆序对计数用 `long long`，输出用 `%lld`。本题 n ≤ 100 最大只有 4950，但写成 `int` 不利于扩展到更大的 n。
4. 输出第一行 `count = ` 的等号两侧各有一个空格；第二行每个数字后（包括最后一个）都要跟一个空格，然后才换行。
5. 树状数组要统计的是“此前严格大于 `a[i]`”的个数：先 `prefixSum(a[i])` 再 `add(a[i])`，顺序不能反；查询包含等号，相减的 `i` 是当前下标而不是 `i+1`。
6. 树状数组下标从 1 开始；本题元素是正整数，可以直接用值作下标；若值可能为 0 或负，需要偏移或离散化。
7. `qsort` 的比较函数用 `(x > y) - (x < y)`，不要用 `x - y`，避免大数相减溢出。
8. 暴力 $O(n^2)$ 只用于小数据核对，不是大数据正解；不要把它作为 PTA 模板。

##### 变体自测

1. 如果还要输出每个元素各自参与的逆序对数，归并合并阶段需要增加什么统计？
2. 若 $n$ 扩大到 $10^5$、$a_i$ 扩大到 $10^9$，方法 A 的计数类型和方法 B 的下标处理各要注意什么？
3. 若把逆序对定义中的 `>` 改成 `>=`（相等也算逆序），方法 A 的合并条件和树状数组的公式应怎样改？
4. 如果只要求逆序对数量、不要求输出排序后的序列，方法 A 和 B 分别可以省掉什么？
---

#### 例 44-2 · 逆序对：子数组反转后的总和（PTA 原索引 170）

**定位**：翻转子数组对逆序对的影响公式；一套 O(n²) 区间递推表，一套树状数组增量统计。

**题面**：

给定一个 `1` 到 `n` 的排列，我们已经学会了如何统计其中逆序对的个数。如果将其中一段连续子列逆转，又会有多少个逆序对呢？

例如给定序列 `{2, 1, 3}` 中有 1 个逆序对；将后 2 个数字逆转后得到 `{2, 3, 1}`，就有 2 个逆序对了。

- 输入格式：第一行给出正整数 `n`（`n <= 10^3`），随后一行给出 `1` 到 `n` 的一个排列 `{a_0, ..., a_{n-1}}`，数字间以空格分隔。
- 输出格式：对于每一对下标 `0 <= i <= j < n`，计算逆转从 `a_i` 到 `a_j` 的元素后序列中的逆序对个数。在一行中输出这 `n(n+1)/2` 个整数，按照 `i` 优先的顺序：前 `n` 个数字对应逆转 `{a_0, a_0}`、`{a_0, a_1}`、…、`{a_0, …, a_{n-1}}` 的结果；接着 `n-1` 个数字对应 `{a_1, a_1}`、`{a_1, a_2}`、…、`{a_1, …, a_{n-1}}`；以此类推。数字间以 1 个空格分隔，行首尾不得有多余空格。

输入样例：

```text
3
2 1 3
```

输出样例：

```text
1 0 2 1 2 1
```

**核心思路**：

设原序列逆序对总数为 `I0`，区间 `[i, j]` 内部原有逆序对数为 `inv(i, j)`，长度 `k = j - i + 1`。逆序只取决于任意两元素的相对先后：两端都在区间外，或恰有一个端点在区间内的点对，前后关系不变；只有区间内部 `C(k, 2)` 个点对的方向全部反转。因此：

`ans(i, j) = I0 - inv(i, j) + (C(k, 2) - inv(i, j)) = I0 - 2 * inv(i, j) + k(k - 1) / 2`

剩下的问题是高效求所有 `inv(i, j)`：方法 A 用二维递推一次性打表，方法 B 固定左端、右端逐个扩展并用树状数组在线数新增逆序对。

##### 方法 A · 区间逆序对递推表（O(n²) 时间，O(n²) 空间）

先 `O(n²)` 双重循环算 `I0`。令 `inv[i][i] = 0`；固定 `i` 从大到小，让 `j` 从 `i + 1` 递增，边扫边累计 `#{y ∈ [i+1, j] : a[i] > a[y]}`，记为 `cnt`。去掉首元素后的区间 `[i+1, j]` 已有 `inv[i+1][j]`，再把首元素引入的新逆序对数 `cnt` 加上，得到 `inv[i][j]`。表算完后按 `i` 从小到大、`j` 从小到大输出。

```c
#include <stdio.h>

#define MAXN 1005

static int a[MAXN];
static int inv[MAXN][MAXN];

int main(void)
{
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1) return 0;
    }

    long long I0 = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            if (a[i] > a[j]) ++I0;
        }
    }

    for (int j = 0; j < n; ++j) inv[j][j] = 0;
    for (int i = n - 2; i >= 0; --i) {
        int cnt = 0;
        for (int j = i + 1; j < n; ++j) {
            if (a[i] > a[j]) ++cnt;
            inv[i][j] = inv[i + 1][j] + cnt;
        }
    }

    int first = 1;
    for (int i = 0; i < n; ++i) {
        for (int j = i; j < n; ++j) {
            long long k = j - i + 1;
            long long ans = I0 - 2LL * inv[i][j] + k * (k - 1) / 2;
            if (!first) putchar(' ');
            first = 0;
            printf("%lld", ans);
        }
    }
    putchar('\n');
    return 0;
}
```

##### 方法 B · 固定左端 + 树状数组增量统计（O(n² log n) 时间，O(n) 空间）

`I0` 仍用双重循环求。枚举左端 `i`，清空存值的树状数组；右端 `j` 从 `i` 递增，先查询当前子列 `[i, j-1]` 中有多少个数不大于 `a[j]`，因为排列无重复，这等于“小于 `a[j]` 的个数”。此前共有 `j - i` 个元素，所以新增逆序对数为 `(j - i) - count_leq(a[j])`；把 `inv` 累加后，再将 `a[j]` 插入树状数组。每扩展一个 `j` 就能直接按 `i` 优先顺序输出答案。

```c
#include <stdio.h>
#include <string.h>

#define MAXN 1005

static int a[MAXN];
static int bit[MAXN];

static void bit_add(int index, int n)
{
    for (int x = index; x <= n; x += x & -x) ++bit[x];
}

static int bit_sum(int index)
{
    int result = 0;
    for (int x = index; x > 0; x -= x & -x) result += bit[x];
    return result;
}

int main(void)
{
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1) return 0;
    }

    long long I0 = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            if (a[i] > a[j]) ++I0;
        }
    }

    int first = 1;
    for (int left = 0; left < n; ++left) {
        memset(bit, 0, sizeof bit);
        long long inv = 0;
        for (int right = left; right < n; ++right) {
            int le = bit_sum(a[right]);
            inv += (long long)(right - left) - le;
            bit_add(a[right], n);

            long long k = right - left + 1;
            long long ans = I0 - 2LL * inv + k * (k - 1) / 2;
            if (!first) putchar(' ');
            first = 0;
            printf("%lld", ans);
        }
    }
    putchar('\n');
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A 区间递推表 | O(n²) | O(n²)，约 4 MB | `n <= 1000`；公式对称、容易写，不能边递推边按输出顺序打印 |
| B 树状数组逐左端扩展 | O(n² log n) | O(n) | 时间略高但内存很小；`i` 优先的输出顺序与枚举方向一致，可在过程中输出 |

##### 坑

1. 输出顺序是 **`i` 优先**；方法 A 递推时 `i` 从大到小，方向与输出相反，必须先把整张表算完再从头打印。
2. 只有区间**内部**点对反转；只恰有一个端点在区间内的点对前后顺序不变，不能把它们算进 `inv(i, j)`。
3. 公式里是 `I0 - 2 * inv(i, j) + C(k, 2)`；`C(k, 2)` 是区间内部总点对数，别误写成整个序列的点对数或漏掉 `-2 * inv`。
4. `i == j` 时 `k = 1`，`C(1, 2) = 0`、`inv = 0`，答案应为原序列的 `I0`。
5. 树状数组初值每个左端都要 `memset` 清空；必须先查询再插入 `a[right]`，且 `bit_add` 上界用 `n`。
6. 输出是恰好 `n(n+1)/2` 个数，只有数字之间才放空格，全部在同一行并在末尾换行；答案用 `long long` 打印。

##### 变体自测

1. `n = 1`、排列为 `{1}` 时，输出有几个数？值是多少？
2. 若原序列已经升序，翻转长度为 `k` 的子区间后逆序对数是多少？用公式验证。
3. 为什么逆序一个子区间会把内部每个 `(p, q)` 点对的逆序状态都翻转，而不会改变跨区间的点对？
4. 如果输出改为 `j` 优先（先所有 `j = 0` 的 `i`，再 `j = 1`），方法 A/B 各需要怎样调整？

---

### 第 45 题 · 0-1 背包：容量 DP、换维 DP 与分支限界

#### 例 45-1 · 整数重量限制下离散背包问题的动态规划解法（PTA 原索引 231）

**定位**：整数重量的小容量 0-1 背包；练二维 DP 的“不选/选”转移、倒推方案与一维逆推。

**题面**：给定总承重量为整数 $W$ 的背包和 $n$ 件物品，第 $i$ 件重量 $w_i$、价值 $v_i$。每件 $x_i\in\{0,1\}$，要求使 $\sum x_i v_i$ 最大且 $\sum x_i w_i\le W$。本题重量、价值均为整数，请你实现动态规划解法。输入第一行两个正整数 $n\le10^3$、$W\le500$；第二行 $n$ 个不超过 500 的正整数，为物品重量；第三行 $n$ 个不超过 $10^5$ 的正整数，为物品价值。同行数字以空格分隔。时间限制 150 ms，内存 64 MB。

输出第一行最大总价值；第二行输出最优方案分量 $(x_1,\dots,x_n)$，每个分量后跟一个空格。最优方案可能多种，输出任意一种即可。

样例输入：
```
5 11
1 2 5 6 7
1 6 18 22 28
```
样例输出：
```
40
0 0 1 1 0 
```

**核心思路**：
- 容量只到 $500$：状态必须带上“已用容量”或“剩余容量”，复杂度 $O(nW)$，与 $nW\le5\times10^5$ 匹配 150 ms。
- 原题要求输出方案，因此要么保留可回溯的二维表，要么在一维滚动时另存决策；不能只留最后一行数字。
- 价值都是正整数，总和最大 $10^8$，状态用 `int` 足够。

##### 方法 A · 二维 DP + 直接倒推（$O(nW)$ 时间，$O(nW)$ 空间）

`dp[i][j]` 为前 $i$ 件、容量不超过 $j$ 的最大价值；若不选第 $i$ 件继承 `dp[i-1][j]`，装得下时再用 `dp[i-1][j-w_i]+v_i` 更新。回溯从 $(n,W)$ 开始：若 `dp[i][j] > dp[i-1][j]`，说明第 $i$ 件被选中，记 `take[i]=1` 并令 `j-=w_i`，否则不选。约 2 MB 空间。

```c
#include <stdio.h>

#define MAXN 1000
#define MAXW 500

static int w[MAXN + 1], val[MAXN + 1], take[MAXN + 1];
static int dp[MAXN + 1][MAXW + 1];

int main(void)
{
    int n, W, i, j;

    if (scanf("%d %d", &n, &W) != 2) return 0;
    for (i = 1; i <= n; i++) scanf("%d", &w[i]);
    for (i = 1; i <= n; i++) scanf("%d", &val[i]);

    for (i = 1; i <= n; i++) {
        for (j = 0; j <= W; j++) {
            dp[i][j] = dp[i - 1][j];
            if (j >= w[i] && dp[i - 1][j - w[i]] + val[i] > dp[i][j])
                dp[i][j] = dp[i - 1][j - w[i]] + val[i];
        }
    }

    printf("%d\n", dp[n][W]);
    j = W;
    for (i = n; i >= 1; i--) {
        if (dp[i][j] > dp[i - 1][j]) {   /* 第 i 件带来了严格增益 */
            take[i] = 1;
            j -= w[i];
        }
    }
    for (i = 1; i <= n; i++) printf("%d ", take[i]);
    printf("\n");
    return 0;
}
```

##### 方法 B · 一维逆推 + 决策字节表（$O(nW)$ 时间，$O(nW)$ 字节辅助空间）

`dp[j]` 只保留当前物品集合在容量 $j$ 下的最大值；处理物品 $i$ 时 `j` 必须从 $W$ 降到 $w_i$，保证读取的 `dp[j-w_i]` 仍是上一阶段的值。若 `cand>dp[j]` 就更新并记 `take[i][j]=1`。回溯从 `(n,W)` 沿 `take` 表走；严格大于才覆盖，平局保留旧物品，方案仍合法，输出价值一致。表只用 `unsigned char`，约 0.5 MB，回溯规则比二维版多写一个表。

```c
#include <stdio.h>

#define MAXN 1000
#define MAXW 500

static int w[MAXN + 1], val[MAXN + 1];
static int dp[MAXW + 1];
static unsigned char take[MAXN + 1][MAXW + 1];
static unsigned char chosen[MAXN + 1];

int main(void)
{
    int n, W, i, j;

    if (scanf("%d %d", &n, &W) != 2) return 0;
    for (i = 1; i <= n; i++) scanf("%d", &w[i]);
    for (i = 1; i <= n; i++) scanf("%d", &val[i]);

    /* 每件物品只扫一次；容量必须从大到小，dp[j-w[i]] 才还是上一阶段的值。 */
    for (i = 1; i <= n; i++) {
        for (j = W; j >= w[i]; j--) {
            int cand = dp[j - w[i]] + val[i];
            if (cand > dp[j]) {
                dp[j] = cand;
                take[i][j] = 1;          /* 只在严格变好时记决策，平局保留旧解 */
            }
        }
    }

    printf("%d\n", dp[W]);
    j = W;
    for (i = n; i >= 1; i--) {
        if (take[i][j]) {
            chosen[i] = 1;
            j -= w[i];
        }
    }
    for (i = 1; i <= n; i++) printf("%d ", (int)chosen[i]);
    printf("\n");
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| 二维 DP + 倒推 | $O(nW)$ | $O(nW)$ 个 `int`，约 2 MB | 需要方案、想直接用上一个阶段比较 |
| 一维逆推 + 决策表 | $O(nW)$ | $O(W)$ 个 `int` + $O(nW)$ 字节，约 0.5 MB | 同样需要方案，想压缩数值表 |

##### 坑

1. 第二行方案每个分量后面都要一个空格，包括最后一个；输出完方案还要换行。示例里的最后一个空格是真实的，不要用交替空格输出漏掉。
2. 二维回溯只能比较 `dp[i][j]` 与 `dp[i-1][j]`；不能凭“装得下”或“价值为正”判断。平局时走“不选”分支，仍得到某个最优解。
3. 一维逆推要倒序 `j`；正序会让同一件物品被反复选，变成完全背包。
4. 二维回溯更新容量时 `j-=w[i]` 必须在 `j>=w[i]` 的前提下；能进入“选中”分支说明装得下。不要忘记 `take` 初始全 0，价值总和可能为 0。
5. 原题权重和时间限制下 $O(nW)$ 只有约 $5\times10^5$ 次转移；不要用枚举子集，$2^{1000}$ 不可行。若容量变成实数或很大，才考虑换状态。

##### 变体自测

1. 若要求“恰好装满 $W$”而不是“不超过 $W$”，初始 `dp` 和最终答案应如何改？
2. 容量 $W=0$、所有重量为正时，方案应该是什么？若允许零重量物品，应如何处理？
3. 如何把方法 A 的输出改成“字典序最小的方案”？比较时还要看哪些信息？
4. 若还要求输出所选物品总重量，如何在不增加渐近复杂度的前提下得到？
---

#### 例 45-2 · 拼题A打卡奖励（PTA 原索引 173）

**定位**：金币价值 $c_i\le 30$、总价值可控而总时长很大；练“按小权值做最轻代价 DP”，并对照容量维度是否划算。

**题面**：有 $N$ 张打卡卷，第 $i$ 张耗时 $m_i$ 分钟、完成后得 $c_i$ 枚金币；每张最多做一次，不允许提前交卷，活动总时长 $M$ 分钟。求最多能获得多少枚金币。输入第一行两个正整数 $N\le 10^3$、$M\le 365\times24\times60$；第二行 $N$ 个正整数 $m_i\le600$；第三行 $N$ 个正整数 $c_i\le30$。一行内数字以空格分隔。输出一行，最大金币数。时间限制 400 ms，内存 128 MB。

样例输入：
```
5 110
70 10 20 50 60
28 1 6 18 22
```
样例输出：
```
40
```
样例解释：选择最后两张，耗时 $50+60=110$，获得 $18+22=40$ 枚金币。

**核心思路**：
- 这是 0-1 背包：重量是耗时 $m_i$，价值是金币 $c_i$，容量是 $M$。不能按单位价值贪心。
- 金币数很小：$V=\sum c_i\le 30000$；但 $M$ 可达 $525600$。把状态定义成 **恰好得到 $v$ 枚金币所需的最少时间** `dp[v]`，转移从大到小枚举 $v$ 避免同一张卷重复用。
- 原题只要求输出最大金币数，不要求输出选了哪些卷；方法 B 额外保存了阶段决策并在内部回溯、校验，输出仍只有数字，不要多打印方案。

##### 方法 A · 按金币数的一维最小耗时 DP（$O(NV)$ 时间，$O(V)$ 空间）

`dp[0]=0`，其余为 `INF`；处理第 $i$ 张时从 $V$ 倒推到 $c_i$：若 `dp[v-c_i]` 可达，就用 `dp[v-c_i]+m_i` 更新 `dp[v]`。最后从大到小找第一个 `dp[v] <= M` 的 $v$。只需 $30001$ 个 `int`，实现最短。

```c
#include <stdio.h>
#include <string.h>

#define MAXN 1000
#define MAXV 30000
#define INF 0x3f3f3f3f

static int cost[MAXN + 1], coin[MAXN + 1];
static int dp[MAXV + 1];

int main(void)
{
    int n, M, i, v, total = 0, best = 0;

    if (scanf("%d %d", &n, &M) != 2) return 0;
    for (i = 0; i < n; i++) scanf("%d", &cost[i]);
    for (i = 0; i < n; i++) {
        scanf("%d", &coin[i]);
        total += coin[i];
    }

    memset(dp, 0x3f, sizeof dp);
    dp[0] = 0;                       /* dp[v]：恰好得到 v 枚金币的最少耗时 */
    for (i = 0; i < n; i++) {
        for (v = total; v >= coin[i]; v--) {
            if (dp[v - coin[i]] != INF &&
                dp[v - coin[i]] + cost[i] < dp[v])
                dp[v] = dp[v - coin[i]] + cost[i];
        }
    }

    for (v = total; v >= 0; v--) {
        if (dp[v] <= M) {
            best = v;
            break;
        }
    }
    printf("%d\n", best);
    return 0;
}
```

##### 方法 B · 同状态加阶段决策表，回溯出具体方案（$O(NV)$ 时间，$O(NV)$ 空间）

滚动 `dp` 只保留当前最优时间；每个阶段记录 `take[i][v]` 表示处理完前 $i$ 张时，恰好得到 $v$ 枚金币的最优解是否选择了第 $i$ 张。只在严格更优时置 1，平局保留旧解也可。回溯从 $v=$ 最大可行金币数开始，沿 $i=N\dots1$：若 `take[i][v]` 为真，选第 $i$ 张并令 $v-=c_i$。用 `unsigned char` 存决策，空间约 $30$ MB，仍低于 $128$ MB。原题最终仍只打印金币数。

```c
#include <stdio.h>
#include <string.h>

#define MAXN 1000
#define MAXV 30000
#define INF 0x3f3f3f3f

static int cost[MAXN + 1], coin[MAXN + 1];
static int dp[MAXV + 1];
/* take[i][v] = 处理完前 i 张时，恰好拿 v 枚金币的最优解是否选了第 i 张。 */
static unsigned char take[MAXN + 1][MAXV + 1];
static unsigned char chosen[MAXN + 1];

int main(void)
{
    int n, M, i, v, total = 0, best = 0;
    int plan_time = 0, plan_value = 0;

    if (scanf("%d %d", &n, &M) != 2) return 0;
    for (i = 1; i <= n; i++) scanf("%d", &cost[i]);
    for (i = 1; i <= n; i++) {
        scanf("%d", &coin[i]);
        total += coin[i];
    }

    memset(dp, 0x3f, sizeof dp);
    dp[0] = 0;
    for (i = 1; i <= n; i++) {
        for (v = total; v >= coin[i]; v--) {
            int prev = dp[v - coin[i]];
            if (prev != INF && prev + cost[i] < dp[v]) {
                dp[v] = prev + cost[i];
                take[i][v] = 1;
            }
        }
    }

    for (v = total; v >= 0; v--) {
        if (dp[v] <= M) {
            best = v;
            break;
        }
    }

    /* 按阶段决策倒推：选第 i 张就同时减去它的金币数。 */
    v = best;
    for (i = n; i >= 1; i--) {
        if (take[i][v]) {
            chosen[i] = 1;
            v -= coin[i];
        }
    }

    /* 本地自检重建出的方案；原题最终只输出金币数。 */
    for (i = 1; i <= n; i++) {
        if (chosen[i]) {
            plan_time += cost[i];
            plan_value += coin[i];
        }
    }
    if (v != 0 || plan_time != dp[best] || plan_value != best || plan_time > M)
        return 1;

    printf("%d\n", best);
    return 0;
}
```

##### 方法 C · 按活动时间容量做滚动 DP（对照；$O(NM)$ 时间，$O(M)$ 空间）

定义 `dp[j]` 为用时不超过 `j` 分钟的最大金币数，初始为 0；每张卷按 `j=M..m_i` 逆推。逻辑完全正确，但最坏转移次数 $N\cdot M$ 可达 $1000\times525600\approx5.26\times10^8$，是方法 A/B 的约 17.5 倍。实测本机 `gcc -std=c11 -O2` 下最坏输入约 $0.18\sim0.20$ s，已经贴近 400 ms；价值 DP 只需约 $0.03$ s。它能作为正确解，但不如按价值 DP 稳妥，不列为首选。

```c
#include <stdio.h>
#include <string.h>

#define MAXN 1000
#define MAXM 525600

static int cost[MAXN + 1], coin[MAXN + 1];
static int dp[MAXM + 1];

int main(void)
{
    int n, M, i, j;

    if (scanf("%d %d", &n, &M) != 2) return 0;
    for (i = 0; i < n; i++) scanf("%d", &cost[i]);
    for (i = 0; i < n; i++) scanf("%d", &coin[i]);

    /* 对照：把“总时长”当容量。dp[j] = 用时不超过 j 时的最大金币数。 */
    for (i = 0; i < n; i++) {
        for (j = M; j >= cost[i]; j--) {
            int cand = dp[j - cost[i]] + coin[i];
            if (cand > dp[j]) dp[j] = cand;
        }
    }
    printf("%d\n", dp[M]);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A · 按价值最小耗时 | $O(N\sum c_i)\le3\times10^7$ | $O(V)$，约 120 KB | 只要最大金币数，首选 |
| B · 按价值 DP + 决策表 | $O(NV)$，同一数量级 | $O(NV)$ 字节，约 30 MB | 只需数值但想保留/校验方案 |
| C · 按时间容量 | $O(NM)$，最坏 $5.26\times10^8$ | $O(M)$ `int`，约 2.1 MB | 时间限制宽松或 $M$ 较小时；本题贴线 |

##### 坑

1. 原题输出只有金币数；若把方法 B 的 `chosen` 或时间表额外 `printf` 出来，格式反而不对。需要输出方案的是变体题，要另加输出。
2. `dp[v]` 是“恰好 $v$ 枚”的最小耗时，所以必须置 `INF`、只从可达状态转移；不能把所有 `dp[v]` 初始化为 0 后直接取最大值，否则会得到总金币数。
3. 答案是最大的可行金币数，不是 `dp[V]`；全部卷都超时或一张也不能做时要输出 0（此时代码扫到 `v=0`）。
4. 转移 $v$ 必须从大到小；若正序会变成同一张可以反复做。回退金币数同理按 $c_i$ 减。
5. 方法 B 的 `take[i][v]` 只在严格减小耗时或严格增大金币数时记录；若改成所有平局都覆盖，回溯仍可能正确但必须保证被记录的转移确实来自上一阶段。
6. 方法 C 的 $M$ 达 $525600$，数组要开 `static` 或动态分配（约 2.1 MB），别放栈上；方法 A/B 的 `INF` 要大于 $M$，如 `0x3f3f3f3f`，且加法不溢出。

##### 变体自测

1. 所有 $c_i$ 都变成 $1$ 时，$V$ 与 DP 时间会变成多少？还能用价值维度吗？
2. 若要输出字典序最小的最优打卡方案，方法 B 的回溯平局规则应怎样改？时间复杂度会变吗？
3. 若某张卷 $m_i>M$，两种 DP 分别会不会误选它？为什么？
4. 若把 $c_i$ 上限改成 $10^6$，总价值达 $10^9$，按价值 DP 的数组还能开得下吗？此时容量维度的 $O(NM)$ 是否更有吸引力？
---

#### 例 45-3 · 实验15-1~2 0-1背包问题（PTA 原索引 341）

**定位**：实数重量的函数题；按原题要求练回溯上界剪枝与优先队列分支限界，再用折半枚举作独立校验。

**题面**：0-1 背包：给定总承重量 $W$ 的背包和 $n$ 件物品，第 $i$ 件重量 $w_i$、价值 $v_i$；$x_i$ 只能取 1 或 0，完全装入或完全舍弃。要求 $\sum x_i v_i$ 最大且 $\sum x_i w_i\le W$。题目要求试用回溯剪枝算法和分支限界算法分别解决。函数接口及类型如下：

```text
typedef double ElemSet;
#define eps (1e-9)
typedef struct ObjNode *Objects;
struct ObjNode { ElemSet w; ElemSet v; };
ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n);
```

`W` 为背包总承重量，`s` 为物品数组，`x` 为待求方案（长度 `n`，初值已由裁判清零），`n` 为物品数。函数须将最优方案存入 `x` 并返回最大总价值。题目保证 $n\le20$，所有物品总重量、总价值均不超过 $10^{10}$；重量和价值为实数。裁判程序读入 `n`、`W`，再分别读 `n` 个重量、`n` 个价值，打印 `%.2f` 的返回值以及 `( x[0] x[1] ... x[n-1] )`。时间限制 400 ms，内存 64 MB。

样例输入：
```
5 11.8
1.1 2.1 5.35 6.24 7.2
1.5 6.3 18.13 22.7 28.8
```
样例输出：
```
40.83
( 0 0 1 1 0 )
```

**核心思路**：
- 重量是实数，不能按 $W$ 开整数容量数组；但 $n\le20$，搜索空间最多 $2^{20}$，可以精确搜索。
- 将物品按单位价值 $v_i/w_i$ 从高到低排序，只排序原下标，最终 `x` 仍按输入顺序写回。一个结点的**分数背包上界**允许最后一件只取一部分，松弛了解，所以是可行上界。
- 原题文字要求两种算法，但函数接口只有一个，且没有算法选择参数；实际评测只调用 `Knapsack01`。学习时两种分别都能提交，不能把两个函数同名混在一起。

##### 方法 A · 回溯 + 分数上界剪枝（最坏 $O(n2^n)$ 时间，$O(n)$ 空间）

递归第 `k` 件物品，状态为已选价值 `val`、剩余容量 `rest`。进入结点先按剩余物品密度贪心（最后一件可拆）算上界；若 `bound < best + eps`，该子树不可能严格改进，剪掉。否则先试“装入”再试“不装”；到叶子更新 `best` 与方案。密度高的在前，让上界快收紧。用 `long double` 累加并保留 `eps` 容差。

```c
#include <stdio.h>
#include <stdlib.h>
#include <memory.h>

typedef enum { false, true } bool;
typedef double ElemSet;
#define eps (1e-9)
typedef struct ObjNode *Objects;
struct ObjNode {
    ElemSet w;
    ElemSet v;
};

ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n);

int main(void)
{
    Objects s;
    ElemSet W;
    int *x;
    int n, i;

    scanf("%d %lf", &n, &W);
    s = (Objects)malloc(sizeof(struct ObjNode) * n);
    x = (int *)malloc(sizeof(int) * n);
    memset(x, 0, sizeof(int) * n);
    for (i=0; i<n; i++) {
        scanf("%lf", &s[i].w);
    }
    for (i=0; i<n; i++) {
        scanf("%lf", &s[i].v);
    }
    printf("%.2f\n", Knapsack01(W, s, x, n));
    printf("( ");
    for (i=0; i<n; i++) {
        printf("%d ", x[i]);
    }
    printf(")\n");

    free(s);
    free(x);
    return 0;
}

/* ===== 提交模板开始：类型、eps 和 main 由裁判给出 ===== */
#define KN_LIMIT 20
#define KN_EPS 1e-9L

typedef struct {
    long double w, v, ratio;
    int orig;
} KnItem;

static KnItem kn_item[KN_LIMIT];
static int kn_cnt;
static unsigned char kn_cur[KN_LIMIT], kn_pick[KN_LIMIT];
static long double kn_best;
static int *kn_out;

/* 结点上界：余下物品仍按密度降序，最后一件允许切开装入。 */
static long double kn_upper(int k, long double rest, long double val)
{
    int i;
    long double bound = val;

    for (i = k; i < kn_cnt; i++) {
        if (kn_item[i].w <= rest + KN_EPS) {
            bound += kn_item[i].v;
            rest -= kn_item[i].w;
            if (rest < 0.0L) rest = 0.0L;
        } else {
            bound += kn_item[i].v * rest / kn_item[i].w;
            break;
        }
    }
    return bound;
}

static void kn_dfs(int k, long double rest, long double val)
{
    int i;

    if (k == kn_cnt) {
        if (val > kn_best + KN_EPS) {
            kn_best = val;
            for (i = 0; i < kn_cnt; i++) kn_pick[i] = kn_cur[i];
        }
        return;
    }
    if (kn_upper(k, rest, val) < kn_best + KN_EPS) return;

    if (kn_item[k].w <= rest + KN_EPS) {     /* 先试密度高的：装入 */
        kn_cur[k] = 1;
        kn_dfs(k + 1, rest - kn_item[k].w, val + kn_item[k].v);
    }
    kn_cur[k] = 0;                           /* 再试不装 */
    kn_dfs(k + 1, rest, val);
}

ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n)
{
    int i, j, m = 0;
    long double base = 0.0L;

    for (i = 0; i < n; i++) x[i] = 0;
    for (i = 0; i < n; i++) {
        if (s[i].w <= 0.0) {                 /* 零重量的正价值物品必选 */
            if (s[i].v > (ElemSet)eps) {
                x[i] = 1;
                base += (long double)s[i].v;
            }
            continue;
        }
        if (s[i].v <= (ElemSet)eps) continue;
        if ((long double)s[i].w > (long double)W + KN_EPS) continue;
        kn_item[m].w = (long double)s[i].w;
        kn_item[m].v = (long double)s[i].v;
        kn_item[m].ratio = kn_item[m].v / kn_item[m].w;
        kn_item[m].orig = i;
        m++;
    }
    for (i = 1; i < m; i++) {                /* 按单位价值非增排序 */
        KnItem key = kn_item[i];
        j = i - 1;
        while (j >= 0 && kn_item[j].ratio < key.ratio) {
            kn_item[j + 1] = kn_item[j];
            j--;
        }
        kn_item[j + 1] = key;
    }

    kn_cnt = m;
    kn_best = base;
    kn_out = x;
    for (i = 0; i < m; i++) {
        kn_cur[i] = 0;
        kn_pick[i] = 0;
    }
    kn_dfs(0, (long double)W, base);
    for (i = 0; i < m; i++)
        if (kn_pick[i]) kn_out[kn_item[i].orig] = 1;
    return (ElemSet)kn_best;
}
/* ===== 提交模板结束 ===== */
```

##### 方法 B · 优先队列分支限界 / best-first（最坏 $O(n2^n)$ 时间，堆最坏 $O(2^n)$ 结点）

每个结点保存上界 `bound`、已得价值 `val`、剩余容量 `rest`、选择位掩码 `mask` 和层次 `k`，用最大堆按 `bound` 取结点。堆顶上界都小于 `best+eps` 时可以直接结束；否则弹出并扩展装入/不装两个子结点，按同一分数上界剪枝。它会优先深入“看起来最有希望”的分支，第一次到达叶子就得到不错的下界，之后大量弱分支被剪。位掩码有 $n\le20$ 位，`unsigned int` 足够。

```c
#include <stdio.h>
#include <stdlib.h>
#include <memory.h>

typedef enum { false, true } bool;
typedef double ElemSet;
#define eps (1e-9)
typedef struct ObjNode *Objects;
struct ObjNode {
    ElemSet w;
    ElemSet v;
};

ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n);

int main(void)
{
    Objects s;
    ElemSet W;
    int *x;
    int n, i;

    scanf("%d %lf", &n, &W);
    s = (Objects)malloc(sizeof(struct ObjNode) * n);
    x = (int *)malloc(sizeof(int) * n);
    memset(x, 0, sizeof(int) * n);
    for (i=0; i<n; i++) {
        scanf("%lf", &s[i].w);
    }
    for (i=0; i<n; i++) {
        scanf("%lf", &s[i].v);
    }
    printf("%.2f\n", Knapsack01(W, s, x, n));
    printf("( ");
    for (i=0; i<n; i++) {
        printf("%d ", x[i]);
    }
    printf(")\n");

    free(s);
    free(x);
    return 0;
}

/* ===== 提交模板开始：优先队列分支限界（best-first search） ===== */
#define KN_LIMIT 20
#define KN_EPS 1e-9L

typedef struct {
    long double w, v, ratio;
    int orig;
} KnItem;

typedef struct {
    long double bound, val, rest;
    unsigned int mask;
    int k;
} KnNode;

static KnItem kn_item[KN_LIMIT];
static int kn_cnt;
static KnNode *kn_heap;
static int kn_size, kn_cap;

static long double kn_upper(int k, long double rest, long double val)
{
    int i;
    long double bound = val;

    for (i = k; i < kn_cnt; i++) {
        if (kn_item[i].w <= rest + KN_EPS) {
            bound += kn_item[i].v;
            rest -= kn_item[i].w;
            if (rest < 0.0L) rest = 0.0L;
        } else {
            bound += kn_item[i].v * rest / kn_item[i].w;
            break;
        }
    }
    return bound;
}

static int kn_push(KnNode node)
{
    int i;

    if (kn_size == kn_cap) {
        int nc = kn_cap == 0 ? 1024 : kn_cap * 2;
        KnNode *nh = (KnNode *)realloc(kn_heap, (size_t)nc * sizeof *nh);
        if (nh == NULL) return 0;
        kn_heap = nh;
        kn_cap = nc;
    }
    i = kn_size++;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (kn_heap[p].bound >= node.bound) break;
        kn_heap[i] = kn_heap[p];
        i = p;
    }
    kn_heap[i] = node;
    return 1;
}

static KnNode kn_pop(void)
{
    KnNode top = kn_heap[0];
    int n = --kn_size, i = 0;

    if (n > 0) {
        KnNode last = kn_heap[n];
        for (;;) {
            int l = 2 * i + 1, r = l + 1, c = l;
            if (l >= n) break;
            if (r < n && kn_heap[r].bound > kn_heap[l].bound) c = r;
            if (kn_heap[c].bound <= last.bound) break;
            kn_heap[i] = kn_heap[c];
            i = c;
        }
        kn_heap[i] = last;
    }
    return top;
}

ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n)
{
    int i, j, m = 0;
    long double base = 0.0L, best;
    unsigned int best_mask = 0;
    KnNode root;

    for (i = 0; i < n; i++) x[i] = 0;
    for (i = 0; i < n; i++) {
        if (s[i].w <= 0.0) {
            if (s[i].v > (ElemSet)eps) {
                x[i] = 1;
                base += (long double)s[i].v;
            }
            continue;
        }
        if (s[i].v <= (ElemSet)eps) continue;
        if ((long double)s[i].w > (long double)W + KN_EPS) continue;
        kn_item[m].w = (long double)s[i].w;
        kn_item[m].v = (long double)s[i].v;
        kn_item[m].ratio = kn_item[m].v / kn_item[m].w;
        kn_item[m].orig = i;
        m++;
    }
    for (i = 1; i < m; i++) {
        KnItem key = kn_item[i];
        j = i - 1;
        while (j >= 0 && kn_item[j].ratio < key.ratio) {
            kn_item[j + 1] = kn_item[j];
            j--;
        }
        kn_item[j + 1] = key;
    }

    kn_cnt = m;
    kn_heap = NULL;
    kn_size = kn_cap = 0;
    best = base;
    root.k = 0;
    root.rest = (long double)W;
    root.val = base;
    root.mask = 0;
    root.bound = kn_upper(0, root.rest, base);

    if (kn_push(root)) {
        while (kn_size > 0) {
            KnNode u = kn_pop();
            if (u.bound < best + KN_EPS) break;       /* 最大上界也不行了 */
            if (u.k == kn_cnt) {
                if (u.val > best + KN_EPS) {
                    best = u.val;
                    best_mask = u.mask;
                }
                continue;
            }
            int k = u.k;
            if (kn_item[k].w <= u.rest + KN_EPS) {   /* 左分支：装入 */
                KnNode c;
                c.k = k + 1;
                c.rest = u.rest - kn_item[k].w;
                c.val = u.val + kn_item[k].v;
                c.mask = u.mask | (1u << k);
                c.bound = kn_upper(c.k, c.rest, c.val);
                if (c.bound >= best + KN_EPS && !kn_push(c)) break;
            }
            {                                        /* 右分支：不装 */
                KnNode c;
                c.k = k + 1;
                c.rest = u.rest;
                c.val = u.val;
                c.mask = u.mask;
                c.bound = kn_upper(c.k, c.rest, c.val);
                if (c.bound >= best + KN_EPS && !kn_push(c)) break;
            }
        }
    }
    free(kn_heap);
    kn_heap = NULL;
    kn_size = kn_cap = 0;

    for (i = 0; i < m; i++)
        if ((best_mask >> i) & 1u) x[kn_item[i].orig] = 1;
    return (ElemSet)best;
}
/* ===== 提交模板结束 ===== */
```

##### 方法 C · 折半枚举 MITM + 前缀最优（$O(2^{n/2}\log 2^{n/2})$ 时间，$O(2^{n/2})$ 空间）

将物品分成前后各约一半，各至多 $2^{10}=1024$ 个子集。枚举后半所有可行子集按重量升序排序，做前缀最大价值及其掩码；再枚举前半每个可行子集，用剩余容量在后半二分找最大可选重量，合并出全局最优。它不依赖密度上界，是另一种精确算法，也适合作为前两种方法的独立校验。

```c
#include <stdio.h>
#include <stdlib.h>
#include <memory.h>

typedef enum { false, true } bool;
typedef double ElemSet;
#define eps (1e-9)
typedef struct ObjNode *Objects;
struct ObjNode {
    ElemSet w;
    ElemSet v;
};

ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n);

int main(void)
{
    Objects s;
    ElemSet W;
    int *x;
    int n, i;

    scanf("%d %lf", &n, &W);
    s = (Objects)malloc(sizeof(struct ObjNode) * n);
    x = (int *)malloc(sizeof(int) * n);
    memset(x, 0, sizeof(int) * n);
    for (i=0; i<n; i++) {
        scanf("%lf", &s[i].w);
    }
    for (i=0; i<n; i++) {
        scanf("%lf", &s[i].v);
    }
    printf("%.2f\n", Knapsack01(W, s, x, n));
    printf("( ");
    for (i=0; i<n; i++) {
        printf("%d ", x[i]);
    }
    printf(")\n");

    free(s);
    free(x);
    return 0;
}

/* ===== 提交模板开始：折半枚举 + 按重量排序的前缀最优方案 ===== */
#define KN_LIMIT 20
#define KN_EPS 1e-9L

typedef struct {
    long double w, v;
    unsigned int mask;
} KnSubset;

static KnSubset kn_right[1 << (KN_LIMIT / 2)];
static long double kn_pref_v[1 << (KN_LIMIT / 2)];
static unsigned int kn_pref_m[1 << (KN_LIMIT / 2)];

ElemSet Knapsack01(ElemSet W, Objects s, int *x, int n)
{
    int n1 = n / 2, n2 = n - n1;
    int left_total = 1 << n1, right_total = 1 << n2;
    int i, j, count = 0;
    unsigned int mask, best_left = 0, best_right = 0;
    long double limit = (long double)W;
    long double best = -1.0e300L;

    for (i = 0; i < n; i++) x[i] = 0;

    /* 后半：枚举所有子集，只留下重量不超过 W 的。 */
    for (mask = 0; mask < (unsigned int)right_total; mask++) {
        long double sw = 0.0L, sv = 0.0L;
        for (j = 0; j < n2; j++) {
            if ((mask >> j) & 1u) {
                sw += (long double)s[n1 + j].w;
                sv += (long double)s[n1 + j].v;
            }
        }
        if (sw <= limit + KN_EPS) {
            kn_right[count].w = sw;
            kn_right[count].v = sv;
            kn_right[count].mask = mask;
            count++;
        }
    }
    /* 插入排序：按重量升序。 */
    for (i = 1; i < count; i++) {
        KnSubset key = kn_right[i];
        j = i - 1;
        while (j >= 0 && kn_right[j].w > key.w) {
            kn_right[j + 1] = kn_right[j];
            j--;
        }
        kn_right[j + 1] = key;
    }
    /* 前缀信息：重量不超过 kn_right[i].w 的子集中，价值最大的一个。 */
    {
        long double pv = -1.0e300L;
        unsigned int pm = 0;
        for (i = 0; i < count; i++) {
            if (kn_right[i].v > pv) {
                pv = kn_right[i].v;
                pm = kn_right[i].mask;
            }
            kn_pref_v[i] = pv;
            kn_pref_m[i] = pm;
        }
    }

    /* 前半：每个可行子集都给后半留下的容量，二分找前缀最优。 */
    for (mask = 0; mask < (unsigned int)left_total; mask++) {
        long double sw = 0.0L, sv = 0.0L, total;
        int lo = 0, hi = count - 1, at = -1;
        for (j = 0; j < n1; j++) {
            if ((mask >> j) & 1u) {
                sw += (long double)s[j].w;
                sv += (long double)s[j].v;
            }
        }
        if (sw > limit + KN_EPS) continue;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (kn_right[mid].w <= limit - sw + KN_EPS) {
                at = mid;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        if (at < 0) continue;
        total = sv + kn_pref_v[at];
        if (total > best + KN_EPS) {
            best = total;
            best_left = mask;
            best_right = kn_pref_m[at];
        }
    }

    for (i = 0; i < n1; i++)
        x[i] = (int)((best_left >> i) & 1u);
    for (j = 0; j < n2; j++)
        x[n1 + j] = (int)((best_right >> j) & 1u);
    return (ElemSet)best;
}
/* ===== 提交模板结束 ===== */
```

```mermaid
flowchart TD
  A["按 v/w 降序排序"] --> B["DFS 结点: 已选价值 val, 剩余容量 rest"]
  B --> C["分数上界 bound"]
  C --> D{"bound < best + eps ?"}
  D -- "是" --> E["剪枝返回"]
  D -- "否" --> F["先试装入第 k 件"]
  F --> G["再试不装第 k 件"]
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| A · 回溯 + 分数上界 | 最坏 $O(n2^n)$，通常远小于满枚举 | $O(n)$ 递归/数组 | 只需一个函数，实现短，浮动数据 |
| B · 优先队列分支限界 | 最坏 $O(n2^n)$，每结点堆操作另有对数因子 | $O(2^n)$ 个结点，最坏较大 | 想体会 best-first 搜索；$n\le20$ |
| C · MITM 折半枚举 | $O(2^{n/2}\log 2^{n/2})$，$n=20$ 仅约两组 1024 子集 | $O(2^{n/2})$ | 实数重量、$n\le40$ 级别均可；本题很稳 |

##### 坑

1. 这是函数题：提交时只抄“提交模板”标记之间的代码，不要重复定义裁判已给的 `bool`、`ElemSet`、`eps`、`Objects`、`ObjNode` 和 `main`。不要额外 `#include <stdbool.h>`，否则可能与 `typedef enum { false, true } bool;` 冲突。
2. 函数不能打印；返回值由裁判 `%.2f` 打印，`x` 由裁判输出。`x` 必须按**原输入顺序**写回，只能对排序用的索引数组排序，不能直接把原物品数组重排后还按原下标填方案。
3. 实数比较带 `eps`：容量判断 `w <= rest + eps`；价值改进用 `val > best + eps`；剪枝 `bound < best + eps` 才剪。分数上界本身含除法，存在舍入误差，保险的剪枝只会少剪不会错解。
4. 返回的 `best` 与 `x` 中选中的价值必须一致。初始化 `x` 全 0；只有确实找到更优叶才覆盖方案。零重量正价值物品可强制选入并加到基准价值，方法 A、B 已这样处理；`n=0` 时返回 0，裁判输出 `( )` 是驱动只打了一个空格。
5. 方法 B 的堆结点可能较多，必须动态分配并检查 `realloc`；堆按 `bound` 最大为根。弹出后若上界已不能改进，因为堆顶是最大上界，可以整堆提前停止。
6. 本题不是多组数据，只读一组输入；不要套多 case `while(scanf(...))`。若 $n$ 很小但价值极大，不能用“价值作为数组下标”的伪多项式 DP。
7. 原题文字同时要求“回溯剪枝”和“分支限界”，但统一接口无算法选择开关；A 是深度优先的分支限界，B 是优先队列的分支限界，作业对照时分别提交即可，别声称一个程序同时返回了两套算法的过程。

##### 变体自测

1. 若允许物品重量为 0，方法 A 为什么可以直接把它选入？若价值也为 0 或负，又该如何处理？
2. `bound` 计算时最后一件为什么可以“只取一部分”？如果只按整件能否作为上界？
3. 分支限界中若把“先试不装”改为“先试装入”，剪枝正确性会变吗？搜索结点数可能怎样变化？
4. 方法 C 中后半的前缀数组为什么能直接回答“重量不超过剩余容量的最大价值”？若用哈希或去重不当会漏掉什么？

---

### 第 46 题 · 最长公共子序列

#### 例 46-1 · 最长公共子序列（PTA 原索引 330）

**定位**：函数题，既要返回 LCS 长度又要实际输出一组公共子序列；练二维 DP 回溯和 Hirschberg 线性空间分治还原。

**题面**：给定序列 $X=\{x_1,\dots,x_n\}$ 和 $Y=\{y_1,\dots,y_m\}$，子序列是从中删去若干元素后得到的序列。请设计算法找出 $X$、$Y$ 的一个最长公共子序列。函数接口为：

```text
int LCS(char x[], int n, char y[], int m);
```

`x`、`y` 为给定字符串，`n`、`m` 分别为其长度，下标从 0 开始（来自裁判程序的 `strlen`）。函数 `LCS` 需要在一行中输出一组最长公共子序列，并返回最长公共子序列的长度；LCS 可能不唯一，输出任何一组均可。裁判程序中的 `kMaxLen` 为 1000，`main` 读入两个非空串 `x`、`y`，先调用 `LCS`，再输出其返回值。时间限制 400 ms，内存 64 MB。

样例输入：
```
catcga
gtaccgtca
```
样例输出：
```
tcga
4
```

**核心思路**：
- `dp[i][j]` 为 `x` 前 $i$ 个字符与 `y` 前 $j$ 个字符的 LCS 长度；字符相等时必可取对角加一，否则取上方、左方较大者。
- 只要长度可滚动一行 $O(m)$ 空间；要实际给出序列，二维版回溯即可。若想同时保留线性空间与具体方案，可用 Hirschberg 分治。
- 裁判程序只打印返回值，序列必须由函数内 `printf`，不要混淆两者。

##### 方法 A · 二维 DP + 右下角回溯（$O(nm)$ 时间，$O(nm)$ 空间）

`static int dp[1001][1001]`。回溯从 $(n,m)$ 开始：若 `x[i-1]==y[j-1]`，该字符必属于某个 LCS，写入答案后走左上；否则向 `dp` 值较大的一侧移动；相等任选一侧。写入时从后往前填，因为回溯顺序是反的。最后打印序列，返回 `dp[n][m]`。

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define kMaxLen 1000

int LCS(char x[], int n, char y[], int m);

int main(void)
{
    char x[kMaxLen+1], y[kMaxLen+1];

    scanf("%s\n", x);
    scanf("%s\n", y);
    printf("%d\n", LCS(x, strlen(x), y, strlen(y)));

    return 0;
}

/* ===== 提交模板开始：static 表 + LCS 函数 ===== */
static int lcs_dp[kMaxLen + 1][kMaxLen + 1];
static char lcs_seq[kMaxLen + 1];

int LCS(char x[], int n, char y[], int m)
{
    int i, j, len;

    for (i = 1; i <= n; i++) {
        for (j = 1; j <= m; j++) {
            if (x[i - 1] == y[j - 1])
                lcs_dp[i][j] = lcs_dp[i - 1][j - 1] + 1;
            else if (lcs_dp[i - 1][j] >= lcs_dp[i][j - 1])
                lcs_dp[i][j] = lcs_dp[i - 1][j];
            else
                lcs_dp[i][j] = lcs_dp[i][j - 1];
        }
    }

    len = lcs_dp[n][m];
    lcs_seq[len] = '\0';
    i = n;
    j = m;
    while (i > 0 && j > 0) {
        if (x[i - 1] == y[j - 1]) {
            lcs_seq[--len] = x[i - 1];   /* 倒序回溯、从尾往前填 */
            i--;
            j--;
        } else if (lcs_dp[i - 1][j] > lcs_dp[i][j - 1]) {
            i--;
        } else {
            j--;
        }
    }
    printf("%s\n", lcs_seq);
    return lcs_dp[n][m];
}
/* ===== 提交模板结束 ===== */
```

##### 方法 B · Hirschberg 分治 + 滚动行还原（$O(nm)$ 时间，$O(m+n)$ 额外空间）

把 `x` 从中间切开，分别用正向滚动行算 `x` 左半与 `y` 各前缀的 LCS，用反向滚动行算 `x` 右半与 `y` 各后缀的 LCS；枚举分界 `k` 使 `left[k]+right[m-k]` 最大，再递归两半。只保留两条工作行，输出答案另存；不需要 $O(nm)$ 的整张表。

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define kMaxLen 1000

int LCS(char x[], int n, char y[], int m);

int main(void)
{
    char x[kMaxLen+1], y[kMaxLen+1];

    scanf("%s\n", x);
    scanf("%s\n", y);
    printf("%d\n", LCS(x, strlen(x), y, strlen(y)));

    return 0;
}

/* ===== 提交模板开始：滚动行 + 分治还原（Hirschberg） ===== */
static int lcs_left[kMaxLen + 1], lcs_right[kMaxLen + 1];
static char lcs_answer[kMaxLen + 1];
static int lcs_answer_len;

/* row[j] = LCS(x[0..nx), y[0..j)) */
static void lcs_row_forward(const char *x, int nx,
                            const char *y, int ny, int *row)
{
    int i, j;

    for (j = 0; j <= ny; j++) row[j] = 0;
    for (i = 0; i < nx; i++) {
        int diag = 0;                     /* 上一行、上一列的值 */
        for (j = 1; j <= ny; j++) {
            int up = row[j];
            if (x[i] == y[j - 1]) row[j] = diag + 1;
            else if (row[j - 1] > up) row[j] = row[j - 1];
            else row[j] = up;
            diag = up;
        }
    }
}

/* 两个串都倒着读；row[q] = 原后缀 LCS(reverse(x), reverse(长度 q 的后缀))。 */
static void lcs_row_reverse(const char *x, int nx,
                            const char *y, int ny, int *row)
{
    int i, j;

    for (j = 0; j <= ny; j++) row[j] = 0;
    for (i = 0; i < nx; i++) {
        int diag = 0;
        for (j = 1; j <= ny; j++) {
            int up = row[j];
            if (x[nx - 1 - i] == y[ny - j]) row[j] = diag + 1;
            else if (row[j - 1] > up) row[j] = row[j - 1];
            else row[j] = up;
            diag = up;
        }
    }
}

static void lcs_build(const char *x, int nx, const char *y, int ny)
{
    int mid, k, best = -1, bestk = 0;

    if (nx <= 0 || ny <= 0) return;
    if (nx == 1) {
        for (k = 0; k < ny; k++) {
            if (y[k] == x[0]) {
                lcs_answer[lcs_answer_len++] = x[0];
                return;
            }
        }
        return;
    }

    mid = nx / 2;
    lcs_row_forward(x, mid, y, ny, lcs_left);
    lcs_row_reverse(x + mid, nx - mid, y, ny, lcs_right);
    for (k = 0; k <= ny; k++) {
        int cand = lcs_left[k] + lcs_right[ny - k];
        if (cand > best) {
            best = cand;
            bestk = k;
        }
    }
    /* 静态工作行此后会被子调用覆盖；bestk 已取出，不影响正确性。 */
    lcs_build(x, mid, y, bestk);
    lcs_build(x + mid, nx - mid, y + bestk, ny - bestk);
}

int LCS(char x[], int n, char y[], int m)
{
    lcs_answer_len = 0;
    lcs_build(x, n, y, m);
    lcs_answer[lcs_answer_len] = '\0';
    printf("%s\n", lcs_answer);
    return lcs_answer_len;
}
/* ===== 提交模板结束 ===== */
```

```mermaid
flowchart LR
  A["取 x 的中点 mid"] --> B["正向滚动行: x[0..mid) 对 y 各前缀"]
  A --> C["反向滚动行: x[mid..n) 对 y 各后缀"]
  B --> D["枚举分界 k 使 left[k] + right[m-k] 最大"]
  C --> D
  D --> E["递归左半与左 y"]
  D --> F["递归右半与右 y"]
  E --> G["左右答案顺次拼接"]
  F --> G
```

##### 对照表

| 方法 | 时间 | 额外空间 | 适用场景 |
|---|---|---|---|
| 二维 DP + 回溯 | $O(nm)$ | $O(nm)$ 个 `int`，约 4 MB | 有足够内存、代码短、便于教学 |
| Hirschberg 滚动分治 | $O(nm)$ | $O(m+n)$（两条工作行 + 输出串） | 内存敏感或需同时输出方案 |

##### 坑

1. 函数先打印一组 LCS，再返回长度；**不要在函数里打印长度**，裁判的 `main` 会打印返回值。函数内只输出一行序列。
2. 提交到函数题时只复制两块“提交模板”标记之间的 `static` 表/辅助函数和 `LCS` 函数，不要复制包含 `main` 的驱动及裁判已有的 `#include`、`kMaxLen` 定义。
3. 回溯时字符相等一定要记录并同时 `i--,j--`；不等时只能走到 `dp` 值不变的方向。二维版若 `up==left`，任选一边都行，不能两边都不减去。
4. 写答案时先 `buf[len]='\0'`，再用 `buf[--len]` 倒填；若忘记终止符或正向填，会输出反序/越界。空 LCS 时输出空行并返回 0。
5. Hirschberg 的两条静态工作行会被子递归覆盖，必须在本层先算出最优分界 `k` 再递归；`left` 与 `right` 的下标分别为 `k`、`ny-k`，别写成同一个下标。
6. 若字符串可能含空格，应改按行读；原裁判用 `scanf("%s")`，只适用于不含空白的一行串。本地可用小驱动直接传 `n=0` 或 `m=0` 测试空串。

##### 变体自测

1. 若要求输出长度最短的 LCS，或按字典序最小的 LCS，二维回溯的平局选择需要额外保存什么？
2. 若只要求长度，一维滚动数组的更新顺序是什么？为什么字符相等时要用对角线旧值？
3. Hirschberg 中 `right[q]` 为什么对应原 `y` 的后 $q$ 个字符，而不是前 $q$ 个？
4. 两个字符串完全相同且长为 1000 时，方法 A 的答案长度是多少？方法 B 的递归树高度是多少？

---

### 第 47 题 · 树的同构

#### 例 47-1 · 树的同构（PTA 原索引 184）

**定位**：二叉树同构判定——递归双指针配对与“最小表示”规范化两条路线，练递归、树编码与哈希思想。

**题面**：

给定两棵树 $T_1$ 和 $T_2$。如果 $T_1$ 可以通过若干次左右孩子互换就变成 $T_2$，则称两棵树是“同构”的。现给定两棵树，请你判断它们是否是同构的。题目配有两幅示意图，文字规则如下。

- 输入：给出 2 棵二叉树的信息。对每棵树，首先在一行中给出一个非负整数 $n$（$n \le 10$），即该树的结点数，结点从 $0$ 到 $n-1$ 编号；随后 $n$ 行，第 $i$ 行对应编号为 $i$ 的结点，给出该结点中存储的 1 个英文大写字母、其左孩子结点的编号、右孩子结点的编号。如果孩子结点为空，则在相应位置上给出 `-`。数据间用一个空格分隔。题目保证每棵树内各结点中存储的字母是不同的。
- 输出：如果两棵树同构，输出 `Yes`，否则输出 `No`。

输入样例 1（对应图 1）：

```text
8
A 1 2
B 3 4
C 5 -
D - -
E 6 -
G 7 -
F - -
H - -
8
G - 4
B 7 6
F - -
A 5 1
H - -
C 0 -
D - -
E 2 -
```

输出样例 1：

```text
Yes
```

输入样例 2（对应图 2）：

```text
8
B 5 7
F - -
A 0 3
C 6 -
H - -
D - -
G 4 -
E 1 -
8
D 6 -
B 5 -
E - -
H - -
C 0 2
G - 3
F - -
A 1 4
```

输出样例 2：

```text
No
```

**核心思路**：

- 读入时记住每个出现过的孩子编号，没有被任何结点当成孩子的编号就是根；空树 `n = 0` 的根记为 `-1`。
- 同构只约束“根字母 + 孩子子树的无序配对”，不约束左右次序。方法 A 直接递归尝试两种配对；由于同树内字母互异，根相同后孩子的配对至多一种能继续深搜，复杂度 O(n)。
- 方法 B 给每棵子树算一个可比较的**规范串**：空树记为 `#`；非空子树记为 `(` + 根字母 + 两个孩子规范串中字典序较小者 + 较大者 + `)`。左右可交换只改变孩子顺序，排序后即被消去；两棵树同构当且仅当规范串相等。n ≤ 10 时直接比字符串即可，大 n 可把规范串换成哈希值/整数 ID。

```mermaid
flowchart TD
    R["读入两棵树；标记孩子编号找根"] --> B{"两子树根都空？"}
    B -->|"是"| Y["该对子树同构"]
    B -->|"否"| C{"只空一个，或根字母不同？"}
    C -->|"是"| N["不同构"]
    C -->|"否"| D["尝试 左左+右右 或 左右+右左 两种配对"]
    D --> Y
```

##### 方法 A · 递归双指针判定（O(n) 时间，O(n) 空间）

`isomorphic(a, x, b, y)` 先处理空树与根字母，再递归检查“不交换”与“交换”两种孩子配对，只要有一种全部成功就返回 1。根由 `build` 中的孩子标记数组找出；两棵树分别读入，答案只取决于两个根下标。下面程序可直接编译运行。

```c
#include <stdio.h>
#include <stdlib.h>

#define MAXN 12

typedef struct {
    char elem;
    int left, right;
} Node;

/* 读入一棵树，返回根结点的数组下标；空树（n = 0）返回 -1。 */
int build(Node t[], int n)
{
    int i, root = -1, used[MAXN] = {0};
    char l[4], r[4];

    for (i = 0; i < n; ++i) {
        scanf(" %c %3s %3s", &t[i].elem, l, r);
        if (l[0] == '-') {
            t[i].left = -1;
        } else {
            t[i].left = atoi(l);
            used[t[i].left] = 1;
        }
        if (r[0] == '-') {
            t[i].right = -1;
        } else {
            t[i].right = atoi(r);
            used[t[i].right] = 1;
        }
    }
    for (i = 0; i < n; ++i) {
        if (!used[i]) {
            root = i;
            break;
        }
    }
    return root;
}

/* 递归比较两棵子树：根相同后，允许“左左/右右”或“左右/右左”两种配对。 */
int isomorphic(const Node a[], int x, const Node b[], int y)
{
    if (x == -1 && y == -1) return 1;
    if (x == -1 || y == -1) return 0;
    if (a[x].elem != b[y].elem) return 0;

    return (isomorphic(a, a[x].left, b, b[y].left) &&
            isomorphic(a, a[x].right, b, b[y].right)) ||
           (isomorphic(a, a[x].left, b, b[y].right) &&
            isomorphic(a, a[x].right, b, b[y].left));
}

int main(void)
{
    int n1, n2, r1, r2;
    Node t1[MAXN], t2[MAXN];

    if (scanf("%d", &n1) != 1) return 0;
    r1 = build(t1, n1);
    if (scanf("%d", &n2) != 1) return 0;
    r2 = build(t2, n2);

    printf("%s\n", isomorphic(t1, r1, t2, r2) ? "Yes" : "No");
    return 0;
}
```

##### 方法 B · 括号串最小表示（最坏 O(n²) 时间，O(n²) 最坏临时空间）

`encode(t, r, out)` 递归得到每个孩子的规范串，把较小的串排前面，再用根字母与一层括号包起来；空树返回 `#`。两棵树的根规范串相等即同构。串长最多 $4n+1$（n ≤ 10 时为 41），`BUFSZ = 64` 足够；若 n 很大，应把长字符串换成哈希或 interning，避免反复拷贝。

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 12
#define BUFSZ 64   /* n <= 10 时规范串最长 4n+1 = 41 个字符 */

typedef struct {
    char elem;
    int left, right;
} Node;

/* 读入一棵树，返回根结点的数组下标；空树（n = 0）返回 -1。 */
int build(Node t[], int n)
{
    int i, root = -1, used[MAXN] = {0};
    char l[4], r[4];

    for (i = 0; i < n; ++i) {
        scanf(" %c %3s %3s", &t[i].elem, l, r);
        if (l[0] == '-') {
            t[i].left = -1;
        } else {
            t[i].left = atoi(l);
            used[t[i].left] = 1;
        }
        if (r[0] == '-') {
            t[i].right = -1;
        } else {
            t[i].right = atoi(r);
            used[t[i].right] = 1;
        }
    }
    for (i = 0; i < n; ++i) {
        if (!used[i]) {
            root = i;
            break;
        }
    }
    return root;
}

/* 空子树统一编码为 "#"；非空子树编码为 "(" + 根字母 + 两个孩子的编码 + ")"，
 * 两个孩子按字典序排序，从而把“可以互换左右孩子”这一自由度消掉。 */
void encode(const Node t[], int r, char out[])
{
    char a[BUFSZ], b[BUFSZ], tmp[BUFSZ];
    size_t la, lb;

    if (r == -1) {
        strcpy(out, "#");
        return;
    }
    encode(t, t[r].left, a);
    encode(t, t[r].right, b);
    if (strcmp(a, b) > 0) {
        strcpy(tmp, a);
        strcpy(a, b);
        strcpy(b, tmp);
    }
    la = strlen(a);
    lb = strlen(b);
    out[0] = '(';
    out[1] = t[r].elem;
    memcpy(out + 2, a, la);
    memcpy(out + 2 + la, b, lb);
    out[2 + la + lb] = ')';
    out[3 + la + lb] = '\0';
}

int main(void)
{
    int n1, n2, r1, r2;
    Node t1[MAXN], t2[MAXN];
    char s1[BUFSZ], s2[BUFSZ];

    if (scanf("%d", &n1) != 1) return 0;
    r1 = build(t1, n1);
    if (scanf("%d", &n2) != 1) return 0;
    r2 = build(t2, n2);

    encode(t1, r1, s1);
    encode(t2, r2, s2);
    printf("%s\n", strcmp(s1, s2) == 0 ? "Yes" : "No");
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A 递归双指针 | O(n) | O(n) 递归栈与树数组 | 只需判断一对树；实现短、常数小；递归深度受栈限制 |
| B 括号串最小表示 | 最坏 O(n²)（反复拼接字符串）；n ≤ 10 可忽略 | O(n²) 最坏临时空间（递归各层缓冲区） | 需要给同构类一个可比较的指纹；大 n 可改用哈希/interning |

##### 坑

1. 读字母用 `scanf(" %c", ...)` 或 `%s` 读字母串，前面的空格用来跳过换行；孩子字段用 `%s` 读成字符串，不能用 `%d` 直接读 `-`。
2. 根不一定是 0：要用“没有出现过在孩子位置的编号”找根，别默认 `root = 0`。`n = 0` 也要处理：两棵空树是 `Yes`，一空一非空是 `No`。
3. 必须允许在任意结点交换左右孩子；只比较根、层序或中序都不够。方法 A 的两个配对用 `||` 连接，不要漏掉交换分支。
4. 方法 B 的规范串必须包含根字母。只对两个孩子的编码排序而不写根字母，会把单结点 `A` 与单结点 `B` 误判为同构。
5. 规范串的排序要**递归地**作用于每棵子树，而不是只在根处比较左、右孩子的字母；编码必须有唯一可解析的格式（这里用括号与 `#`）。
6. 规范串缓冲区要能放下最坏长度并留出 `'\0'`；若把 `n` 放宽到很大，固定长度缓冲区会溢出，且拼串的 O(n²) 也会超时。
7. 若题目不再保证同棵树内字母互异，方法 A 的两个配对分支可能同时继续深搜，最坏不再线性；规范串仍能判定，但应改用哈希/interning 做大规模判定。

##### 变体自测

1. 一棵树只有左孩子，另一棵同形但只有右孩子，两棵树是否同构？
2. 如果只允许交换根的孩子而不允许交换更深层，判定条件应怎样改？
3. 如果结点字母不再保证互异，方法 A 的 O(n) 结论还成立吗？应如何修正分析？
4. 若把 n 扩大到 $10^5$，如何用树哈希代替方法 B 的长字符串？

---

### 第 48 题 · 拓扑排序：拆积木

#### 例 48-1 · 拆积木（PTA 原索引 202）

**定位**：把网格表面的相邻关系转成积木之间的依赖 DAG，求字典序最小的拓扑序；练入度计数、堆与有序集合。

**题面**：

给定一个由带编号的积木搭成的长方体。每块积木的厚度都一样，由若干个单位边长的相邻方块组成（**相邻**是指两个方块有一面重合）。现在要求将这个长方体中的积木一块一块拆掉。每块积木只能从顶端取出，并且取出时不能移动还在长方体中的其它积木。请你给出一个拆积木的顺序。当然这种顺序可能是不唯一的，我们规定当有多种选择时，总是取出编号最小的那个。

- 输入格式：第一行给出两个正整数 $N$ 和 $M$（$1 \le N, M \le 1000$），分别为长方体的高度和宽度。随后 $N$ 行，每行给出 $M$ 个整数，为对应位置上积木的编号。编号为不超过 $10^6$ 的正整数，数字间以空格分隔。题目保证不同积木的编号是不同的。
- 输出格式：在一行中输出按照题目限定可以拆卸积木的顺序。数字间以 1 个空格分隔，行首尾不得有多余空格。如果拆卸到某一步发现无法继续了，则在对应位置上输出 `Impossible`，然后结束。注意 `Impossible` 前也要有分隔用的空格（若它前面已有输出）。

输入样例 1：

```text
5 5
4 4 4 11 11
9 9 4 2 1
9 5 4 4 4
7 3 3 6 10
8 8 8 10 10
```

输出样例 1：

```text
11 1 2 4 6 9 5 3 7 8 10
```

输入样例 2：

```text
4 3
8 9 7
4 4 4
5 6 4
1 4 4
```

输出样例 2：

```text
7 8 9 Impossible
```

**核心思路**：

- 把每个编号看成一个顶点。按源页的坐标约定，第 0 行在最上方；若某格正上方是另一种编号的积木，则上方积木必须比下方积木先拆，连一条有向边“上方 → 下方”。
- 一块积木当前可取，当且仅当没有任何**仍然存在**的异号积木压在它的任一格正上方，即它在依赖图中的“未消去入度”为 0。每步从当前可取集合中取编号最小者输出——这正是依赖图的**字典序最小拓扑序**，所以优先队列/有序集取最小是必要的。
- 方法 A 不显式存边：用 `blocked[id]` 统计压在 `id` 正上方的异号格子数；取出 `b` 时，只检查 `b` 的每个格子的正下方格子，若下方是不同积木就把它的 `blocked` 减 1，减到 0 就入最小堆。方法 B 为每一对上下相邻的异号格子显式建一条边（同一对积木可有多条重边），用线段树维护“当前可取编号”的最小值。
- 两种方法共享同一贪心规则；题意已唯一规定每步的选择，所以差异只能在依赖图表示与取最小可用编号的数据结构上。普通栈/队列、最大堆，或从汇点反向贪心，都不能保证字典序最小（例如 `4→1, 2→4` 再加孤立点 `3`，正向贪心得 `2 3 4 1`，反向按最大汇点会得到 `2 4 1 3`）。

```mermaid
flowchart TD
    G["网格：上格编号与下格编号不同"] --> E["建立依赖 上方积木 -> 下方积木"]
    E --> D["统计 blocked 计数 / 入度"]
    D --> H["所有入度为 0 的积木进最小堆或有序集"]
    H --> P["弹出当前最小编号 b 并输出"]
    P --> R["删除 b；检查各格正下方，释放被压积木"]
    R --> Q{"还有可取积木？"}
    Q -->|"有"| P
    Q -->|"没有"| F{"已输出块数等于总块数？"}
    F -->|"是"| OK["结束"]
    F -->|"否"| IMP["补分隔空格并输出 Impossible"]
```

##### 方法 A · 按编号归拢格子 + 小根堆（O(NM + U + K log K) 时间，O(NM + U) 空间）

先把所有格子按编号用计数排序归拢到 `cellIdx` 区间，再统计 `blocked[id]`；初始 `blocked = 0` 的编号入小根堆。每次弹出堆顶 `b` 输出，遍历 `b` 的每组格子并只检查其正下方，若下方是另一积木 `a`，就 `--blocked[a]`，减到 0 时入堆。堆空后若已输出数少于出现过的不同编号数，就在末尾补 `Impossible`。其中 U = 10^6 为编号值域，K 为不同积木数。

```c
#include <stdio.h>

#define MAXID 1000000
#define MAXCELL 1000000

static int grid[MAXCELL];        /* grid[idx]：第 idx 格的积木编号，idx = r*M + c */
static int blocked[MAXID + 1];   /* 仍压在该积木正上方的“异号”格子数 */
static int start[MAXID + 2];     /* 每个编号在 cellIdx 中的区间左端 */
static int cursor[MAXID + 2];    /* 填 cellIdx 时的游标 */
static int cellIdx[MAXCELL];     /* 按编号分组存放格子下标 */
static int heap[MAXCELL];        /* 当前可拆积木的小根堆（按编号） */
static int heapSize;

static void heapPush(int x)
{
    int i = heapSize++;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p] <= x) break;
        heap[i] = heap[p];
        i = p;
    }
    heap[i] = x;
}

static int heapPop(void)
{
    int top = heap[0];
    int x = heap[--heapSize];
    int i = 0;

    for (;;) {
        int l = 2 * i + 1, r = l + 1, s = i;
        if (l < heapSize && heap[l] < x) s = l;
        if (r < heapSize && heap[r] < (s == l ? heap[l] : x)) s = r;
        if (s == i) break;
        heap[i] = heap[s];
        i = s;
    }
    if (heapSize > 0) heap[i] = x;
    return top;
}

int main(void)
{
    int N, M, r, c, id, k, total = 0, removed = 0, first = 1;
    int cells;

    if (scanf("%d %d", &N, &M) != 2) return 0;
    cells = N * M;

    /* 读入矩阵；先用 start[id+1] 统计编号 id 的格子数。 */
    for (k = 0; k < cells; ++k) {
        scanf("%d", &grid[k]);
        ++start[grid[k] + 1];
    }
    /* 前缀和：start[id] = 编号小于 id 的格子总数，start[id+1]-start[id] = id 的格子数。 */
    for (id = 0; id <= MAXID; ++id) {
        start[id + 1] += start[id];
        if (start[id + 1] > start[id]) ++total;   /* 出现过编号 id 的格子 */
    }
    for (id = 0; id <= MAXID; ++id) cursor[id] = start[id];
    for (k = 0; k < cells; ++k) {
        id = grid[k];
        cellIdx[cursor[id]++] = k;
    }

    /* 正上方格子与本格编号不同，就给本格所属积木增加一个“被压”计数。 */
    for (r = 1; r < N; ++r) {
        for (c = 0; c < M; ++c) {
            int idx = r * M + c;
            if (grid[idx - M] != grid[idx]) ++blocked[grid[idx]];
        }
    }

    /* 初始没有任何异号格子压在上方的积木入堆。 */
    for (id = 1; id <= MAXID; ++id) {
        if (start[id + 1] > start[id] && blocked[id] == 0) heapPush(id);
    }

    while (heapSize > 0) {
        int b = heapPop();
        if (!first) putchar(' ');
        printf("%d", b);
        first = 0;
        ++removed;

        /* 取走 b 的每个格子后，只可能解放它正下方的格子。 */
        for (k = start[b]; k < start[b + 1]; ++k) {
            int idx = cellIdx[k];
            r = idx / M;
            if (r + 1 >= N) continue;
            id = grid[idx + M];
            if (id != b && --blocked[id] == 0) heapPush(id);
        }
    }

    if (removed < total) {
        printf("%sImpossible", first ? "" : " ");
    }
    putchar('\n');
    return 0;
}
```

##### 方法 B · 显式依赖图 + 线段树维护最小编号（O(NM + U + (K + E) log U) 时间，O(NM + U) 空间）

为每对上下相邻且编号不同的格子建一条有向边，头插法建邻接表；同一对积木之间可以有多条边，入度按格子对逐条计数。线段树叶子 `id` 存“若积木 `id` 当前可取则为 `id`，否则为 `INF`”，根结点就是全局最小可取编号。每步取出根、把该叶子置 `INF`，沿其出边逐条减入度，减到 0 的积木把叶子恢复为自身编号。E 为上下相邻异号格子对的总数（$E \le (N-1)M$）。

```c
#include <stdio.h>
#include <string.h>

#define MAXID 1000000
#define MAXCELL 1000000
#define BASE 1048576     /* 2^20，覆盖编号 0..1000000 的线段树叶子数 */
#define INF 0x3f3f3f3f

static int grid[MAXCELL];
static int head[MAXID + 1];        /* 显式反图：压在上面的积木 -> 被压的积木 */
static int indeg[MAXID + 1];       /* 被多少“相邻格子对”压住 */
static int to[MAXCELL], nxt[MAXCELL];   /* 边数 <= (N-1)M <= 999000 */
static unsigned char seen[MAXID + 1];
static int ids[MAXCELL];           /* 实际出现过的积木编号 */
static int seg[2 * BASE];          /* 线段树：叶子存“可取的最小支编号”，否则 INF */

static void setValue(int id, int value)
{
    int i = BASE + id;
    seg[i] = value;
    for (i >>= 1; i > 0; i >>= 1) {
        seg[i] = seg[2 * i] < seg[2 * i + 1] ? seg[2 * i] : seg[2 * i + 1];
    }
}

int main(void)
{
    int N, M, r, c, i, k, total = 0, edgeCount = 0, removed = 0, first = 1;

    if (scanf("%d %d", &N, &M) != 2) return 0;
    for (r = 0; r < N; ++r) {
        for (c = 0; c < M; ++c) {
            int id;
            scanf("%d", &id);
            grid[r * M + c] = id;
            if (!seen[id]) {
                seen[id] = 1;
                ids[total++] = id;
            }
        }
    }
    for (i = 0; i <= MAXID; ++i) head[i] = -1;

    /* 上下相邻且编号不同的两格产生一条有向边：上方积木 -> 下方积木。
     * 同一对积木之间可能有多条边，入度按格子对计数，出边逐条消去即可。 */
    for (r = 1; r < N; ++r) {
        for (c = 0; c < M; ++c) {
            int u = grid[(r - 1) * M + c];
            int v = grid[r * M + c];
            if (u == v) continue;
            to[edgeCount] = v;
            nxt[edgeCount] = head[u];
            head[u] = edgeCount++;
            ++indeg[v];
        }
    }

    for (i = 0; i < 2 * BASE; ++i) seg[i] = INF;
    for (i = 0; i < total; ++i) {
        int id = ids[i];
        if (indeg[id] == 0) setValue(id, id);
    }
    for (i = BASE - 1; i >= 1; --i) {
        seg[i] = seg[2 * i] < seg[2 * i + 1] ? seg[2 * i] : seg[2 * i + 1];
    }

    while (seg[1] != INF) {
        int b = seg[1];
        if (!first) putchar(' ');
        printf("%d", b);
        first = 0;
        ++removed;
        setValue(b, INF);
        for (k = head[b]; k != -1; k = nxt[k]) {
            int v = to[k];
            if (--indeg[v] == 0) setValue(v, v);
        }
    }

    if (removed < total) {
        printf("%sImpossible", first ? "" : " ");
    }
    putchar('\n');
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A 隐式释放 + 小根堆 | O(NM + U + K log K) | O(NM + U) | U = 10^6 直接开编号数组，常数小、代码短；堆只存可取积木 |
| B 显式依赖图 + 线段树 | O(NM + U + (K + E) log U) | O(NM + U) | 需要保留每条依赖边/附加边权信息时更易扩展；有序集用线段树替代堆 |

##### 坑

1. 每步必须取当前可取积木中**编号最小**的那个。普通队列、栈、最大堆都不对；从汇点反向按最大编号贪心也不保证正序字典序最小。
2. 依赖只来自“正上方相邻且编号不同的格子”，不要把同一列更远的格子全算进去，也不要漏掉同一块积木不同位置的多个阻塞面。
3. 同一个编号可占多个格子，同一对积木之间也可能有多条上下相邻的格子对。`blocked`/入度要按格子对逐条累加、逐条消去，不能把同一对积木去重成一条边。
4. 同编号的上下相邻格子不产生依赖；取出 `b` 时不要因此误减 `blocked[b]` 或把计数减成负数。
5. 取出 `b` 后只释放它每个格子**正下方**的那个格子所属的积木；若 `b` 的格子已在最后一行则没有下方格子。
6. 统计“出现过的不同编号数”不能直接用 $NM$（一个编号可占多格），也不能假设编号连续；本题 K ≤ NM ≤ 10^6。
7. 输出 `Impossible` 时要接在已有输出之后并补一个空格；若第一步就卡住，则直接输出 `Impossible`，行首不能有空格。
8. 编号值域到 10^6，数组要按这个值域开（或用压缩后的编号），不能按“编号最大值 = 积木块数”来开小数组。

##### 变体自测

1. 若规则改成“每步取当前可取积木中编号最大的”，小根堆和方法 B 的线段树各应怎样改？输出会升序还是降序？
2. 若 $N = 1$（只有一层），最优拆卸顺序是什么？
3. 若编号不是不超过 $10^6$ 的整数，而是长整数或字符串，如何修改“取最小”的数据结构？
4. 若只要求给出任意一个可行拆卸顺序、不要求字典序最小，能否把最小堆换成普通队列？若仍要判无解，判据是什么？

---

### 第 49 题 · 关键路径：求关键活动

#### 例 49-1 · 求图中关键活动（PTA 原索引 313）

**定位**：AOE 网的关键路径——按拓扑序求事件最早发生时间 `ve`，按逆拓扑序求最迟发生时间 `vl`，再由 `ve[u] + w == vl[v]` 输出关键活动；无环失败判定。

**题面**：

请编写程序，实现求带权的有向图中关键活动的算法。

- 输入格式：首先在第一行给出两个正整数，依次为当前要创建的图的顶点数 $n$（$n \le 100$）和边数 $m$。随后 $m$ 行，每行给出一条**有向**边的起点编号、终点编号、权重。顶点编号从 0 开始，权重（$\le 100$）为整数。同行数字均以一个空格分隔。
- 输出格式：按格式 `<u, v>` 输出关键活动，其中 `u` 为起点编号，`v` 为终点编号。按起点编号的升序，每行输出一个活动。起点编号相同时，与输入的顺序相反，即先输入的边后输出。最后一行输出 `关键路径分析结果为 x`，其中 `x` 为 1 表示关键路径已成功求出，为 0 表示不成功。

输入样例 1：

```text
9 12
0 1 5
0 2 3
1 4 4
1 5 2
2 3 6
2 4 1
3 6 7
4 6 3
4 7 5
5 7 6
6 8 2
7 8 8
```

输出样例 1：

```text
<0, 1>
<1, 4>
<4, 7>
<7, 8>
关键路径分析结果为 1
```

输入样例 2：

```text
8 9
0 2 3
0 4 5
1 2 12
1 4 7
3 4 9
4 5 2
4 6 1
5 7 2
7 4 41
```

输出样例 2：

```text
关键路径分析结果为 0
```

**核心思路**：

- 事件最早发生时间 `ve[v]` 是从源点到 `v` 的最长路径长度；把所有入度为 0 的事件初始化为 0，按拓扑序用 `ve[v] = max(ve[v], ve[u] + w)` 松弛。
- 工程总工期 `total = max(ve)`。事件最迟发生时间 `vl` 先全部初始化为 `total`，再按逆拓扑序用 `vl[u] = min(vl[u], vl[v] - w)` 收紧（等式约束下 `vl[v] - w` 是该活动最迟开始时间）。
- 活动 `u → v`（权 w）是关键活动当且仅当 `ve[u] + w == vl[v]`（最早开始等于最迟开始）。
- 判失败按源页参考实现：图中有向环 ⇔ 得不到完整拓扑序 ⇔ `关键路径分析结果为 0`。多源/多汇的 DAG 仍按同一 `ve/vl` 规则计算并输出 `1`；源页样例 2 只演示了有环失败。
- 输出顺序：外层 `u` 从 0 到 `n-1`；每个 `u` 的边用头插邻接表遍历，头插使链上的顺序恰好是同起点边的**输入逆序**。

```mermaid
flowchart TD
    I["读入 n,m 与有向边表"] --> K["Kahn 或 DFS 求拓扑序；正向最长路求 ve"]
    K --> C{"存在有向环？"}
    C -->|"是"| Z["输出 关键路径分析结果为 0"]
    C -->|"否"| V["vl 全部置为 total；按逆拓扑序求 vl"]
    V --> E["检查 ve[u] + w == vl[v]，按起点升序、同起点输入逆序输出"]
    E --> OK["输出 关键路径分析结果为 1"]
```

##### 方法 A · Kahn 拓扑 + ve/vl 正反两次松弛（O(n + m) 时间，O(n + m) 空间）

用入度队列产生拓扑序 `order`，同时正向松弛 `ve`；若 `order` 长度小于 n 就说明有环，只输出失败行。否则求 `total`、初始化 `vl`，按 `order` 逆序用所有出边收紧 `vl`。最后遍历每个起点的邻接表输出关键活动；头插邻接表的链序就是输入逆序。

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int to, weight, next;
} AdjEdge;

int main(void)
{
    int n, m, i, k;
    int *head, *indeg, *ve, *vl, *queue, *order;
    AdjEdge *adj;

    if (scanf("%d %d", &n, &m) != 2) return 0;
    head = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    indeg = (int *)calloc((size_t)(n + 1), sizeof(int));
    ve = (int *)calloc((size_t)(n + 1), sizeof(int));
    vl = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    queue = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    order = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    adj = (AdjEdge *)malloc(sizeof(AdjEdge) * (size_t)(m + 1));
    if (!head || !indeg || !ve || !vl || !queue || !order || !adj) {
        return 0;
    }

    for (i = 0; i < n; ++i) head[i] = -1;
    for (k = 0; k < m; ++k) {
        int u, v, w;
        scanf("%d %d %d", &u, &v, &w);
        adj[k].to = v;
        adj[k].weight = w;
        adj[k].next = head[u];
        head[u] = k;
        ++indeg[v];
    }

    /* 正向拓扑序：最长路松弛求各事件最早发生时间 ve。 */
    int qh = 0, qt = 0, count = 0;
    for (i = 0; i < n; ++i) {
        if (indeg[i] == 0) queue[qt++] = i;
    }
    while (qh < qt) {
        int u = queue[qh++];
        order[count++] = u;
        for (k = head[u]; k != -1; k = adj[k].next) {
            int v = adj[k].to;
            if (ve[u] + adj[k].weight > ve[v]) {
                ve[v] = ve[u] + adj[k].weight;
            }
            if (--indeg[v] == 0) queue[qt++] = v;
        }
    }

    if (count < n) {   /* 有向图有环，关键路径不存在 */
        printf("关键路径分析结果为 0\n");
        return 0;
    }

    int total = 0;
    for (i = 0; i < n; ++i) {
        if (ve[i] > total) total = ve[i];
    }
    for (i = 0; i < n; ++i) vl[i] = total;   /* 先统一取工程总工期 */
    /* 逆拓扑序：最迟发生时间 vl[u] = min(vl[v] - w)。 */
    for (i = count - 1; i >= 0; --i) {
        int u = order[i];
        for (k = head[u]; k != -1; k = adj[k].next) {
            int v = adj[k].to;
            if (vl[v] - adj[k].weight < vl[u]) {
                vl[u] = vl[v] - adj[k].weight;
            }
        }
    }

    /* 起点升序；邻接表用头插法建成，同一起点的边恰好是输入逆序。 */
    for (i = 0; i < n; ++i) {
        for (k = head[i]; k != -1; k = adj[k].next) {
            int v = adj[k].to;
            if (ve[i] + adj[k].weight == vl[v]) {
                printf("<%d, %d>\n", i, v);
            }
        }
    }
    printf("关键路径分析结果为 1\n");

    free(head); free(indeg); free(ve); free(vl);
    free(queue); free(order); free(adj);
    return 0;
}
```

##### 方法 B · 三色 DFS 求拓扑序 + ve/vl（O(n + m) 时间，O(n + m) 空间）

用 `color[u]`（白 0、灰 1、黑 2）做 DFS：遇到仍为灰色的后继说明有环；每个结点变黑时写入 `post[]`。无环时把 `post[]` 从后往前读就是拓扑序，按它正向松弛 `ve`；`post[]` 从前往后读就是逆拓扑序，按它反向收紧 `vl`。其余输出逻辑与方法 A 相同；$n \le 100$ 时递归深度安全。

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int to, weight, next;
} AdjEdge;

static int n, m;
static AdjEdge *adj;
static int *head, *color, *post;
static int postCount, hasCycle;

/* DFS：白(0)未访问、灰(1)在栈上、黑(2)已完成；指回灰点说明有环。
 * 逆后序（post 从后往前）就是一张 DAG 的拓扑序。 */
static void dfs(int u)
{
    int e;
    color[u] = 1;
    for (e = head[u]; e != -1; e = adj[e].next) {
        int v = adj[e].to;
        if (color[v] == 0) {
            dfs(v);
        } else if (color[v] == 1) {
            hasCycle = 1;
        }
    }
    color[u] = 2;
    post[postCount++] = u;
}

int main(void)
{
    int i, k;

    if (scanf("%d %d", &n, &m) != 2) return 0;
    head = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    adj = (AdjEdge *)malloc(sizeof(AdjEdge) * (size_t)(m + 1));
    color = (int *)calloc((size_t)(n + 1), sizeof(int));
    post = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    if (!head || !adj || !color || !post) return 0;

    for (i = 0; i < n; ++i) head[i] = -1;
    for (k = 0; k < m; ++k) {
        int u, v, w;
        scanf("%d %d %d", &u, &v, &w);
        adj[k].to = v;
        adj[k].weight = w;
        adj[k].next = head[u];
        head[u] = k;
    }

    for (i = 0; i < n; ++i) {
        if (color[i] == 0) dfs(i);
    }
    if (hasCycle) {
        printf("关键路径分析结果为 0\n");
        return 0;
    }

    int *ve = (int *)calloc((size_t)(n + 1), sizeof(int));
    int *vl = (int *)malloc(sizeof(int) * (size_t)(n + 1));
    if (!ve || !vl) return 0;

    /* 按拓扑序（后序数组倒着走）做最长路松弛。 */
    for (i = postCount - 1; i >= 0; --i) {
        int u = post[i];
        for (k = head[u]; k != -1; k = adj[k].next) {
            int v = adj[k].to;
            if (ve[u] + adj[k].weight > ve[v]) {
                ve[v] = ve[u] + adj[k].weight;
            }
        }
    }

    int total = 0;
    for (i = 0; i < n; ++i) {
        if (ve[i] > total) total = ve[i];
    }
    for (i = 0; i < n; ++i) vl[i] = total;
    /* 后序数组从前往后就是逆拓扑序（后继先于前驱）。 */
    for (i = 0; i < postCount; ++i) {
        int u = post[i];
        for (k = head[u]; k != -1; k = adj[k].next) {
            int v = adj[k].to;
            if (vl[v] - adj[k].weight < vl[u]) {
                vl[u] = vl[v] - adj[k].weight;
            }
        }
    }

    for (i = 0; i < n; ++i) {
        for (k = head[i]; k != -1; k = adj[k].next) {
            int v = adj[k].to;
            if (ve[i] + adj[k].weight == vl[v]) {
                printf("<%d, %d>\n", i, v);
            }
        }
    }
    printf("关键路径分析结果为 1\n");

    free(head); free(adj); free(color); free(post); free(ve); free(vl);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A Kahn + 两次松弛 | O(n + m) | O(n + m) | 不想写递归；环检测直接看拓扑长度；边数大时也适用 |
| B 三色 DFS + 两次松弛 | O(n + m) | O(n + m) | 想利用 DFS 后序直接得到逆拓扑序；n ≤ 100 时递归很安全 |

##### 坑

1. `vl` 要**先求完** `total = max(ve)`，再把所有顶点的 `vl` 统一初始化成 `total`。不要一边扫 `ve` 求最大值一边把当前前缀最大值写进 `vl[i]`，否则后面的 `vl` 会被污染。
2. `vl` 不能初始化为 0；汇点应取工程总工期，其他事件取所有后继约束 `vl[v] - w` 的最小值。
3. 失败条件是**有向环**（方法 A：拓扑序长度 < n；方法 B：DFS 遇到灰色点）。不要靠 `ve` 的某次松弛是否成功来判环，零权环可能不引起最长路数值变化。
4. 关键活动判定是 `ve[u] + w == vl[v]`，不是 `ve[u] + w == ve[v]`。后者只会选出从某源点出发的最长路 DAG 上的边；样例 1 中 `0→2` 满足 `ve` 等式却不是关键活动。
5. 同一对 `(u, v)` 可能有多条重边，要按输入边的每条记录分别判断、分别输出；空间要按 m 开，不能假设 m ≤ n(n−1)/2。
6. 同起点必须按输入**逆序**输出。头插邻接表的遍历顺序天然是输入逆序；若改成按终点排序或正序建表，会与题目要求不符。
7. 源页题目只写权重为不超过 100 的整数，没有明确写“非负”。AOE 工期按非负整数理解；若允许负权，最长路/最迟时间语义与 `vl` 初始化需另行讨论。
8. 有环时只输出 `关键路径分析结果为 0`，不要输出任何 `<u, v>`；无环但没有任何关键活动时仍要输出最后一行 `...结果为 1`。
9. 最后一行是中文加一个空格和数字 `关键路径分析结果为 1`；提交源码按 UTF-8 保存。

##### 变体自测

1. 如要求“图必须恰有一个源点且恰有一个汇点才算成功”，应在哪个位置加什么判断？
2. 若同起点的关键活动要按输入**顺序**输出，邻接表建法或输出遍历应怎样改？
3. 若只要求输出一条完整关键路径而不是全部关键活动，如何从关键活动子图构造这条路径？
4. 若允许零权边，Kahn/DFS 判环与 `ve/vl` 公式是否仍正确？若允许负权呢？

---

### 第 50 题 · 对顶堆维护中位数

#### 例 50-1 · 对顶堆维护中位数（PTA 原索引 352）

**定位**：双堆动态中位数——在裁判只提供插入/取顶接口、没有 `peek` 的条件下维持“小半最大堆 + 大半最小堆”的不变量；另给把再平衡推迟到查询的惰性版本。

**题面**：

设需要维护一个可重集合，支持的操作有：初始化集合、向集合中插入一个元素、查询集合的中位数（若有偶数个元素，则中位数为排序后中间两数的均值）、销毁集合。试利用对顶堆的思想，写出上述四种操作的实现。

函数接口：

```text
void InitSet(Set set, int capacity);  /* 初始化容量为capacity的集合set */
void Insert(Set set, ElemSet x);      /* 将元素x插入集合set */
double GetMedian(Set set);            /* 获取set的中位数 */
void DestroySet(Set set);             /* 销毁set */
```

相关类型与可用操作：

- `typedef int ElemSet;`、`typedef ElemSet HElemSet;`、`typedef int Position;`
- `typedef struct SetNode *Set; struct SetNode { MaxHeap small; MinHeap large; };`，其中 `small` 是存储较小一半数据的最大堆，`large` 是存储较大一半数据的最小堆。
- `typedef struct BinaryHeapNode *MaxHeap;`、`typedef struct BinaryHeapNode *MinHeap;`、`typedef struct BinaryHeapNode *Heap;`；`struct BinaryHeapNode { HElemSet *data; int size; int capacity; };`
- 裁判已经实现、可直接调用：`InitPQueue(Heap h, int capacity)`、`DestroyPQueue(Heap h)`、`InsertMaxHeap(MaxHeap h, HElemSet x)`、`ExtractMax(MaxHeap h)`、`InsertMinHeap(MinHeap h, HElemSet x)`、`ExtractMin(MinHeap h)`（另有 `SiftUpMax/SiftDownMax/SiftUpMin/SiftDownMin` 声明）。**没有直接查看堆顶的操作**，只能取顶后再插回。
- 裁判驱动行为：先 `malloc` 一个 `SetNode` 并读入总容量 `capacity`，调用 `InitSet(set, capacity)`；再读入指令条数 `n`，循环执行 `I x`（调用 `Insert(set, x)`）或 `Q`（输出 `printf("%.1f\n", GetMedian(set))`）；输入结束后调用 `DestroySet(set)`。测试保证插入元素总数不超过 `capacity`，且不会查询空集。

输入样例：

```text
10
8
I 1 Q I 4 Q I 2 Q I 8 Q
```

输出样例：

```text
1.0
2.5
2.0
3.0
```

**核心思路**：

- 不变量：`max(small) ≤ min(large)`，且 `small->size == large->size`（偶数个）或 `small->size == large->size + 1`（奇数个）。于是奇数个中位数是 `small` 堆顶，偶数个是 `small`、`large` 两个堆顶的平均值。
- 读堆顶不能用 peek：统一写成 `ExtractMax(small)` 后马上 `InsertMaxHeap(small, ...)`，或 `ExtractMin(large)` 后 `InsertMinHeap(large, ...)`。
- 方法 A（即时平衡）：每次 `Insert` 根据两堆当前大小决定新元素的归属。两堆等大时，先看 `large` 的堆顶，把 `x` 与该顶中较小者放 `small`、较大者放 `large`，使 `small` 比 `large` 多 1；`small` 多 1 时对称地看 `small` 堆顶，插入后两堆等大。`GetMedian` 读顶后原样放回，`Insert` 与 `GetMedian` 都是 O(log n)。
- 方法 B（惰性/延迟平衡）：`Insert` 只保证分区有序——`x ≤ max(small)` 就进 `small`，否则进 `large`——暂不要求大小差满足不变量。`GetMedian` 先不断把 `small` 堆顶（最大值）搬到 `large`，或把 `large` 堆顶（最小值）搬到 `small`，直到大小关系恢复，再读取中位数。每次插入至多让大小差增 1，每次搬移让差的绝对值减 2，所以所有查询累计的搬移次数是 O(插入次数) 的，摊还 O(log n)；最坏单次查询可能因此前长期只插入而一次搬很多个元素。
- 本题只有插入与查询、没有删除操作，所以不需要引入滑动窗口中位数那套延迟删除哈希表；这里给出的是同一对顶堆的另一种再平衡时机。

```mermaid
flowchart LR
    I["Insert x"] --> C{"small 与 large 大小关系？"}
    C -->|"相等：最终 small 多 1"| A1["取 large 顶：较小者留 small，较大者进 large"]
    C -->|"small 多 1：最终两堆等大"| A2["取 small 顶：较小者留 small，较大者进 large"]
    A1 --> Q["GetMedian"]
    A2 --> Q
    Q --> O{"奇数个？"}
    O -->|"是"| M1["返回 max(small)"]
    O -->|"否"| M2["返回 (max(small) + min(large)) / 2.0"]
```

##### 方法 A · 对顶堆即时平衡（Insert 与 GetMedian 均 O(log n)，O(n) 空间）

`InitSet` 分别为两个 `BinaryHeapNode` 申请空间并调用 `InitPQueue`；`Insert` 在两堆等大时交换/分配 `large` 堆顶与 `x`，在 `small` 多 1 时对称分配 `small` 堆顶与 `x`；`GetMedian` 取出堆顶读数后立即放回，偶数个用 `((double)a + (double)b) / 2.0`。`DestroySet` 依次销毁两个堆。下面完整程序在本地补全了裁判的堆操作与驱动；实际提交只复制代码中“提交区”的 `InitSet`、`Insert`、`GetMedian`、`DestroySet` 四个函数。

```c
#include <stdio.h>
#include <stdlib.h>

/* ===== 以下堆实现与驱动 main 是本地补全；PTA 提交时只交“提交区”的 4 个函数 ===== */
typedef int ElemSet;
typedef ElemSet HElemSet;
typedef int Position;
typedef struct BinaryHeapNode *MaxHeap;
typedef struct BinaryHeapNode *MinHeap;
typedef struct BinaryHeapNode *Heap;

struct BinaryHeapNode {
    HElemSet *data;
    int size;
    int capacity;
};

void InitPQueue(Heap h, int capacity)
{
    h->data = capacity > 0 ? (HElemSet *)malloc(sizeof(HElemSet) * (size_t)capacity) : NULL;
    h->size = 0;
    h->capacity = capacity;
}

void DestroyPQueue(Heap h)
{
    free(h->data);
    h->data = NULL;
    free(h);
}

void SiftUpMax(MaxHeap h, Position i)
{
    HElemSet x = h->data[i];
    while (i > 0) {
        Position p = (i - 1) / 2;
        if (h->data[p] >= x) break;
        h->data[i] = h->data[p];
        i = p;
    }
    h->data[i] = x;
}

void SiftDownMax(MaxHeap h, Position i)
{
    HElemSet x = h->data[i];
    int n = h->size;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < n && h->data[l] > x) big = l;
        if (r < n && h->data[r] > (big == l ? h->data[l] : x)) big = r;
        if (big == i) break;
        h->data[i] = h->data[big];
        i = big;
    }
    h->data[i] = x;
}

void InsertMaxHeap(MaxHeap h, HElemSet x)
{
    h->data[h->size++] = x;
    SiftUpMax(h, h->size - 1);
}

HElemSet ExtractMax(MaxHeap h)
{
    HElemSet top = h->data[0];
    h->data[0] = h->data[--h->size];
    SiftDownMax(h, 0);
    return top;
}

void SiftUpMin(MinHeap h, Position i)
{
    HElemSet x = h->data[i];
    while (i > 0) {
        Position p = (i - 1) / 2;
        if (h->data[p] <= x) break;
        h->data[i] = h->data[p];
        i = p;
    }
    h->data[i] = x;
}

void SiftDownMin(MinHeap h, Position i)
{
    HElemSet x = h->data[i];
    int n = h->size;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, small = i;
        if (l < n && h->data[l] < x) small = l;
        if (r < n && h->data[r] < (small == l ? h->data[l] : x)) small = r;
        if (small == i) break;
        h->data[i] = h->data[small];
        i = small;
    }
    h->data[i] = x;
}

void InsertMinHeap(MinHeap h, HElemSet x)
{
    h->data[h->size++] = x;
    SiftUpMin(h, h->size - 1);
}

HElemSet ExtractMin(MinHeap h)
{
    HElemSet top = h->data[0];
    h->data[0] = h->data[--h->size];
    SiftDownMin(h, 0);
    return top;
}

typedef struct SetNode *Set;
struct SetNode {
    MaxHeap small;   /* 较小的一半：最大堆 */
    MinHeap large;   /* 较大的一半：最小堆 */
};

/* ===== 提交区开始：只复制下面这 4 个函数 ===== */
void InitSet(Set set, int capacity)
{
    set->small = (MaxHeap)malloc(sizeof(struct BinaryHeapNode));
    set->large = (MinHeap)malloc(sizeof(struct BinaryHeapNode));
    InitPQueue(set->small, capacity);   /* 每堆都能单独容纳 capacity 个元素 */
    InitPQueue(set->large, capacity);
}

void Insert(Set set, ElemSet x)
{
    HElemSet top;

    if (set->small->size == set->large->size) {
        /* 元素个数变成奇数：最终 small 应比 large 多 1。 */
        if (set->large->size == 0) {
            InsertMaxHeap(set->small, x);
            return;
        }
        top = ExtractMin(set->large);      /* 较大一半的最小值 */
        if (x <= top) {
            InsertMaxHeap(set->small, x);
            InsertMinHeap(set->large, top);
        } else {
            InsertMaxHeap(set->small, top);
            InsertMinHeap(set->large, x);
        }
    } else {
        /* small 恰好多 1 个；插入后应为偶数个，两堆等大。 */
        top = ExtractMax(set->small);      /* 较小一半的最大值 */
        if (x >= top) {
            InsertMaxHeap(set->small, top);
            InsertMinHeap(set->large, x);
        } else {
            InsertMaxHeap(set->small, x);
            InsertMinHeap(set->large, top);
        }
    }
}

double GetMedian(Set set)
{
    HElemSet a, b;

    if (set->small->size == set->large->size) {
        /* 偶数个：中位数是两堆顶的均值；没有 peek，取出读数后再放回。 */
        a = ExtractMax(set->small);
        b = ExtractMin(set->large);
        InsertMaxHeap(set->small, a);
        InsertMinHeap(set->large, b);
        return ((double)a + (double)b) / 2.0;
    } else {
        /* 奇数个：较小一半的堆顶。 */
        a = ExtractMax(set->small);
        InsertMaxHeap(set->small, a);
        return (double)a;
    }
}

void DestroySet(Set set)
{
    DestroyPQueue(set->small);
    DestroyPQueue(set->large);
}
/* ===== 提交区结束 ===== */

int main(void)
{
    Set set;
    int capacity, n, i;
    char cmd;
    ElemSet x;

    set = (Set)malloc(sizeof(struct SetNode));
    scanf("%d\n", &capacity);
    InitSet(set, capacity);
    scanf("%d\n", &n);
    for (i = 0; i < n; i++) {
        scanf("%c ", &cmd);
        if (cmd == 'I') {
            scanf("%d ", &x);
            Insert(set, x);
        } else {
            printf("%.1f\n", GetMedian(set));
        }
    }
    DestroySet(set);
    return 0;
}
```

##### 方法 B · 双堆延迟平衡（Insert O(log n)，GetMedian 摊还 O(log n)，O(n) 空间）

`Insert` 取 `small` 当前最大值作为分界（取出读顶后立即插回）：`x <= boundary` 进 `small`，否则进 `large`，不立即修大小。`GetMedian` 先按大小差把元素整批搬移，直到 `small` 比 `large` 多 1（奇数）或两者等大（偶数），再读顶并放回；两个 `while` 的累计搬移量是 O(插入次数) 的。提交方式与方法 A 相同，只复制“提交区”的四个函数。

```c
#include <stdio.h>
#include <stdlib.h>

/* ===== 以下堆实现与驱动 main 是本地补全；PTA 提交时只交“提交区”的 4 个函数 ===== */
typedef int ElemSet;
typedef ElemSet HElemSet;
typedef int Position;
typedef struct BinaryHeapNode *MaxHeap;
typedef struct BinaryHeapNode *MinHeap;
typedef struct BinaryHeapNode *Heap;

struct BinaryHeapNode {
    HElemSet *data;
    int size;
    int capacity;
};

void InitPQueue(Heap h, int capacity)
{
    h->data = capacity > 0 ? (HElemSet *)malloc(sizeof(HElemSet) * (size_t)capacity) : NULL;
    h->size = 0;
    h->capacity = capacity;
}

void DestroyPQueue(Heap h)
{
    free(h->data);
    h->data = NULL;
    free(h);
}

void SiftUpMax(MaxHeap h, Position i)
{
    HElemSet x = h->data[i];
    while (i > 0) {
        Position p = (i - 1) / 2;
        if (h->data[p] >= x) break;
        h->data[i] = h->data[p];
        i = p;
    }
    h->data[i] = x;
}

void SiftDownMax(MaxHeap h, Position i)
{
    HElemSet x = h->data[i];
    int n = h->size;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < n && h->data[l] > x) big = l;
        if (r < n && h->data[r] > (big == l ? h->data[l] : x)) big = r;
        if (big == i) break;
        h->data[i] = h->data[big];
        i = big;
    }
    h->data[i] = x;
}

void InsertMaxHeap(MaxHeap h, HElemSet x)
{
    h->data[h->size++] = x;
    SiftUpMax(h, h->size - 1);
}

HElemSet ExtractMax(MaxHeap h)
{
    HElemSet top = h->data[0];
    h->data[0] = h->data[--h->size];
    SiftDownMax(h, 0);
    return top;
}

void SiftUpMin(MinHeap h, Position i)
{
    HElemSet x = h->data[i];
    while (i > 0) {
        Position p = (i - 1) / 2;
        if (h->data[p] <= x) break;
        h->data[i] = h->data[p];
        i = p;
    }
    h->data[i] = x;
}

void SiftDownMin(MinHeap h, Position i)
{
    HElemSet x = h->data[i];
    int n = h->size;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, small = i;
        if (l < n && h->data[l] < x) small = l;
        if (r < n && h->data[r] < (small == l ? h->data[l] : x)) small = r;
        if (small == i) break;
        h->data[i] = h->data[small];
        i = small;
    }
    h->data[i] = x;
}

void InsertMinHeap(MinHeap h, HElemSet x)
{
    h->data[h->size++] = x;
    SiftUpMin(h, h->size - 1);
}

HElemSet ExtractMin(MinHeap h)
{
    HElemSet top = h->data[0];
    h->data[0] = h->data[--h->size];
    SiftDownMin(h, 0);
    return top;
}

typedef struct SetNode *Set;
struct SetNode {
    MaxHeap small;   /* 较小的一半：最大堆 */
    MinHeap large;   /* 较大的一半：最小堆 */
};

/* ===== 提交区开始：只复制下面这 4 个函数 ===== */
void InitSet(Set set, int capacity)
{
    set->small = (MaxHeap)malloc(sizeof(struct BinaryHeapNode));
    set->large = (MinHeap)malloc(sizeof(struct BinaryHeapNode));
    InitPQueue(set->small, capacity);
    InitPQueue(set->large, capacity);
}

/* 插入只负责把元素放对分区：x <= max(small) 进 small，否则进 large。
 * 两堆的大小差允许暂时失衡，留到 GetMedian 时再搬移补齐。 */
void Insert(Set set, ElemSet x)
{
    HElemSet boundary;

    if (set->small->size == 0) {
        InsertMaxHeap(set->small, x);
        return;
    }
    boundary = ExtractMax(set->small);   /* 读当前 small 的最大值 */
    InsertMaxHeap(set->small, boundary); /* 读后原样放回 */
    if (x <= boundary) {
        InsertMaxHeap(set->small, x);
    } else {
        InsertMinHeap(set->large, x);
    }
}

double GetMedian(Set set)
{
    HElemSet a, b;

    /* 懒平衡：先让 small 的大小等于 large，或比 large 多 1。
     * 每次搬移都把大小差缩小 2，而每次插入至多让差增大 1，
     * 所以所有查询累计的搬移次数是 O(插入次数) 的。 */
    while (set->small->size > set->large->size + 1) {
        InsertMinHeap(set->large, ExtractMax(set->small));
    }
    while (set->small->size < set->large->size) {
        InsertMaxHeap(set->small, ExtractMin(set->large));
    }

    if (set->small->size == set->large->size) {
        a = ExtractMax(set->small);
        b = ExtractMin(set->large);
        InsertMaxHeap(set->small, a);
        InsertMinHeap(set->large, b);
        return ((double)a + (double)b) / 2.0;
    } else {
        a = ExtractMax(set->small);
        InsertMaxHeap(set->small, a);
        return (double)a;
    }
}

void DestroySet(Set set)
{
    DestroyPQueue(set->small);
    DestroyPQueue(set->large);
}
/* ===== 提交区结束 ===== */

int main(void)
{
    Set set;
    int capacity, n, i;
    char cmd;
    ElemSet x;

    set = (Set)malloc(sizeof(struct SetNode));
    scanf("%d\n", &capacity);
    InitSet(set, capacity);
    scanf("%d\n", &n);
    for (i = 0; i < n; i++) {
        scanf("%c ", &cmd);
        if (cmd == 'I') {
            scanf("%d ", &x);
            Insert(set, x);
        } else {
            printf("%.1f\n", GetMedian(set));
        }
    }
    DestroySet(set);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A 即时平衡对顶堆 | `Insert` O(log n)，`GetMedian` O(log n) | O(n)（两个堆的数组） | 插入与查询交替出现；每步都保持大小不变量，思路直接 |
| B 延迟平衡双堆 | `Insert` O(log n)，`GetMedian` 摊还 O(log n)（最坏单次可 O(n log n)） | O(n) | 先连续插入、后偶尔查询；把搬移成本推迟到查询，累计搬移 O(n) |

##### 坑

1. `SetNode` 由裁判 `malloc`；`InitSet` 只负责给 `set->small`、`set->large` 各 `malloc` 一个 `BinaryHeapNode`，再调用 `InitPQueue`。不要再 `malloc` 一个 `SetNode` 覆盖参数 `set`。
2. 裁判只给了 `ExtractMax/ExtractMin` 与 `InsertMaxHeap/InsertMinHeap`，没有 peek。读堆顶后必须把同一个元素插回原堆；偶数个查询要取出两个堆顶并分别放回，不能丢元素。
3. 不变量方向：`small` 是最大堆，存较小的一半；`large` 是最小堆，存较大的一半；奇数个时只能让 `small` 比 `large` 多 1，不能反过来，否则返回的堆顶不是中位数。
4. 偶数个求均值要用 `((double)a + (double)b) / 2.0`（或等价的浮点运算），不要写整数除法 `(a+b)/2`；输出由裁判用 `%.1f` 完成。
5. 方法 A 第一次插入时 `large` 为空，必须特判直接进 `small`；否则会从空堆 `ExtractMin`。方法 B 第一次插入同理要处理 `small` 为空。
6. 方法 B 的 `Insert` 后大小不变量可能不成立，所有读取中位数的路径都必须先执行 `GetMedian` 里的两个 `while` 再返回；不要在任何别处假定两堆已经平衡。
7. 每个堆都按 `capacity` 初始化即可：插入总数不超过 `capacity`，任一时刻每个堆的元素数都不超过它，不必把容量对半分配。
8. 题目允许可重集合与（`int` 范围内的）负数/重复值；方法 A 的比较用 `<=`/`>=` 均可保持分区，方法 B 用 `x <= boundary` 进 `small`，不得用 `<` 把重复值全部挤到 `large` 导致分区不满足。
9. 提交时只交四个函数，本地补的堆类型、`InitPQueue` 等实现与驱动 `main` 不要一起提交；若自己本地编译，不要让本地 `DestroyPQueue` 与裁判实现重复定义。

##### 变体自测

1. 若还要支持删除任意元素，双堆加“延迟删除”需要增加哪些表、如何清理堆顶并再平衡？
2. 若先连续插入 100 万个元素、最后只查询一次，方法 A 与方法 B 的搬移量差别是什么？总搬移为什么仍是 O(n)？
3. 若要求偶数个时返回下中位数（取较小者）而不是均值，不变量和返回值应怎样改？
4. 如果裁判提供的是 `PeekMax/PeekMin` 而不是只能取顶，方法 A 与方法 B 分别能省掉哪些取-插回操作？

---

### 第 51 题 · 回溯、分支限界与状态压缩 DP

#### 例 51-1 · 分书问题（PTA 原索引 327）

**定位**：把教材代码 15-4“枚举 m^n 个状态再逐个检验”升级为按人回溯剪枝；再用位掩码 DP 判可行，是回溯与状态压缩的衔接题。

**题面**：有 n 个人、m 本书（2≤n≤m≤8）。`table->t[i][j] == 1` 表示第 i 个人喜欢第 j 本书（i、j 从 0 起），为 0 则不喜欢。要把 m 本书分给 n 个人：每个人恰好分到 1 本自己喜欢的书，每本书最多分给 1 个人（书比人多时允许有书不分）。请实现函数 `void BookAssignment( Matrix table, int n, int m );`。

接口类型（裁判已给出）：
```text
typedef int ElemSet;
typedef struct MatrixNode *Matrix;
struct MatrixNode {
    ElemSet **t;
    int row;
    int col;
};
void Print( int *s, int n );   /* 裁判提供：输出一组解 */
```

函数要按**递增顺序**输出所有满足要求的解状态 `s`：`s[i]` 是第 i 个人分到的书号（**从 1 开始**，i 从 0 起）。两组解 `s1 < s2` 指存在下标 `0 ≤ k < n`，使所有 `i < k` 有 `s1[i] == s2[i]` 且 `s1[k] < s2[k]`。每得到一组解调用一次 `Print(s, n)`（输出形如 `(2, 3, 1)`）；若没有任何解，在一行中输出 `No Solution`（有解时不要输出）。

裁判驱动格式：先读 `n m`，再读 n 行、每行 m 个 0/1。样例输入：
```text
3 4
0 1 0 1
1 0 1 0
1 1 0 0
```
样例输出：
```text
(2, 3, 1)
(4, 1, 2)
(4, 3, 1)
(4, 3, 2)
```

**核心思路**：

- 按人 `0..n-1` 逐层分书，第 i 个人只在“自己喜欢且尚未被拿走”的书中挑；一旦某人无书可分就立即回退，少走大量无效分支。
- 每层书号 `j` 从小到大试，所以 DFS 输出天然按解状态字典序递增；`found` 记录是否输出过解。
- 进阶：先算 `dp[i][mask]` =“第 i..n-1 人能否在剩余书集合 mask 中全部分到喜欢的书”，再只沿 `dp` 为真的分支走，等价于用位掩码 DP 做可行性剪枝。

```mermaid
flowchart TD
    S["第 i 个人：书号 j 从小到大试"] --> Q{"喜欢第 j 本书且它还未被用？"}
    Q -->|"否"| N["试下一本 j"]
    Q -->|"是"| P["占用：used[j]=1，s[i]=j+1"]
    P --> R{"i 是最后一个人？"}
    R -->|"否"| T["递归处理第 i+1 个人"]
    T --> S
    R -->|"是"| O["Print(s,n)，记录 found"]
    O --> U["撤销 used[j]，试下一本 j"]
    N --> U
```

##### 方法 A · used[] 回溯（最坏约 O(m·P(m,n))，空间 O(n+m)）

`used[j]` 标记第 j 本书是否已被前面的人拿走；每层按书号递增枚举“喜欢且未用”的书，到 `i==n` 调用 `Print`。`P(m,n)=m!/(m−n)!` 是最大解数；无解时全部回退后输出一次 `No Solution`。提交时只复制“可提交部分”（`bk_*` 静态变量、`BookDfs`、`BookAssignment`），`Print` 由裁判给出。

```c
/* 练习15-1 分书问题 · 方法 A：used[] 回溯，逐人按书号递增枚举
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm327_block01.c -o cm327_block01
 * 提交：只需复制“可提交部分”（BookAssignment + 静态变量/BookDfs），Print 由裁判给出。
 */
#include <stdio.h>
#include <stdlib.h>

typedef enum { false, true } bool;
typedef int ElemSet;
typedef struct MatrixNode *Matrix;
struct MatrixNode {
    ElemSet **t;
    int row;
    int col;
};

/* 本地模拟裁判给出的 Print；提交时不要带这段 */
void Print(int *s, int n)
{
    int i;
    printf("(");
    for (i = 0; i < n; i++) printf("%s%d", i ? ", " : "", s[i]);
    printf(")\n");
}

static ElemSet **Create2DArray(int row, int col)
{
    int i;
    ElemSet **t = (ElemSet **)malloc(sizeof(ElemSet *) * (size_t)row);
    if (t == NULL) exit(1);
    for (i = 0; i < row; i++) {
        t[i] = (ElemSet *)malloc(sizeof(ElemSet) * (size_t)col);
        if (t[i] == NULL) exit(1);
    }
    return t;
}

static void Free2DArray(ElemSet **t, int row)
{
    int i;
    for (i = 0; i < row; i++) free(t[i]);
    free(t);
}

/* ===== 可提交部分开始 ===== */
static int bk_n, bk_m;           /* 人数、书数 */
static ElemSet **bk_t;           /* 关系矩阵 */
static int bk_s[10];             /* 当前解状态，书号从 1 开始 */
static int bk_used[10];          /* 书是否已被前面的人拿走 */
static int bk_found;             /* 是否输出过至少一组解 */

static void BookDfs(int i)
{
    int j;
    if (i == bk_n) {                     /* n 个人都分到了喜欢的书 */
        Print(bk_s, bk_n);
        bk_found = 1;
        return;
    }
    for (j = 0; j < bk_m; j++) {         /* 书号递增尝试，解自然按字典序输出 */
        if (bk_t[i][j] && !bk_used[j]) {
            bk_used[j] = 1;              /* 占用第 j+1 本书 */
            bk_s[i] = j + 1;
            BookDfs(i + 1);
            bk_used[j] = 0;              /* 回溯：撤销占用 */
        }
    }
}

void BookAssignment(Matrix table, int n, int m)
{
    int j;
    bk_t = table->t;
    bk_n = n;
    bk_m = m;
    bk_found = 0;
    for (j = 0; j < 10; j++) bk_used[j] = 0;
    BookDfs(0);
    if (!bk_found) printf("No Solution\n");
}
/* ===== 可提交部分结束 ===== */

int main(void)
{
    Matrix table;
    int n, m, i, j;

    if (scanf("%d %d", &n, &m) != 2) return 0;
    table = (Matrix)malloc(sizeof(struct MatrixNode));
    if (table == NULL) return 1;
    table->row = n;
    table->col = m;
    table->t = Create2DArray(n, m);
    for (i = 0; i < n; i++)
        for (j = 0; j < m; j++)
            if (scanf("%d", &table->t[i][j]) != 1) return 1;

    BookAssignment(table, n, m);

    Free2DArray(table->t, n);
    free(table);
    return 0;
}
```

##### 方法 B · 位掩码 DP 判可行 + 只走可行分支（O(n·m·2^m + n·L)，空间 O(n·2^m)）

`bm_like[i]` 是第 i 个人喜欢的书的位集合，`dp[i][mask]` 表示第 i..n-1 人能否在 mask 中分完；从 `dp[n][*]=1` 倒推。之后从 `mask=full` 开始枚举，只在 `dp[i+1][mask^bit]` 为真时进入下一层，`j` 递增保证字典序。`L` 为输出解数。提交时只复制“可提交部分”（`bm_*`、`BmPrintAll`、`BookAssignment`），`Print` 由裁判给出。

```c
/* 练习15-1 分书问题 · 方法 B：位掩码 DP 判可行 + 只走可行分支枚举
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm327_block02.c -o cm327_block02
 * 提交：只需复制“可提交部分”，Print 由裁判给出。
 */
#include <stdio.h>
#include <stdlib.h>

typedef enum { false, true } bool;
typedef int ElemSet;
typedef struct MatrixNode *Matrix;
struct MatrixNode {
    ElemSet **t;
    int row;
    int col;
};

/* 本地模拟裁判给出的 Print；提交时不要带这段 */
void Print(int *s, int n)
{
    int i;
    printf("(");
    for (i = 0; i < n; i++) printf("%s%d", i ? ", " : "", s[i]);
    printf(")\n");
}

static ElemSet **Create2DArray(int row, int col)
{
    int i;
    ElemSet **t = (ElemSet **)malloc(sizeof(ElemSet *) * (size_t)row);
    if (t == NULL) exit(1);
    for (i = 0; i < row; i++) {
        t[i] = (ElemSet *)malloc(sizeof(ElemSet) * (size_t)col);
        if (t[i] == NULL) exit(1);
    }
    return t;
}

static void Free2DArray(ElemSet **t, int row)
{
    int i;
    for (i = 0; i < row; i++) free(t[i]);
    free(t);
}

/* ===== 可提交部分开始 ===== */
static int bm_n, bm_m;
static ElemSet **bm_t;
static int bm_like[10];                    /* 第 i 人喜欢的书号位集合 */
static unsigned char bm_dp[11][1 << 8];    /* dp[i][mask]：第 i..n-1 人能否在 mask 中分到书 */
static int bm_s[10];

/* 当前前缀可行时，只进入 dp 判定可行的下一层；j 递增保证字典序 */
static void BmPrintAll(int i, int mask)
{
    int j;
    if (i == bm_n) {
        Print(bm_s, bm_n);
        return;
    }
    for (j = 0; j < bm_m; j++) {
        int bit = 1 << j;
        if ((bm_like[i] & bit) && (mask & bit) && bm_dp[i + 1][mask ^ bit]) {
            bm_s[i] = j + 1;
            BmPrintAll(i + 1, mask ^ bit);
        }
    }
}

void BookAssignment(Matrix table, int n, int m)
{
    int i, j, mask, full;

    bm_t = table->t;
    bm_n = n;
    bm_m = m;
    full = (1 << m) - 1;
    for (i = 0; i < n; i++) {
        bm_like[i] = 0;
        for (j = 0; j < m; j++)
            if (bm_t[i][j]) bm_like[i] |= 1 << j;
    }

    for (mask = 0; mask <= full; mask++) bm_dp[n][mask] = 1;  /* 人已分完：空任务可行 */
    for (i = n - 1; i >= 0; i--) {
        for (mask = 0; mask <= full; mask++) {
            int cand = bm_like[i] & mask;   /* 第 i 人喜欢且还在 mask 里的书 */
            bm_dp[i][mask] = 0;
            while (cand) {
                int bit = cand & -cand;
                if (bm_dp[i + 1][mask ^ bit]) {
                    bm_dp[i][mask] = 1;
                    break;
                }
                cand ^= bit;
            }
        }
    }

    if (!bm_dp[0][full]) {
        printf("No Solution\n");
        return;
    }
    BmPrintAll(0, full);
}
/* ===== 可提交部分结束 ===== */

int main(void)
{
    Matrix table;
    int n, m, i, j;

    if (scanf("%d %d", &n, &m) != 2) return 0;
    table = (Matrix)malloc(sizeof(struct MatrixNode));
    if (table == NULL) return 1;
    table->row = n;
    table->col = m;
    table->t = Create2DArray(n, m);
    for (i = 0; i < n; i++)
        for (j = 0; j < m; j++)
            if (scanf("%d", &table->t[i][j]) != 1) return 1;

    BookAssignment(table, n, m);

    Free2DArray(table->t, n);
    free(table);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A `used[]` 回溯 | 最坏约 O(m·P(m,n))，有冲突剪枝则更少 | O(n+m) | n,m≤8；直接输出全部解，代码短、顺序天然正确 |
| B 位掩码 DP + 可行分支枚举 | 预处理 O(n·m·2^m)，枚举 O(n·L) | O(n·2^m) | 需要先判存在性、或想显式用状态压缩表达“剩余书集合”的可行性 |

##### 坑

1. 书号从 1 开始：`s[i] = j + 1`；而 `table->t[i][j]` 的 j 从 0 开始。
2. `used[j]` 在递归返回后必须清零；多组数据时入口还要把整张标记表清空。
3. 每人恰好一本、每本至多一人；`m>n` 时剩余的 `m−n` 本书不进入 `s`，`Print` 只打印前 n 个数。
4. 有解时不能额外输出 `No Solution`，无解时也只输出一次；不要自己写解的括号/逗号格式，必须调用裁判的 `Print`。
5. `m=8` 且所有人都喜欢所有书时有 `P(8,8)=40320` 组解，输出量本身就是四万多行；不要在叶子之外重复打印。
6. 方法 B 的 `full=(1<<m)-1`，mask 只使用低 m 位；`dp` 的行下标是“当前轮到第几个人”，枚举到 `i==n` 才到叶子。

##### 变体自测

- 若 `n=m=2` 且两人都只喜欢第 2 本书，输出什么？
- 若两人都喜欢全部 3 本书，共有几组解？字典序第一组、最后一组分别是什么？
- 若只要求输出字典序**最大**的一组解，方法 A 的回溯能否提前终止？怎么改？
- 若只问“是否存在分书方案”，还需要枚举所有解吗？可以用什么判据？
---

#### 例 51-2 · n皇后问题（PTA 原索引 328）

**定位**：回溯的教科书题。逐行放皇后，列与两条对角线是关键冲突维度；“每行从大到小试列”把“找所有解”改成“只找字典序最大解”。

**题面**：在 n×n 国际象棋棋盘上放 n 个皇后，要求任意两个皇后不能互相攻击。皇后可直行、横行、斜行任意多格攻击，故任意两皇后不能在同一行、同一列或同一斜线（斜率为 ±1）上。请设计回溯算法实现函数 `void Queens( int n );`，其中 n 为棋盘规模，n∈[4,20]。

设解为状态向量 `s=(s1,…,sn)`，`s_i=j` 表示第 i 行的皇后放在第 j 列（列号从 1 开始）。函数要输出所有满足要求的解状态中**最大**的一组，输出时调用裁判给出的 `void Print( int *s, int n );`。两组解 `s1 < s2` 指存在下标 `0 ≤ k < n`，使所有 `i < k` 有 `s1[i] == s2[i]` 且 `s1[k] < s2[k]`。裁判 main 读入 n 并调用 `Queens(n)`。样例输入 `5`，输出 `( 5 3 1 4 2 )`。

**核心思路**：

- 每行恰放一个皇后，按 `row=0..n-1` 递归，每层只需决定列 `c∈[1,n]`。
- 冲突判断：列相同；`row+c` 相同（一条斜线）；`row−c` 相同（另一条斜线）。
- 因为要求字典序**最大**，每行的列号从 n 递减到 1 尝试；DFS 遇到的第一个完整解就是答案，输出后立刻逐层返回停止搜索。
- 位掩码写法：`cols`、`diagL`、`diagR` 三个整数分别表示本行被列、左上斜线、右上斜线占用的列；放下 `bit` 后下一行为 `((diagL|bit)<<1)&full` 与 `(diagR|bit)>>1`。n≤20 时一个 32 位 `unsigned` 足够。

```mermaid
flowchart TD
    R["第 row 行：列 c 从 n 递减到 1"] --> Q{"列 c 与两条斜线都空闲？"}
    Q -->|"否"| R
    Q -->|"是"| P["放皇后：s[row]=c，占用列与斜线"]
    P --> F{"row == n-1？"}
    F -->|"是"| O["Print(s,n)，return 1 结束整棵搜索树"]
    F -->|"否"| N["递归求第 row+1 行"]
    N --> S{"下层返回 1？"}
    S -->|"是"| O
    S -->|"否"| U["撤销占用，试更小的列 c"]
    U --> R
```

##### 方法 A · 列/对角线冲突数组 + 递减试列（最坏 O(n!)，空间 O(n)）

用 `usedCol[c]`、`diag1[row+c]`、`diag2[row−c+n]` 三张标记表判断冲突（`+n` 防负下标）；每层从 n 到 1 试列，放满 n 行就调用 `Print` 并一路返回 1。最坏搜索树规模是 O(n!) 量级，实际只找首个解很快。提交时只复制“可提交部分”（`q_*`、`QueensDfs`、`Queens`），`Print` 由裁判给出。

```c
/* 练习15-2 n 皇后问题 · 方法 A：列/两条对角线冲突数组 + 递减试列
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm328_block01.c -o cm328_block01
 * 提交：只需复制“可提交部分”，Print 由裁判给出。
 */
#include <stdio.h>

/* 本地模拟裁判给出的 Print；提交时不要带这段 */
void Print(int *s, int n)
{
    int i;
    printf("( ");
    for (i = 0; i < n; i++) printf("%d ", s[i]);
    printf(")\n");
}

/* ===== 可提交部分开始 ===== */
static int q_n;                                   /* 棋盘规模 */
static int q_col[25];                             /* q_col[row]：该行皇后所在列，1..n */
static int q_usedCol[64], q_diag1[64], q_diag2[64]; /* 列、r+c、r-c+n 占用标记 */

/* 找到第一个完整解并输出后返回 1，逐层向上传递以停止整棵搜索树 */
static int QueensDfs(int row)
{
    int c, d1, d2;
    if (row == q_n) {
        Print(q_col, q_n);
        return 1;
    }
    for (c = q_n; c >= 1; c--) {          /* 从大到小试列：首个解即字典序最大解 */
        d1 = row + c;
        d2 = row - c + q_n;
        if (q_usedCol[c] || q_diag1[d1] || q_diag2[d2]) continue;
        q_col[row] = c;
        q_usedCol[c] = q_diag1[d1] = q_diag2[d2] = 1;
        if (QueensDfs(row + 1)) return 1;
        q_usedCol[c] = q_diag1[d1] = q_diag2[d2] = 0;   /* 回溯 */
    }
    return 0;
}

void Queens(int n)
{
    int i;
    q_n = n;
    for (i = 0; i < 64; i++) q_usedCol[i] = q_diag1[i] = q_diag2[i] = 0;
    if (n > 0) (void)QueensDfs(0);         /* 题给 n∈[4,20] 必有解 */
}
/* ===== 可提交部分结束 ===== */

int main(void)
{
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Queens(n);
    return 0;
}
```

##### 方法 B · 位掩码回溯 + 递减试列（最坏 O(n!)，空间 O(n)）

不设 `bool` 占用表，直接用 `unsigned` 的位集合：`avail = full & ~(cols|diagL|diagR)`，其中 `full` 的低 n 位为 1。位运算一次得到本行所有可放列，再按列号从大到小试探并更新三条斜线的移位掩码；找到第一个解就返回。提交时只复制“可提交部分”（`qb_*`、`QbDfs`、`Queens`），`Print` 由裁判给出。

```c
/* 练习15-2 n 皇后问题 · 方法 B：位掩码回溯（列、左右斜线各一个掩码）
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm328_block02.c -o cm328_block02
 * 提交：只需复制“可提交部分”，Print 由裁判给出。
 */
#include <stdio.h>

/* 本地模拟裁判给出的 Print；提交时不要带这段 */
void Print(int *s, int n)
{
    int i;
    printf("( ");
    for (i = 0; i < n; i++) printf("%d ", s[i]);
    printf(")\n");
}

/* ===== 可提交部分开始 ===== */
static int qb_n;
static int qb_col[25];
static unsigned qb_full;                  /* n 位全 1：有效列的集合 */

/* cols：已占列；diagL/diagR：本行被左上方/右上方斜线攻击的列。
 * 每下一行，diagL 左移一位、diagR 右移一位，移出棋盘的高位用 full 截掉。 */
static int QbDfs(int row, unsigned cols, unsigned diagL, unsigned diagR)
{
    unsigned avail;
    int c;
    if (row == qb_n) {
        Print(qb_col, qb_n);
        return 1;
    }
    avail = qb_full & ~(cols | diagL | diagR);  /* 本行所有不冲突的列 */
    for (c = qb_n - 1; c >= 0; c--) {           /* 列号从大到小试探 */
        unsigned bit = 1u << c;
        if (!(avail & bit)) continue;
        qb_col[row] = c + 1;
        if (QbDfs(row + 1,
                  cols | bit,
                  ((diagL | bit) << 1) & qb_full,
                  (diagR | bit) >> 1))
            return 1;
    }
    return 0;
}

void Queens(int n)
{
    qb_n = n;
    if (n <= 0 || n > 30) return;           /* 题给范围 [4,20]，这里的保护不改变题意 */
    qb_full = (1u << n) - 1u;
    (void)QbDfs(0, 0u, 0u, 0u);
}
/* ===== 可提交部分结束 ===== */

int main(void)
{
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Queens(n);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A 冲突数组 + 递减试列 | 最坏 O(n!)（首个解通常远早于最坏情况） | O(n) | n≤20；冲突含义直观，便于手算和调试 `row±c` 下标 |
| B 位掩码 + 递减试列 | 最坏 O(n!)，每个候选 O(1) 位运算 | O(n) | n≤20（一个 `unsigned` 放下 n 列）；代码短、常数小，适合背模板 |

##### 坑

1. 要求的是字典序**最大**解：每行必须从 n 递减试列；若从 1 递增会得到最小解。找到解后必须 `return 1` 向上传递，不能继续搜。
2. `s[i]` 是 1 起始的列号，按行顺序存；`Print` 的括号和空格格式由裁判决定，不要自己 `printf`。
3. 两种对角线编号分别是 `row+c` 与 `row-c+n`；下界为 0，数组至少开 `2n+1` 格（这里开 64）。`row-c+n` 中的 `n` 不能漏。
4. 多组调用时三张占用表都要清零；数组要开够到 2n。
5. 位掩码写法必须 `((diagL|bit)<<1) & full`，否则高位残留；右移方向不用与 `full` 相与（右移高位自动补 0）。`1u<<n` 要用 `1u`，n≤20 不会溢出。
6. 题给 n∈[4,20] 时皇后问题一定有解，不需要输出 `No Solution`；别把源页参考代码的兜底输出误当成题目要求。

##### 变体自测

- n=4 时字典序最大的解是什么？
- 若要求输出字典序**最小**的解，只需改哪里？
- 若要求输出全部解，递归里的“找到即返回”要怎样改？n=8 时共有多少个解？
- 位掩码法中 `diagL` 与 `diagR` 分别对应哪个方向的斜线？只维护一个斜线掩码为什么不够？
---

#### 例 51-3 · 旅行商问题（PTA 原索引 329）

**定位**：回溯/分支限界的综合题，也是状态压缩 DP 的模板。固定驻地顶点 0，求经过其余城市各一次并回到 0 的最小费用哈密顿回路；对比“排列搜索 + 最小出边下界剪枝”和 Held-Karp。

**题面**：旅行商从驻地出发，到若干城市推销商品，已知各城市间的旅费，要求找一条从驻地出发、经过每个城市仅一次、最后回到驻地的路线，使总旅费最少。请设计分支限界算法实现函数 `int TSP( MGraph graph );`。

接口类型（裁判已给出）：
```text
typedef enum { false, true } bool;
typedef int Vertex;      /* 顶点编号类型 */
typedef int GElemSet;    /* 边权类型 */
typedef struct MGraphNode *MGraph;   /* 邻接矩阵表示的图 */
struct MGraphNode {
    int n_verts;              /* 顶点数 */
    int m_edges;              /* 边数 */
    GElemSet **edge_matrix;   /* 邻接矩阵 */
    GElemSet no_edge_value;   /* 没有边时的权值 */
    bool directed;            /* true 为有向图，false 为无向图 */
};
```

题目保证传入的图 `graph` 不超过 10 个顶点，`no_edge_value` 取值为 `10^9`。`TSP` 返回最小周游费用；如果根本不存在周游路线，返回 0。裁判程序只给 `BuildGraph()`，源页样例输入第一行为 `5 20`（5 个顶点、20 条边），随后 20 行为有向边 `u v w`（顶点从 0 起）：
```text
5 20
0 1 20
0 2 30
0 3 10
0 4 11
1 0 15
1 2 16
1 3 4
1 4 2
2 0 3
2 1 5
2 3 2
2 4 4
3 0 19
3 1 6
3 2 18
3 4 3
4 0 16
4 1 4
4 2 7
4 3 16
```
样例输出：
```text
28
```
下面的完整程序按此格式建图：`directed=true`、`no_edge_value=10^9`、无边位置填 `10^9`。提交时只需复制各方法标记的“可提交部分”，`BuildGraph`、`main` 与类型定义由裁判给出。

**核心思路**：

- 固定从 0 号城市出发：路径为 `0→…→0`，其余 n−1 个城市各访问一次。`edge_matrix[u][v] == no_edge_value` 的位置不能走。
- 回溯：维护 `used[]`、当前城市 `cur`、已花费用 `cost`；走完全部城市后加上 `edge[cur][0]` 更新 `best`；无边或 `cost+w>=best` 的转移直接跳过。
- 下界剪枝：剩余路程还必须从 `cur` 离开一次、从每个未访问城市离开一次，所以剩余费用至少是 `minOut[cur] + Σ_{未访问 v} minOut[v]`，其中 `minOut[v]` 是 v 的最小出边费用（无出边视为无穷）。若 `cost+下界>=best`，整枝剪掉。
- 状态压缩：`dp[mask][v]` 表示从 0 出发、已访问集合为 mask、停在 v 的最小费用；向不在 mask 的 u 转移；最后枚举 v 加上回 0 的边。n≤10 时 `(n−1)!=362880`、`n²2^n` 都在范围内。

```mermaid
flowchart LR
    A["状态：cur 当前城市，used 集合，cost 已花费用"] --> B{"所有城市都访问过？"}
    B -->|"是"| C["若 cur→0 有边：用 cost+w 更新 best"]
    B -->|"否"| D["下界 lb = cost + minOut[cur] + Σ minOut[未访问]"]
    D --> E{"lb ≥ best？"}
    E -->|"是"| F["剪枝返回"]
    E -->|"否"| G["枚举未访问且 cur→v 有边的 v"]
    G --> H["used[v]=1，递归 dfs(v,cost+w)"]
    H --> I["回溯 used[v]=0"]
```

##### 方法 A · 分支限界回溯（最坏 O(n·(n−1)!)，空间 O(n)）

固定 `used[0]=1` 从城市 0 开始枚举；预处理每个城市的最小出边费用 `ts_minOut[]`，每到一个状态先用下界剪枝，再枚举下一个未访问且有边的城市。费用和 `best` 都用 `long long`（返回时再转 `int`），`ts_best==TS_INF` 表示没有回路、返回 0。提交时只复制“可提交部分”（`TS_INF`、`ts_*`、`TspDfs`、`TSP`）。该剪枝默认旅费非负。

```c
/* 练习15-3 旅行商问题 · 方法 A：固定起点 0 的回溯 + 最小出边下界剪枝
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm329_block01.c -o cm329_block01
 * 输入按源页样例：n m，随后 m 行 u v w（有向边）。
 * 提交：只需复制“可提交部分”（TSP 及静态辅助），BuildGraph/main 由裁判给出。
 */
#include <stdio.h>
#include <stdlib.h>

typedef enum { false, true } bool;
typedef int Vertex;
typedef int GElemSet;
typedef struct MGraphNode *MGraph;
struct MGraphNode {
    int n_verts;              /* 顶点数 */
    int m_edges;              /* 边数 */
    GElemSet **edge_matrix;   /* 邻接矩阵 */
    GElemSet no_edge_value;   /* 表示没有边的权值 */
    bool directed;            /* true 为有向图 */
};

/* ===== 可提交部分开始 ===== */
#define TS_INF (1LL << 60)

static int ts_n;
static GElemSet **ts_e;
static GElemSet ts_no;
static long long ts_minOut[16];   /* 每个城市的最小出边费用 */
static int ts_used[16];
static long long ts_best;

/* cur 当前城市，depth 已访问城市数，cost 已花费用 */
static void TspDfs(int cur, int depth, long long cost)
{
    int v;
    long long lb, w;

    if (depth == ts_n) {                     /* 所有城市都访问过，补上回起点的边 */
        w = ts_e[cur][0];
        if (w != ts_no && cost + w < ts_best) ts_best = cost + w;
        return;
    }
    /* 下界：当前城市还要走出去一次，每个未访问城市也都要走出去一次 */
    lb = cost + ts_minOut[cur];
    for (v = 1; v < ts_n; v++)
        if (!ts_used[v]) lb += ts_minOut[v];
    if (lb >= ts_best) return;               /* 整枝剪掉 */

    for (v = 1; v < ts_n; v++) {
        if (ts_used[v]) continue;
        w = ts_e[cur][v];
        if (w == ts_no) continue;            /* 无边 */
        if (cost + w >= ts_best) continue;   /* 单步已不可能更优 */
        ts_used[v] = 1;
        TspDfs(v, depth + 1, cost + w);
        ts_used[v] = 0;                      /* 回溯 */
    }
}

int TSP(MGraph graph)
{
    int i, j;
    long long w;

    ts_n = graph->n_verts;
    ts_e = graph->edge_matrix;
    ts_no = graph->no_edge_value;
    for (i = 0; i < ts_n; i++) {
        ts_minOut[i] = -1;
        ts_used[i] = 0;
        for (j = 0; j < ts_n; j++) {
            if (j == i) continue;            /* 自环不参与下界估计 */
            w = ts_e[i][j];
            if (w == ts_no) continue;
            if (ts_minOut[i] < 0 || w < ts_minOut[i]) ts_minOut[i] = w;
        }
        if (ts_minOut[i] < 0) ts_minOut[i] = ts_no;   /* 无出边：下界取“无穷” */
    }
    ts_best = TS_INF;
    if (ts_n <= 1) return 0;                 /* 单城市回路费用 0；空图按无回路返回 0 */
    ts_used[0] = 1;
    TspDfs(0, 1, 0);
    ts_used[0] = 0;
    return ts_best == TS_INF ? 0 : (int)ts_best;
}
/* ===== 可提交部分结束 ===== */

/* 本地驱动：按样例格式读图；裁判程序已提供 BuildGraph，提交时不要带 main */
int main(void)
{
    MGraph graph;
    int n, m, i, j, u, v, w;

    if (scanf("%d %d", &n, &m) != 2) return 0;
    if (n < 0 || n > 100) return 0;
    graph = (MGraph)malloc(sizeof(struct MGraphNode));
    if (graph == NULL) return 1;
    graph->n_verts = n;
    graph->m_edges = m;
    graph->no_edge_value = 1000000000;
    graph->directed = true;
    graph->edge_matrix = (GElemSet **)malloc(sizeof(GElemSet *) * (size_t)(n > 0 ? n : 1));
    if (graph->edge_matrix == NULL) return 1;
    for (i = 0; i < n; i++) {
        graph->edge_matrix[i] = (GElemSet *)malloc(sizeof(GElemSet) * (size_t)(n > 0 ? n : 1));
        if (graph->edge_matrix[i] == NULL) return 1;
        for (j = 0; j < n; j++) graph->edge_matrix[i][j] = graph->no_edge_value;
    }
    for (i = 0; i < m; i++) {
        if (scanf("%d %d %d", &u, &v, &w) != 3) return 1;
        if (u >= 0 && u < n && v >= 0 && v < n) graph->edge_matrix[u][v] = w;
    }

    printf("%d\n", TSP(graph));

    for (i = 0; i < n; i++) free(graph->edge_matrix[i]);
    free(graph->edge_matrix);
    free(graph);
    return 0;
}
```

##### 方法 B · Held-Karp 状态压缩 DP（O(n²·2^n)，空间 O(n·2^n)）

`tk_dp[mask][v]` 是经过集合 mask（必含 0 和 v）并停在 v 的最小费用，初始 `dp[1][0]=0`；按 mask 递增枚举，把未访问的 `u=1..n-1` 加入集合。最后答案为 `min_v dp[full][v] + w(v,0)`；无边不可转移，找不到回路返回 0。提交时只复制“可提交部分”（`TK_INF`、`tk_dp`、`TSP`）。

```c
/* 练习15-3 旅行商问题 · 方法 B：状态压缩 DP（Held-Karp），终点固定时 O(n^2 2^n)
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm329_block02.c -o cm329_block02
 * 输入按源页样例：n m，随后 m 行 u v w（有向边）。
 * 提交：只需复制“可提交部分”（TSP 及静态辅助），BuildGraph/main 由裁判给出。
 */
#include <stdio.h>
#include <stdlib.h>

typedef enum { false, true } bool;
typedef int Vertex;
typedef int GElemSet;
typedef struct MGraphNode *MGraph;
struct MGraphNode {
    int n_verts;              /* 顶点数 */
    int m_edges;              /* 边数 */
    GElemSet **edge_matrix;   /* 邻接矩阵 */
    GElemSet no_edge_value;   /* 表示没有边的权值 */
    bool directed;            /* true 为有向图 */
};

/* ===== 可提交部分开始 ===== */
#define TK_INF (1LL << 60)

static long long tk_dp[1 << 10][10];   /* 最多 10 个顶点 */

/* dp[mask][v]：从 0 出发、恰好走过 mask 中城市、当前停在 v 的最小费用。
 * mask 一定含 0 和 v；u 不在 mask 中时向后转移；最后枚举 v 并加边 v->0。 */
int TSP(MGraph graph)
{
    int n = graph->n_verts;
    int full, mask, v, u;
    long long best;

    if (n <= 1) return 0;              /* 单城市费用 0；空图无回路返回 0 */
    full = (1 << n) - 1;
    for (mask = 0; mask <= full; mask++)
        for (v = 0; v < n; v++) tk_dp[mask][v] = TK_INF;
    tk_dp[1][0] = 0;                   /* 只访问了起点 0 */

    for (mask = 1; mask <= full; mask++) {
        if (!(mask & 1)) continue;
        for (v = 0; v < n; v++) {
            long long cur = tk_dp[mask][v];
            if (cur >= TK_INF) continue;
            for (u = 1; u < n; u++) {  /* 起点只出发一次，不再回到中间状态 */
                int w;
                long long nd;
                if (mask & (1 << u)) continue;
                w = graph->edge_matrix[v][u];
                if (w == graph->no_edge_value) continue;
                nd = cur + w;
                if (nd < tk_dp[mask | (1 << u)][u])
                    tk_dp[mask | (1 << u)][u] = nd;
            }
        }
    }
    best = TK_INF;
    for (v = 1; v < n; v++) {
        int w = graph->edge_matrix[v][0];
        if (w == graph->no_edge_value) continue;
        if (tk_dp[full][v] >= TK_INF) continue;
        if (tk_dp[full][v] + w < best) best = tk_dp[full][v] + w;
    }
    return best >= TK_INF ? 0 : (int)best;
}
/* ===== 可提交部分结束 ===== */

/* 本地驱动：按样例格式读图；裁判程序已提供 BuildGraph，提交时不要带 main */
int main(void)
{
    MGraph graph;
    int n, m, i, j, u, v, w;

    if (scanf("%d %d", &n, &m) != 2) return 0;
    if (n < 0 || n > 100) return 0;
    graph = (MGraph)malloc(sizeof(struct MGraphNode));
    if (graph == NULL) return 1;
    graph->n_verts = n;
    graph->m_edges = m;
    graph->no_edge_value = 1000000000;
    graph->directed = true;
    graph->edge_matrix = (GElemSet **)malloc(sizeof(GElemSet *) * (size_t)(n > 0 ? n : 1));
    if (graph->edge_matrix == NULL) return 1;
    for (i = 0; i < n; i++) {
        graph->edge_matrix[i] = (GElemSet *)malloc(sizeof(GElemSet) * (size_t)(n > 0 ? n : 1));
        if (graph->edge_matrix[i] == NULL) return 1;
        for (j = 0; j < n; j++) graph->edge_matrix[i][j] = graph->no_edge_value;
    }
    for (i = 0; i < m; i++) {
        if (scanf("%d %d %d", &u, &v, &w) != 3) return 1;
        if (u >= 0 && u < n && v >= 0 && v < n) graph->edge_matrix[u][v] = w;
    }

    printf("%d\n", TSP(graph));

    for (i = 0; i < n; i++) free(graph->edge_matrix[i]);
    free(graph->edge_matrix);
    free(graph);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A 分支限界回溯 | 最坏 O(n·(n−1)!)；`minOut` 下界常大幅剪枝 | O(n) | n≤10、内存紧；题目明确要求分支限界、边权非负 |
| B Held-Karp 状态压缩 DP | O(n²·2^n) | O(n·2^n)（这里 `1024×10` 个 `long long`） | n 到 15~20 也可；最坏时间可预测，边权可为负（本模板用 long long） |

##### 坑

1. 判断无边必须与 `graph->no_edge_value`（10^9）比较，不能把 10^9 当真实费用累加；无出边的城市 `minOut` 要设成“无穷”（否则下界偏小，失去剪枝甚至错误）。
2. 路线必须回到起点 0：`depth==n` 时还要检查并加上 `edge[cur][0]`；漏掉这一步会把哈密顿路径当回路。
3. 固定起点 0：`used[0]=1`，之后不再选 0；无回路返回 0（不是 INF 或 −1）；单城市/空图返回 0。
4. 费用累加用 `long long`，`TS_INF/TK_INF` 也用 `long long`；比较 `cost+w>=best` 时避免溢出，`best` 初值为 1LL<<60。
5. 方法 A 依赖“边权非负”（旅费）；若允许负权边，下界与单步剪枝都不再正确，改用方法 B 或去掉剪枝。方法 B 的 mask 必须含起点 0，且只向未访问城市转移。
6. `directed` 字段由 `BuildGraph` 决定矩阵如何填；`TSP` 直接查 `edge_matrix[u][v]`，源页样例是有向图（20=5×4 条边且有向权不同），本地驱动也按有向图建。

##### 变体自测

- 样例图的最小费用是 28，对应的访问顺序是什么？
- 若只要求输出最小费用而不要求路线，方法 B 还需要保存路径吗？若要求输出具体路线，如何记录前驱？
- 若把问题改为“允许重复访问城市”，它变成什么经典问题？还能用 Held-Karp 吗？
- n=10 的完全图且所有边权相等时，方法 A 的下界剪枝效果如何？两种方法哪个更稳？

---

### 第 52 题 · 区间调度：带权活动与教室安排

#### 例 52-1 · 带权的活动安排问题（PTA 原索引 331）

**定位**：从贪心到 DP 的升级题。“每次选结束最早”的贪心在带权时失效；按结束时间排序后，每个活动只与“开始前已结束”的活动有关，前缀 DP + 二分前驱做到 O(n log n)。

**题面**：假设只有一间活动室可用，现有 n 个俱乐部来申请使用。每个俱乐部的活动都有一个计划开始时间 `start`、结束时间 `finish` 和一个权重 `weight`。要求审批通过的所有活动在时间安排上不能有冲突（即前一个活动的结束时间不迟于后一个活动的开始时间），并且通过的所有俱乐部总权重和最大。请设计算法实现函数 `int WeightedActivitySelection( Activities a, int n );`。

接口类型（裁判已给出）：
```text
typedef struct ActivityNode *Activities;
struct ActivityNode {
    int start;   /* 开始时间 */
    int finish;  /* 结束时间 */
    int weight;  /* 权重 */
};
```
`a` 是存放活动集合的数组，共有 n 个活动，已按 `finish` 的非递减序存放；`a[0]` 是虚设活动，其 `start=finish=weight=0`。函数返回最优解的总权重和；裁判 main 读入 n，随后 n 行 `start finish weight`，把含虚设活动的数组按 finish 排序后 `printf("%d", ...)`（本模板本地 main 多输出一个换行）。

样例输入：
```text
17
2 3 2
4 5 1
1 6 1
7 17 2
16 19 3
18 28 2
29 35 1
34 37 1
34 37 1
34 37 3
36 43 1
42 45 1
44 57 2
56 59 1
56 59 1
56 59 1
58 66 1
```
样例输出：
```text
13
```

**核心思路**：

- 将活动按 finish 升序编号 `1..n`。定义 `p(i) = max{ j<i | finish[j] <= start[i] }`；若不存在这样的 j，令 `p(i)=0`（虚设活动）。选了活动 i 后，前面能选的活动恰好都在 `1..p(i)` 中。
- 前缀 DP：`dp[0]=0`，`dp[i] = max(dp[i−1], weight[i] + dp[p(i)])`，答案是 `dp[n]`。finish 有序，`p(i)` 用二分查找，总时间 O(n log n)。
- 对偶写法：把活动按 start 升序排序，`next(i)` 为最小的 `j>i` 且 `start[j] >= finish[i]`；后缀 `f[i] = max(f[i+1], weight[i] + f[next(i)])`，`f[n]=0`，答案是 `f[0]`。
- 若更习惯递归：按 finish 序写成 `solve(i) = max(solve(i−1), weight[i] + solve(p(i)))`，用 `memo[i]` 记住已算过的前缀即可；它和方法 A 是同一递推式的自顶向下版本，方法 B 则换成按 start 排序的后缀视角。
- 两种写法都真正优于普通贪心：反例 `(1,4,5),(2,3,2),(3,4,2)` 中，按最早结束贪心选后两个只得到 4，DP 会选第一个得到 5。

```mermaid
flowchart LR
    A["活动按 finish 升序编号 1..n"] --> B["二分求 p(i)：最后一个 finish ≤ start[i] 的下标"]
    B --> C["dp[i] = max(dp[i−1], weight[i] + dp[p(i)])"]
    C --> D["dp[n] 即最大总权重"]
```

##### 方法 A · 按 finish 排序的前缀 DP + 二分前驱（O(n log n)，空间 O(n)）

直接使用裁判已排好的 `a[1..n]`，不重新排序。对每个 i 在 `[0,i−1]` 中二分最大的 j 使 `a[j].finish <= a[i].start`，取“不选 i”和“选 i 再加 `dp[p]`”的较大者；`dp` 用 `long long` 防累加溢出，返回前释放。提交时只复制 `WeightedActivitySelection` 一个函数（`stdlib.h` 已由裁判包含）。

```c
/* 练习15-5 带权的活动安排问题 · 方法 A：按 finish 排序的前缀 DP + 二分前驱
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm331_block01.c -o cm331_block01
 * 提交：只需复制 WeightedActivitySelection（以及 malloc 所需的 stdlib.h 已在裁判程序中）。
 */
#include <stdio.h>
#include <stdlib.h>

typedef struct ActivityNode *Activities;
struct ActivityNode {
    int start;   /* 开始时间 */
    int finish;  /* 结束时间 */
    int weight;  /* 权重 */
};

/* ===== 可提交部分开始 ===== */
/* a[1..n] 已按 finish 非递减；a[0] 是 start=finish=weight=0 的虚设活动。
 * dp[i] = 只考虑前 i 个活动（按 finish 序）的最大总权重。
 *   不选 a[i]：dp[i-1]
 *   选   a[i]：a[i].weight + dp[p]，p 为最大的 j<i 且 finish[j] <= start[i]
 */
int WeightedActivitySelection(Activities a, int n)
{
    long long *dp;
    int i;
    long long ans;

    if (n <= 0) return 0;
    dp = (long long *)malloc(sizeof(long long) * (size_t)(n + 1));
    if (dp == NULL) exit(1);
    dp[0] = 0;

    for (i = 1; i <= n; i++) {
        int lo = 0, hi = i - 1, p = 0;
        long long take;
        while (lo <= hi) {               /* 找最后一个 finish <= start[i] 的位置 */
            int mid = lo + (hi - lo) / 2;
            if (a[mid].finish <= a[i].start) {
                p = mid;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        take = (long long)a[i].weight + dp[p];
        dp[i] = take > dp[i - 1] ? take : dp[i - 1];
    }
    ans = dp[n];
    free(dp);
    return (int)ans;
}
/* ===== 可提交部分结束 ===== */

/* 本地驱动：等价的读入/排序/输出；裁判已给出，提交时不要带 main 与 CmpFinish */
static int CmpFinish(const void *pa, const void *pb)
{
    const struct ActivityNode *x = (const struct ActivityNode *)pa;
    const struct ActivityNode *y = (const struct ActivityNode *)pb;
    return (x->finish > y->finish) - (x->finish < y->finish);
}

int main(void)
{
    Activities a;
    int n, i;

    if (scanf("%d", &n) != 1) return 0;
    if (n < 0) return 0;
    a = (Activities)malloc(sizeof(struct ActivityNode) * (size_t)(n + 1));
    if (a == NULL) return 1;
    a[0].start = 0;
    a[0].finish = 0;
    a[0].weight = 0;
    for (i = 1; i <= n; i++) {
        if (scanf("%d %d %d", &a[i].start, &a[i].finish, &a[i].weight) != 3) return 1;
    }
    qsort(a, (size_t)(n + 1), sizeof(struct ActivityNode), CmpFinish);
    printf("%d\n", WeightedActivitySelection(a, n));
    free(a);
    return 0;
}
```

##### 方法 B · 按 start 排序的后缀 DP + 二分后继（O(n log n)，空间 O(n)）

把 `a[1..n]` 复制出来按 start 升序重排（`WaCmpStart`）；从右往左算 `dp[i]`，在 `[i+1,n]` 中二分第一个 `start >= b[i].finish` 的位置 k，选 `b[i]` 就能接上 `dp[k]`。排序 O(n log n) 加 n 次二分 O(n log n)；不依赖裁判的 finish 顺序。提交时只复制“可提交部分”（`WaCmpStart` 与 `WeightedActivitySelection`）。

```c
/* 练习15-5 带权的活动安排问题 · 方法 B：按 start 排序的后缀 DP + 二分后继
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm331_block02.c -o cm331_block02
 * 提交：只需复制“可提交部分”（WeightedActivitySelection + WaCmpStart）。
 */
#include <stdio.h>
#include <stdlib.h>

typedef struct ActivityNode *Activities;
struct ActivityNode {
    int start;   /* 开始时间 */
    int finish;  /* 结束时间 */
    int weight;  /* 权重 */
};

/* ===== 可提交部分开始 ===== */
static int WaCmpStart(const void *pa, const void *pb)
{
    const struct ActivityNode *x = (const struct ActivityNode *)pa;
    const struct ActivityNode *y = (const struct ActivityNode *)pb;
    if (x->start != y->start) return (x->start > y->start) - (x->start < y->start);
    return (x->finish > y->finish) - (x->finish < y->finish);
}

/* 把 a[1..n] 复制出来按 start 升序重排。dp[i] = 只考虑 b[i..n-1] 的最大总权重。
 *   不选 b[i]：dp[i+1]
 *   选   b[i]：b[i].weight + dp[k]，k 为第一个 start >= b[i].finish 的下标（在 i+1..n 中找）
 * 因为按 start 有序，选了 b[i] 后能接的活动恰好是 k 开始的后缀。
 */
int WeightedActivitySelection(Activities a, int n)
{
    struct ActivityNode *b;
    long long *dp;
    int i;
    long long ans;

    if (n <= 0) return 0;
    b = (struct ActivityNode *)malloc(sizeof(struct ActivityNode) * (size_t)n);
    dp = (long long *)malloc(sizeof(long long) * (size_t)(n + 1));
    if (b == NULL || dp == NULL) exit(1);
    for (i = 0; i < n; i++) b[i] = a[i + 1];
    qsort(b, (size_t)n, sizeof(struct ActivityNode), WaCmpStart);

    dp[n] = 0;
    for (i = n - 1; i >= 0; i--) {
        int lo = i + 1, hi = n, k;
        long long take;
        while (lo < hi) {                 /* 在 [i+1, n] 中找第一个 start >= finish 的位置 */
            int mid = lo + (hi - lo) / 2;
            if (b[mid].start >= b[i].finish) hi = mid;
            else lo = mid + 1;
        }
        k = lo;
        take = (long long)b[i].weight + dp[k];
        dp[i] = take > dp[i + 1] ? take : dp[i + 1];
    }
    ans = dp[0];
    free(b);
    free(dp);
    return (int)ans;
}
/* ===== 可提交部分结束 ===== */

/* 本地驱动：与裁判一样先读入再按 finish 排序；提交时不要带 main 与 CmpFinish */
static int CmpFinish(const void *pa, const void *pb)
{
    const struct ActivityNode *x = (const struct ActivityNode *)pa;
    const struct ActivityNode *y = (const struct ActivityNode *)pb;
    return (x->finish > y->finish) - (x->finish < y->finish);
}

int main(void)
{
    Activities a;
    int n, i;

    if (scanf("%d", &n) != 1) return 0;
    if (n < 0) return 0;
    a = (Activities)malloc(sizeof(struct ActivityNode) * (size_t)(n + 1));
    if (a == NULL) return 1;
    a[0].start = 0;
    a[0].finish = 0;
    a[0].weight = 0;
    for (i = 1; i <= n; i++) {
        if (scanf("%d %d %d", &a[i].start, &a[i].finish, &a[i].weight) != 3) return 1;
    }
    qsort(a, (size_t)(n + 1), sizeof(struct ActivityNode), CmpFinish);
    printf("%d\n", WeightedActivitySelection(a, n));
    free(a);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A finish 序前缀 DP + 二分前驱 | O(n log n) | O(n)（dp 数组） | 输入已按 finish 有序（本题裁判已排好）；只求最大权重，最贴近教材 |
| B start 序后缀 DP + 二分后继 | O(n log n)（含一次 qsort） | O(n)（复制数组 + dp） | 输入顺序不保证、想从前往后/后缀理解，或需要按开始时间重建方案 |

##### 坑

1. 不能套“每次选结束最早”的贪心：反例 `(1,4,5),(2,3,2),(3,4,2)`，贪心选后两个得 4，最优是选第一个得 5。
2. 兼容条件是 `finish[j] <= start[i]`（允许相等）；二分找“最后一个满足”，条件成立时要记录 `mid` 并让 `lo=mid+1`。
3. `p(i)` 的下标 0 是虚设活动；`dp` 必须开 n+1 格、`dp[0]=0`，选 i 时加的是 `a[i].weight`（不是 `a[i−1]` 的）。
4. 源页裁判的 `CmpFinish` 对相等 finish 返回 −1 而不是 0，且把虚设活动一起 qsort；相等结束时间的相对顺序、甚至 `a[0]` 的位置在退化数据下可能变化。不要依赖 tie 的顺序，也不要把 `a[0]` 当真实活动（本模板本地驱动用了严格比较器）。
5. 权重和用 `long long` 累加，返回值类型是 `int`；全部权重为负时“不选任何活动”得 0 是最大总权重（空集允许）。
6. `malloc` 失败/释放：保存答案到局部变量后再 `free(dp)`，不要返回指向已释放内存的值；`n<=0` 返回 0。
7. 方法 B 排序后原下标丢失；若题目要求输出原编号或具体方案，需要把原编号一起存进结构体并保留选择记录。

##### 变体自测

- 对反例 `(1,4,5),(2,3,2),(3,4,2)`，“最早结束”贪心选哪几个、总权重多少？最优选哪些？
- 若要求输出选中的活动（或字典序最小方案），DP 还要多存什么？如何从 `dp[n]` 回溯？
- 若所有 `weight=1`，问题退化为经典活动安排；DP 和贪心是否都能得到最优？时间分别是多少？
- 若允许 0 时长或负时长活动，源页 `finish<=start` 与 `finish>start` 的边界会带来什么问题？
---

#### 例 52-2 · 教室安排问题（PTA 原索引 332）

**定位**：区间图着色的最少资源问题。关键恒等式：最少教室数 = 最大同时进行活动数；两种扫描——排序结束时间 + 双指针，或按开始时间扫 + 小根堆复用教室。

**题面**：假设有 n 个俱乐部申请使用活动教室，每个俱乐部的活动都有一个计划开始时间 `start` 和结束时间 `finish`。要求为每项活动安排可用的教室，保证同一教室内的活动不冲突（即前一个活动的结束时间不迟于后一个活动的开始时间），问最少需要多少间教室。请实现函数 `int ActivityScheduling( Activities a, int n );`。

接口类型（裁判已给出）：
```text
typedef struct ActivityNode *Activities;
struct ActivityNode {
    int start;   /* 开始时间 */
    int finish;  /* 结束时间 */
};
```
`a` 是活动数组，共有 n 个活动，已按 `start` 的非递减序存放；`a[0]` 是虚设活动（源页写“开始、结束时间和权重均为 0”，但该结构体没有 weight 字段，按定义取 `start=finish=0`）。函数返回最少需要的教室数量；裁判 main 读入 n，随后 n 行 `start finish`，按 start 排序后 `printf("%d", ...)`（本地 main 多输出换行）。

样例输入：
```text
8
1 2
3 4
5 6
1 9
7 20
10 11
12 13
13 14
```
样例输出：
```text
2
```

**核心思路**：

- 把活动看成左闭右开区间 `[start, finish)`：上一活动 `finish <=` 下一活动 `start` 时可在同一间教室复用，`finish == start` 不算冲突。
- 下界：任意时刻同时在进行的活动两两冲突，必须各占一间教室，所以所需教室数 ≥ 最大同时进行活动数 M。
- 上界：按开始时间扫描，把新活动放进“最早空闲”的教室；只有那间教室也没空时才新开。可证明这样恰好只用 M 间，因此**最少教室数 = M**。
- 算 M：把全部 finish 复制出来排序；按 start 扫描，双指针维护结束时间 `<=` 当前 start 的活动数 j，`i−j` 就是当前（含刚开始的第 i 个）同时进行数，逐点取最大。

```mermaid
flowchart TD
    A["按 start 升序处理每个活动"] --> B{"最早释放的教室 finish ≤ 当前 start？"}
    B -->|"是"| C["复用该教室：堆顶结束时间替换为当前 finish，向下调整"]
    B -->|"否"| D["所有教室都在用：rooms++，把当前 finish 压入堆"]
    C --> E["继续下一活动"]
    D --> E
    E --> F["rooms 即最少教室数 = 最大同时进行数"]
```

##### 方法 A · 结束时间排序 + 双指针扫描（O(n log n)，空间 O(n)）

只需知道同时进行的最大数量，不需要真的分配教室。复制 `a[1..n].finish` 到 `fin` 并升序排序；`i=1..n` 依次作为当前刚开始的活动，`j` 只增不减地跳过所有 `fin[j] <= a[i].start` 的已结束活动，用 `i−j` 更新 `best`。瓶颈是排序，扫描本身 O(n)。提交时只复制“可提交部分”（`CsCmpInt`、`ActivityScheduling`）。

```c
/* 练习15-6 教室安排问题 · 方法 A：结束时间排序 + 双指针扫描最大重叠数
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm332_block01.c -o cm332_block01
 * 提交：只需复制“可提交部分”（ActivityScheduling + CsCmpInt）。
 */
#include <stdio.h>
#include <stdlib.h>

typedef struct ActivityNode *Activities;
struct ActivityNode {
    int start;   /* 开始时间 */
    int finish;  /* 结束时间 */
};

typedef enum { false, true } bool;

/* ===== 可提交部分开始 ===== */
static int CsCmpInt(const void *pa, const void *pb)
{
    int x = *(const int *)pa, y = *(const int *)pb;
    return (x > y) - (x < y);
}

/* a[1..n] 已按 start 非递减；a[0] 为 start=finish=0 的虚设活动。
 * 第 i 个活动刚开始时：已开始 i 个，其中结束时间 <= a[i].start 的有 j 个，
 * 此刻同时进行 i-j 个。扫描所有开始时刻取最大重叠数，即为最少教室数。 */
int ActivityScheduling(Activities a, int n)
{
    int *fin;
    int i, j, best = 0;

    if (n <= 0) return 0;
    fin = (int *)malloc(sizeof(int) * (size_t)n);
    if (fin == NULL) exit(1);
    for (i = 1; i <= n; i++) fin[i - 1] = a[i].finish;
    qsort(fin, (size_t)n, sizeof(int), CsCmpInt);

    j = 0;
    for (i = 1; i <= n; i++) {
        while (j < n && fin[j] <= a[i].start) j++;   /* 这些活动已结束，教室可复用 */
        if (i - j > best) best = i - j;
    }
    free(fin);
    return best;
}
/* ===== 可提交部分结束 ===== */

/* 本地驱动：与裁判一样读入并按 start 排序；提交时不要带 main 与 CmpStart */
static int CmpStart(const void *pa, const void *pb)
{
    const struct ActivityNode *x = (const struct ActivityNode *)pa;
    const struct ActivityNode *y = (const struct ActivityNode *)pb;
    return (x->start > y->start) - (x->start < y->start);
}

int main(void)
{
    Activities a;
    int n, i;

    if (scanf("%d", &n) != 1) return 0;
    if (n < 0) return 0;
    a = (Activities)malloc(sizeof(struct ActivityNode) * (size_t)(n + 1));
    if (a == NULL) return 1;
    a[0].start = 0;
    a[0].finish = 0;
    for (i = 1; i <= n; i++) {
        if (scanf("%d %d", &a[i].start, &a[i].finish) != 2) return 1;
    }
    qsort(a, (size_t)(n + 1), sizeof(struct ActivityNode), CmpStart);
    printf("%d\n", ActivityScheduling(a, n));
    free(a);
    return 0;
}
```

##### 方法 B · 按 start 扫描 + 小根堆分配（O(n log n)，空间 O(n)）

小根堆保存每间已启用教室“当前占用活动的结束时间”，堆顶是释放最早的教室。新活动到来时：堆顶 `<= start` 就复用（把堆顶替换为当前 finish 并向下调整）；否则所有教室都还在用，新开一间（rooms++ 并压入 finish）。每个活动一次 O(log n) 调整，堆大小与已开教室数 rooms 始终相等，最后返回 rooms。提交时只复制“可提交部分”（`CsSwap`、`ActivityScheduling`）。

```c
/* 练习15-6 教室安排问题 · 方法 B：按 start 扫描 + 小根堆维护各教室的释放时间
 * 本地：gcc -std=c11 -O2 -Wall -Wextra cm332_block02.c -o cm332_block02
 * 提交：只需复制“可提交部分”（ActivityScheduling + CsSwap）。
 */
#include <stdio.h>
#include <stdlib.h>

typedef struct ActivityNode *Activities;
struct ActivityNode {
    int start;   /* 开始时间 */
    int finish;  /* 结束时间 */
};

typedef enum { false, true } bool;

/* ===== 可提交部分开始 ===== */
static void CsSwap(int *x, int *y)
{
    int t = *x;
    *x = *y;
    *y = t;
}

/* a[1..n] 已按 start 非递减。小根堆保存“每间已启用教室的当前活动结束时间”，
 * 堆顶是释放最早的教室。处理新活动：
 *   堆顶 <= start：复用这间教室（弹出旧结束时间，压入新结束时间）；
 *   否则所有教室都还在用：新开一间（rooms++，压入结束时间）。
 * 答案 rooms 等于扫描过程中的最大同时进行活动数。 */
int ActivityScheduling(Activities a, int n)
{
    int *heap;
    int size = 0, rooms = 0, i;

    if (n <= 0) return 0;
    heap = (int *)malloc(sizeof(int) * (size_t)n);
    if (heap == NULL) exit(1);

    for (i = 1; i <= n; i++) {
        int fin = a[i].finish;
        if (size > 0 && heap[0] <= a[i].start) {
            int k = 0;                       /* 复用堆顶教室：替换为新的结束时间 */
            heap[0] = fin;
            for (;;) {                       /* 向下调整小根堆 */
                int l = 2 * k + 1, r = l + 1, m = k;
                if (l < size && heap[l] < heap[m]) m = l;
                if (r < size && heap[r] < heap[m]) m = r;
                if (m == k) break;
                CsSwap(&heap[k], &heap[m]);
                k = m;
            }
        } else {
            int k = size;                    /* 没有空闲教室：新开一间并压入堆 */
            heap[size++] = fin;
            while (k > 0) {
                int p = (k - 1) / 2;
                if (heap[p] <= heap[k]) break;
                CsSwap(&heap[p], &heap[k]);
                k = p;
            }
            rooms++;
        }
    }
    free(heap);
    return rooms;
}
/* ===== 可提交部分结束 ===== */

/* 本地驱动：与裁判一样读入并按 start 排序；提交时不要带 main 与 CmpStart */
static int CmpStart(const void *pa, const void *pb)
{
    const struct ActivityNode *x = (const struct ActivityNode *)pa;
    const struct ActivityNode *y = (const struct ActivityNode *)pb;
    return (x->start > y->start) - (x->start < y->start);
}

int main(void)
{
    Activities a;
    int n, i;

    if (scanf("%d", &n) != 1) return 0;
    if (n < 0) return 0;
    a = (Activities)malloc(sizeof(struct ActivityNode) * (size_t)(n + 1));
    if (a == NULL) return 1;
    a[0].start = 0;
    a[0].finish = 0;
    for (i = 1; i <= n; i++) {
        if (scanf("%d %d", &a[i].start, &a[i].finish) != 2) return 1;
    }
    qsort(a, (size_t)(n + 1), sizeof(struct ActivityNode), CmpStart);
    printf("%d\n", ActivityScheduling(a, n));
    free(a);
    return 0;
}
```

##### 对照表

| 方法 | 时间 | 空间 | 适用场景 |
|---|---|---|---|
| A finish 排序 + 双指针 | O(n log n) | O(n)（fin 数组） | 只问最少教室数；代码最短、常数小，不需要真的构造分配方案 |
| B start 扫描 + 小根堆 | O(n log n) | O(n)（堆数组） | 需要真正分配教室、或要输出每项活动用哪间教室；堆顶给出最早空闲教室 |

##### 坑

1. 兼容条件是 `finish <= start`，相等可复用，别写成 `<`；如 `[1,2),[2,3)` 只需 1 间。
2. 答案不是活动总数，也不是“不同结束时间的个数”，而是扫描中 `i−j` 的最大值；`n=0` 返回 0。
3. 双指针里 `fin` 是独立升序数组，`j` 单调只增；不要对每个 i 把 j 重置为 0，否则退化成 O(n²)。
4. 小根堆复用时是“替换堆顶并向下调整”，不是只压入不删除；否则堆大小虚增，rooms 会偏大。
5. `a[0]` 是虚设活动，不是真实活动；源页“权重为 0”是照抄上一题的笔误，结构体只有 start、finish。裁判 `CmpStart` 对相等 start 返回 −1（不返回 0）且把虚设活动一起 qsort，等 start 活动的先后顺序不确定，算法不能依赖它；真实活动时间通常为正以保证 `a[0]` 留在首位。
6. 堆操作别越界：堆容量开 n（每间教室堆中恰好一个结束时间）；复用分支不增加 rooms，新开分支才 `rooms++`。

##### 变体自测

- 若把数组改成 0 基（去掉虚设活动，真实活动在 `a[0..n-1]`），两种方法的循环边界怎样改？
- 若规定 `finish == start` 算冲突（闭区间），比较符号要改成什么？样例答案会变吗？
- 若还要求输出每项活动被分到第几间教室，小根堆里要额外存什么？双指针法还能直接给方案吗？
- n=1 时答案是多少？所有活动首尾相接 `1-2, 2-3, 3-4` 时答案是多少？

---

## 附录 · 容易混淆的对比与刷题自查

- **数组 vs 指针**：形参 `int a[]` 等价于 `int *a`，`sizeof` 得到的是指针大小，必须另传长度。
- **`char s[] = "abc"` vs `char *s = "abc"`**：前者是可改的局部数组；后者指向只读字面量，不能改。
- **结构体 vs 共用体**：结构体成员各有空间；共用体成员共享同一块，大小取最大成员，并需按对齐补齐。
- **`fgetc` 返回 `int`**：`EOF` 是负值，用 `char` 接会与 `0xFF` 混淆。
- **`while (!feof(fp))` 不可靠**：用 `fgetc != EOF` / `fgets != NULL` / `fread > 0` 控制循环。
- **`qsort` 比较函数**：返回正负 0，别写 `a - b` 造成溢出。
- **二分区间写法**：闭区间 `[l, r]` 配 `l <= r` 与 `mid ± 1`；半开 `[l, r)` 配 `l < r` 与 `r = mid`。

> 祝期末和 PTA 上机顺利。把「对照表」和「坑」两节当考前速查，把每个「完整程序」遮住自己敲一遍。
