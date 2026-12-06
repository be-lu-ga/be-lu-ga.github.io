# 算法2-5 返回单链表 list 中第 i 个元素值

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：15  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564653047837

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 15 | 400 ms | 64 MB | 16 KB | 6 个 | 491 / 1722 |

> 出题单位：浙江大学

## 题目

请编写程序，将 $n$ 个整数顺次插入一个初始为空的单链表的表头。对任一给定的位序 $i$（从 1 开始），输出链表中第 $i$ 个元素的值。
### 输入格式：
输入首先在第一行给出非负整数 $n$（$\le 20$）；随后一行给出 $n$ 个 int 范围内的正整数，数字间以空格分隔。最后一行给出位序 $i$，为 int 范围内的非负整数。
### 输出格式：
在一行中输出链表中第 $i$ 个元素的值。如果这个元素不存在，则输出 -1。
### 输入样例 1：
```
5
1 2 3 4 5
4
```
### 输出样例 1：
```
2
```
### 输入样例 2：
```
5
1 2 3 4 5
0
```
### 输出样例 2：
```
-1
```

<!-- KP-APPEND START -->
## 知识点

- **L2 单链表** — 链式存储的求表长、取值、查找、插入、删除、分段逆转


## 解题思路

1. 用头插法建表（结点定义 `struct LNode { int data; struct LNode *next; }`），n 个整数读入后依次插到表头，所以链表顺序与输入顺序相反。
2. 读入位序 i。合法位序满足 `1 ≤ i ≤ 表长`，否则直接输出 −1。
3. 取第 i 个元素：指针 p 从第一个结点出发走 i−1 步（`for (j = 1; j < i && p; j++) p = p->next`）；若中途 p 变为 NULL 说明 i 超过表长，输出 −1，否则输出 `p->data`。
4. 每组只查询一次，输出一个整数后换行。
**易错点：** 头插后链表是逆序的，第 4 个元素是输入序列的倒数第 4 个（样例输入 1 2 3 4 5 → 链表 5 4 3 2 1，第 4 个是 2）；i 为 0 或大于 n 都要输出 −1 而不是访问空指针。


## 参考代码

```c
#include <stdio.h>
#include <stdlib.h>

/* 单链表的三个基本操作：头插建表、求表长、按位序取元素
 * 位序从 1 开始计数；i < 1 或 i 超过表长时 GetElem 返回 0 表示失败。 */

typedef int ElemType;
typedef struct LNode {
    ElemType data;
    struct LNode *next;
} LNode, *LinkList;

/* 头插法：新建结点存 x，插到链表 (*list) 的表头
 * 用二级指针是为了能改写调用者手里的表头 */
void InsertHead(LinkList *list, ElemType x)
{
    LinkList node = (LinkList)malloc(sizeof(LNode));
    node->data = x;
    node->next = *list;         /* 新结点的 next 指向原表头 */
    *list = node;
}

/* 求表长：从表头开始逐个结点计数 */
int Length(LinkList list)
{
    int len = 0;
    while (list != NULL) {
        len++;
        list = list->next;      /* 形参值传递，走完不影响调用者的表头 */
    }
    return len;
}

/* 取第 i 个元素的值存入 *e，成功返回 1；位序不合法返回 0 */
int GetElem(LinkList list, int i, ElemType *e)
{
    LinkList p = list;
    int j = 1;                  /* 不变量：j 始终是 p 所指结点的位序 */

    if (i < 1) {
        return 0;
    }
    while (p != NULL && j < i) {   /* p 从第 1 个结点出发走 i-1 步 */
        p = p->next;
        j++;
    }
    if (p == NULL) {               /* 链表不足 i 个结点 */
        return 0;
    }
    *e = p->data;
    return 1;
}

int main(void)
{
    LinkList list = NULL;
    ElemType x, e;
    int n, i;

    scanf("%d", &n);            /* 元素个数 */
    for (i = 0; i < n; i++) {
        scanf("%d", &x);
        InsertHead(&list, x);   /* 头插，读入顺序与表中顺序正好相反 */
    }
    scanf("%d", &i);            /* 待查询的位序 */
    if (GetElem(list, i, &e)) {
        printf("%d\n", e);
    } else {
        printf("-1\n");         /* 按题意，位序越界时输出 -1 */
    }
    return 0;
}
```


> ✅ 参考代码已用 2 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
