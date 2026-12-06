# 算法2-6 在单链表 list 中查找元素 x 所在结点

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：15  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564653047838

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 15 | 400 ms | 64 MB | 16 KB | 5 个 | 435 / 2121 |

> 出题单位：浙江大学

## 题目

请编写程序，将 $n$ 个整数顺次插入一个初始为空的单链表的表头。对任一给定的整数 $x$，查找其是否在链表中。
### 输入格式：
输入首先在第一行给出非负整数 $n$（$\le 20$）；随后一行给出 $n$ 个 int 范围内的整数，数字间以空格分隔。最后一行给出待查找的 $x$，为 int 范围内的整数。
### 输出格式：
如果找到了 $x$ 所在的位置，则输出该位置上链表结点的数据；否则在一行中输出 `x 未找到。`，其中 `x` 是输入的 $x$ 的值。
### 输入样例 1：
```
5
1 2 3 4 5
4
```
### 输出样例 1：
```
4
```
### 输入样例 2：
```
5
1 2 3 4 5
0
```
### 输出样例 2：
```
0 未找到。
```

<!-- KP-APPEND START -->
## 知识点

- **L2 单链表** — 链式存储的求表长、取值、查找、插入、删除、分段逆转


## 解题思路

1. 头插法建表：每读一个整数就新建结点插到表头，链表顺序与输入相反（不影响查找结果）。
2. 读入 x，从表头开始顺序查找：`while (p != NULL && p->data != x) p = p->next;`。
3. 循环结束时若 p 非 NULL，表示找到了 x 所在的结点，输出该结点的数据 `p->data`（即 x）；若 p 为 NULL，输出 `x 未找到。`，其中 x 用 `%d` 原样输出。
4. 两种结果各占一行。
**易错点：** 未找到时的格式是「x 未找到。」——x 与「未找到」之间一个空格，句号是中文全角 `。`；判断循环要先判 p 非空再比较数据，避免空指针解引用。


## 参考代码

```c
#include <stdio.h>
#include <stdlib.h>

/* 单链表（不带头结点）的基本操作与按值查找
 * 注意：本程序只用头插法建表，因此链表中元素的顺序与输入顺序相反 */
typedef int ElemType;
typedef struct LNode {
    ElemType data;
    struct LNode *next;
} LNode, *LinkList;

/* 头插法：新建结点存 x，插到链表 (*list) 的表头 */
void InsertHead(LinkList *list, ElemType x)
{
    LinkList node = (LinkList)malloc(sizeof(LNode));
    node->data = x;
    node->next = *list;                 /* 新结点指向原来的第一个结点 */
    *list = node;                       /* 头指针改为指向新结点 */
}

/* 求表长：从表头开始逐个结点计数 */
int Length(LinkList list)
{
    int len = 0;
    while (list != NULL) {
        len++;
        list = list->next;
    }
    return len;
}

/* 查找值为 x 的结点，返回其地址；找不到返回 NULL */
LinkList LocateElem(LinkList list, ElemType x)
{
    LinkList p = list;
    while (p != NULL && p->data != x) {  /* 两个条件顺序不能反：先判空再取 data */
        p = p->next;
    }
    return p;                           /* p == NULL 说明走完整表也没找到 */
}

int main(void)
{
    LinkList list = NULL, p;
    ElemType x;
    int n, i;

    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%d", &x);
        InsertHead(&list, x);           /* 传 &list：需要修改头指针本身 */
    }
    scanf("%d", &x);                    /* 待查找的值 */
    p = LocateElem(list, x);
    if (p != NULL) {
        printf("%d\n", p->data);        /* 找到：输出该结点的数据 */
    } else {
        printf("%d 未找到。\n", x);
    }
    return 0;
}
```


> ✅ 参考代码已用 2 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
