---
type: note
domain: learn
description: C 语言期末与 PTA 上机 40 个题型的多解笔记：每题多思路、可编译代码、方法对照、易错点与 Mermaid 图解。
tags: [C语言, 期末复习, PTA, 算法, 多解笔记]
status: growing
created: 2026-12-25
updated: 2026-12-25
---

# C 语言期末 & PTA 上机 · 40 题型多解笔记（图解增强版）

> 目标：期末笔试 + PTA 上机。
> 每题给多种思路，**每种思路都附可编译代码**，并在核心难点处配有 **Mermaid 图解**。
> 顺序按依赖重排，不照原图编号；建议按「学习路线」从左到右刷。

## 学习路线

| 阶段 | 顺序（原题号） | 为什么放这里 | 建议 |
|---|---|---|---|
| 一、查找与数组 | **1 → 17 → 2 → 4 → 3 → 5** | 只用循环和数组，先把边界感练出来 | 3 天 |
| 二、数值算法 | **9 → 8 → 10 → 11 → 7** | 套路固定，顺手练溢出和位运算 | 3 天 |
| 三、递归与分治 | **16 → 13 → 14 → 15 → 12 → 6** | 先用简单递归画出调用栈，再进回溯与归并 | 4 天 |
| 四、字符串与指针 | **18 → 19 → 20 → 21 → 22 → 23** | 指针在这里才真正有用，前面已打下数组基础 | 4 天 |
| 五、结构体三件套 | **24 → 25 → 26 → 27 → 28 → 29 → 30 → 31** | 数据建模、内存布局，嵌入式地基 | 4 天 |
| 六、文件与综合 | **32 → 33 → 34 → 37 → 35 → 36 → 38 → 39 → 40** | 状态机、缓冲区、持久化、函数指针，向工程收尾 | 5 天 |

```mermaid
flowchart LR
    S1["阶段一：查找与数组<br/>1 → 17 → 2 → 4 → 3 → 5<br/>（3天 · 边界与双指针）"]
    S2["阶段二：数值算法<br/>9 → 8 → 10 → 11 → 7<br/>（3天 · 溢出与位运算）"]
    S3["阶段三：递归与分治<br/>16 → 13 → 14 → 15 → 12 → 6<br/>（4天 · 调用栈与回溯）"]
    S4["阶段四：字符串与指针<br/>18 → 19 → 20 → 21 → 22 → 23<br/>（4天 · *p 与 KMP）"]
    S5["阶段五：结构体三件套<br/>24 → 25 → 26 → 27 → 28 → 29 → 30 → 31<br/>（4天 · 建模与内存布局）"]
    S6["阶段六：文件与综合<br/>32 → 33 → 34 → 37 → 35 → 36 → 38 → 39 → 40<br/>（5天 · 状态机与工程收尾）"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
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
flowchart LR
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
flowchart LR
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
    p5 -.->|"在 index 5 失配<br/>查 pi[4] = 3，跳到 index 3"| p3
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

## 附录 · 容易混淆的对比与刷题自查

- **数组 vs 指针**：形参 `int a[]` 等价于 `int *a`，`sizeof` 得到的是指针大小，必须另传长度。
- **`char s[] = "abc"` vs `char *s = "abc"`**：前者是可改的局部数组；后者指向只读字面量，不能改。
- **结构体 vs 共用体**：结构体成员各有空间；共用体成员共享同一块，大小取最大成员，并需按对齐补齐。
- **`fgetc` 返回 `int`**：`EOF` 是负值，用 `char` 接会与 `0xFF` 混淆。
- **`while (!feof(fp))` 不可靠**：用 `fgetc != EOF` / `fgets != NULL` / `fread > 0` 控制循环。
- **`qsort` 比较函数**：返回正负 0，别写 `a - b` 造成溢出。
- **二分区间写法**：闭区间 `[l, r]` 配 `l <= r` 与 `mid ± 1`；半开 `[l, r)` 配 `l < r` 与 `r = mid`。

> 祝期末和 PTA 上机顺利。把「对照表」和「坑」两节当考前速查，把每个「完整程序」遮住自己敲一遍。
