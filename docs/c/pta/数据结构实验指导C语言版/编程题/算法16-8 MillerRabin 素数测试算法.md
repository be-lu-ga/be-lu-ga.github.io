# 算法16-8 MillerRabin 素数测试算法

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：20  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564665630742

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 20 | 400 ms | 64 MB | 16 KB | 5 个 | 20 / 30 |

> 出题单位：浙江大学

## 题目

本题请你实现 Miller-Rabin 素数测试算法，其原理在“101 计划”核心教材《数据结构》第 16 章中有介绍。

### 输入格式：

输入在一行中给出两个正整数：$n$（$\le 1000$）为待判定的数字、$k$（$\le 10$）为测试次数。

### 输出格式：

若 $n$ 为素数，则在一行中输出 `1`，否则输出 `0`。

### 输入样例 1：

```
561 3
```

### 输出样例 1：

```
0
```

### 输入样例 2：

```
17 3
```

### 输出样例 2：

```
1
```

<!-- KP-APPEND START -->
## 知识点

- **X3 数论与随机算法** — 幂取模、Miller-Rabin 素数测试

- **（涉及）C6 数论基础** — 素数、最大公约数、完全数、因数和、斐波那契
  - 复习笔记：[§4.3 循环结构](/c/notes/ch04#43-循环结构)


## 解题思路

### 解题思路
1. 先处理小情况：$n<2$ 输出 0；$n=2,3$ 输出 1；偶数输出 0。
2. 对奇数 $n$ 写 $n-1=d\cdot2^s$（$d$ 为奇数）。做 $k$ 轮测试，底数 $a$ 依次取 2, 3, 5, 7, 11, 13, 17, 19, 23, 29；若 $a\ge n$ 或 $n\mid a$ 则跳过该底数。
3. 每轮计算 $x=a^d\bmod n$（快速幂，每一步都取模所以不会溢出）：若 $x=1$ 或 $x=n-1$ 则本轮通过；否则把 $x$ 连续平方至多 $s-1$ 次，期间出现 $n-1$ 则通过，否则判定 $n$ 为合数。
4. $k$ 轮全部通过则输出 1，否则输出 0。

### 复杂度
时间 $O(k\log n)$，空间 $O(1)$。

**易错点：**
- 快速幂里的乘法要用 `long long`，否则 $a\times a$ 会溢出。
- 二次探测的次数是 $s-1$ 次（第一次出现 $n-1$ 已经在前面检查过）。
- 底数与 $n$ 相同或为 $n$ 的倍数时要跳过；本题 $n\le1000$，用前几个小素数做底数结果已经是确定的。


## 参考代码

```c
/* Miller-Rabin 素性测试（概率算法）
 * n-1 写成 d * 2^s（d 为奇数），对每个底数 a 检查：
 *   a^d ≡ 1 (mod n)  或  存在 0 <= r < s 使 a^(d·2^r) ≡ -1 (mod n)
 * 任一轮不满足即可断定 n 为合数；k 轮都通过则判定为素数 */
#include <stdio.h>

/* 快速幂：求 a^e mod n
 * 把指数 e 二进制拆分，底数逐次平方，O(log e)；
 * 每步都取模，避免 long long 乘出溢出 */
static long long pow_mod(long long a, long long e, long long n)
{
    long long r = 1;
    a %= n;
    while (e) {
        if (e & 1) r = r * a % n;        /* 当前二进制位为 1，乘进结果 */
        a = a * a % n;                    /* 底数平方，对应指数左移一位 */
        e >>= 1;
    }
    return r;
}

/* 对底数 a 做一轮 Miller-Rabin 测试：返回 1 表示通过（可能是素数） */
static int witness(long long a, long long n, long long d, int s)
{
    long long x = pow_mod(a, d, n);
    int i;
    if (x == 1 || x == n - 1) return 1;  /* 第一项就命中，本轮通过 */
    /* 反复平方，看 x 能否先变成 n-1；一旦变成 1 就再回不去，属合数 */
    for (i = 1; i < s; i++) {
        x = x * x % n;
        if (x == n - 1) return 1;
    }
    return 0;                            /* s 次都没碰到 n-1，a 是 n 为合数的证据 */
}

int main(void)
{
    static const int base[10] = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29};  /* 前 10 个小素数底 */
    long long n, d;
    int k, s = 0, round, prime = 1;

    scanf("%lld %d", &n, &k);            /* n 待测，k 为测试轮数 */
    /* 小规模情形先直接判掉，省去开方与循环 */
    if (n < 2) prime = 0;                /* 0、1 与负数都不是素数 */
    else if (n < 4) prime = 1;               /* 2、3 */
    else if (n % 2 == 0) prime = 0;      /* 偶数（>2）必为合数 */
    else {
        d = n - 1;
        while (d % 2 == 0) { d /= 2; s++; }  /* n-1 = d * 2^s */
        for (round = 0; round < k && prime; round++) {
            long long a = base[round % 10];  /* 依次取前 k 个小素数作底数 */
            if (a % n == 0 || a >= n) continue;   /* n <= 29 时 n 本身就是素数 */
            if (!witness(a, n, d, s)) prime = 0;  /* 有一轮没过，即可确定合数 */
        }
    }
    printf("%d\n", prime);               /* 输出 1 表示素数，0 表示合数 */
    return 0;
}
```


> ✅ 参考代码已用 2 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
