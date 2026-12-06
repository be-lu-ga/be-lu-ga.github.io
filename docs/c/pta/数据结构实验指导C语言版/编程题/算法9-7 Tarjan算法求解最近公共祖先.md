# 算法9-7 Tarjan算法求解最近公共祖先

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：30  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564661436441

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 30 | 400 ms | 64 MB | 16 KB | 5 个 | 17 / 44 |

> 出题单位：浙江大学

## 题目

请编写程序，实现 Tarjan 算法，以求解最近公共祖先问题。
### 输入格式：
输入首先给出一个正整数 $n$（$3\le n\le 2001$），随后一行给出二叉树的 $n$ 个前序序列的结点序列号（从 1 开始），空结点对应符号 `#`。
随后一行给出正整数 $m$（$\le 1000$），接下来 $m$ 行，每行给出待查询的一对结点的序列号。
### 输出格式：
对每一对待查询的结点，按下列格式输出其最近公共祖先：
```
LCA(i, j) = k
```
其中 `i` 和 `j` 依次为输出的结点序列号，`k` 为它们最近公共祖先的序列号。
### 输入样例：
```
15
1 2 3 4 # # 5 # # 6 # # 7 # #
3
4 5
5 6
3 7
```
### 输出样例：
```
LCA(4, 5) = 3
LCA(5, 6) = 2
LCA(3, 7) = 1
```

<!-- KP-APPEND START -->
## 知识点

- **S5 并查集** — 不相交集、按秩合并、路径压缩、Tarjan LCA、部落/文件传输


## 解题思路

- **建树**：第一行的 n 是含 `#` 的先序 token 个数。按 token 递归建二叉树：读到 `#` 返回空；否则新建结点（下标 `cnt`），记录序列号到下标的映射 `pos[序列号]`，再依次递归建左子树、右子树。
- **离线存询问**：对每对询问 `(a, b)`，把 b 挂到 a 的询问链表、a 挂到 b 的询问链表，并记下询问编号，最后按输入顺序输出。
- **Tarjan 算法**（DFS + 并查集）：进入结点 u 时 `fa[u] = u`、`anc[u] = u`、`vis[u] = 1`；递归完某棵子树 c 后把它并入 u 所在集合 `fa[find(c)] = u`，并令 `anc[find(u)] = u`；两棵子树都处理完后再扫描 u 上的询问：若另一端 v 已被访问，则 `LCA(u, v) = anc[find(v)]`。
- **原理**：v 已访问说明 v 在某个已处理完的子树或当前路径的祖先上，此时 v 所在集合的 `anc` 恰是 u 的祖先中最低的、同时也是 v 的祖先的结点。
- **易错点：** `anc` 以并查集的根为下标，每次合并后都要更新；询问输出顺序按输入顺序而不是 DFS 完成顺序；询问两端挂在两条链表上，谁后访问谁负责求答案；`a == b` 时 LCA 就是自身。


## 参考代码

```c
#include <stdio.h>
#include <stdlib.h>

/* Tarjan 离线求 LCA：对树做一次后序 DFS，用并查集把已回溯完的子树并入父结点，
 * 遇到“另一端已访问”的询问时，答案就是那端所在集合代表元素的 anc。
 * 单次 DFS + 近似常数并查集，整体 O(n + q)。 */

#define N 2005
static int lc[N], rc[N], fa[N], anc[N], vis[N], pos[N];   /* 左/右孩子、并查集父、集合代表、访问标记、键值->结点号 */
static int cnt;                                          /* 已建结点数，结点号从 1 开始 */

/* 询问用邻接表挂在两个端点上；qid 记同一条询问的编号 */
static int qto[2005], qnext[2005], qid[2005], qhead[N], qcnt;
static int qa[1005], qb[1005], qans[1005];

/* 并查集查找 + 路径压缩 */
static int find(int x)
{
    if (fa[x] != x) fa[x] = find(fa[x]);
    return fa[x];
}

/* 按先序读入二叉树的键值，'#' 表示空；返回根结点号（0 表示空树） */
static int build(void)
{
    char tok[16];
    int u;
    scanf("%s", tok);
    if (tok[0] == '#') return 0;
    u = ++cnt;                              /* 先序：先给自己分配编号，再递归建左右子树 */
    pos[atoi(tok)] = u;                     /* 记下键值到结点号的映射，询问才能定位 */
    lc[u] = build();
    rc[u] = build();
    return u;
}

/* Tarjan 核心：后序 DFS，回溯时合并子树并回答挂在 u 上的询问 */
static void dfs(int u)
{
    int e;
    fa[u] = u; anc[u] = u; vis[u] = 1;      /* 先把 u 独立成集合，代表元素就是 u 自己 */
    if (lc[u]) {
        dfs(lc[u]);
        fa[find(lc[u])] = u;                /* 左子树处理完，整棵并入 u */
        anc[find(u)] = u;                   /* 合并后的集合代表仍是 u */
    }
    if (rc[u]) {
        dfs(rc[u]);
        fa[find(rc[u])] = u;                /* 右子树同理 */
        anc[find(u)] = u;
    }
    /* 子树全部回溯完，此时挂在这里的询问若另一端已访问，LCA 就是那端集合代表 */
    for (e = qhead[u]; e; e = qnext[e]) {
        int v = qto[e];
        if (vis[v]) qans[qid[e]] = anc[find(v)];
    }
}

int main(void)
{
    int n, m, i, a, b, root;
    scanf("%d", &n);
    root = build();                         /* 建树，同时拿到根结点号 */
    scanf("%d", &m);
    for (i = 1; i <= m; i++) {
        int x, y;
        scanf("%d %d", &a, &b);
        qa[i] = a; qb[i] = b;               /* 原样保存键值，输出时用 */
        x = pos[a]; y = pos[b];             /* 键值换成结点号 */
        /* 询问当无向边挂两次，两端都能回填同一条答案 */
        qto[++qcnt] = y; qnext[qcnt] = qhead[x]; qid[qcnt] = i; qhead[x] = qcnt;
        qto[++qcnt] = x; qnext[qcnt] = qhead[y]; qid[qcnt] = i; qhead[y] = qcnt;
    }
    if (root) dfs(root);                    /* 空树时 root 为 0，跳过 DFS */
    for (i = 1; i <= m; i++)
        printf("LCA(%d, %d) = %d\n", qa[i], qb[i], qans[i]);
    return 0;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
