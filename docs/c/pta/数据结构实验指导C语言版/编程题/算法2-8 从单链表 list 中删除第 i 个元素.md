# 算法2-8 从单链表 list 中删除第 i 个元素

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：15  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564653047840

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 15 | 400 ms | 64 MB | 16 KB | 6 个 | 305 / 1657 |

> 出题单位：浙江大学

## 题目

请编写程序，将 $n$ 个整数顺次插入一个初始为空的单链表的表头。随后对任意给定的位序 $i$，删除链表中第 $i$ 个结点。注意：$i$ 代表位序，从 1 开始。删除结束后，输出链表长度，并顺序输出链表中的每个结点的数值。
### 输入格式：
输入首先在第一行给出正整数 $n$（$\le 10^4$）；随后一行给出 $n$ 个 int 范围内的整数，数字间以空格分隔；最后一行给出删除位序 $i$，为 int 范围内的整数。
### 输出格式：
如果删除的位置不合法，则不能删除，在一行中输出句子 `错误：删除位置不合法。`。无论是否删除成功，都按照题面描述的要求，在一行中输出链表信息，格式为：
```
表长: x1 x2 ... xn
```
注意数字间有 1 个空格分隔，行首尾无多余空格。
### 输入样例 1：
```
5
1 2 3 4 5
3
```
### 输出样例 1：
```
4: 5 4 2 1
```
### 输入样例 2：
```
5
4 3 6 8 0
0
```
### 输出样例 2：
```
错误：删除位置不合法。
5: 0 8 6 3 4
```

<!-- KP-APPEND START -->
## 知识点

- **L2 单链表** — 链式存储的求表长、取值、查找、插入、删除、分段逆转


## 解题思路

1. 头插法建表：n 个整数依次插到表头，链表顺序与输入相反（样例 4 3 6 8 0 → 链表 0 8 6 3 4）。
2. `ListDelete(LinkList *list, int i)`：合法删除位序为 `1 ≤ i ≤ 表长`，否则输出 `错误：删除位置不合法。` 并返回 0，链表保持不变。
3. i 为 1 时删除表头：`q = *list; *list = q->next; free(q);`；否则从头走到第 i−1 个结点 p（途中发现结点不够即位序超界），再摘除并释放 `p->next`。
4. 无论删除是否成功，最后都输出链表信息：`printf("%d:", len)`，然后每个结点 `printf(" %d", data)`，行末换行；表空时只有 `0:`。
**易错点：** 链表是输入的逆序，别把第 3 个元素当成输入的第 3 个；删除后要 `free` 结点并保证表头指针正确更新；错误提示为全角标点且单独一行。


## 参考代码

```c
/* 单链表的基本操作：头插建表、按位序删除、求表长、按指定格式输出。
 * 链表不带头结点，LinkList 就是 LNode *；删除第 1 个元素会改动表头，
 * 所以删除函数必须接收 LinkList *（二级指针）而不是 LinkList。 */
#include <stdio.h>
#include <stdlib.h>

typedef int ElemType;               /* 数据元素类型：本题存 int */
typedef struct LNode {
    ElemType data;                  /* 数据域 */
    struct LNode *next;             /* 后继指针，表尾为 NULL */
} LNode, *LinkList;

/* 头插法：新建结点存 x，插到链表 (*list) 的表头 */
void InsertHead(LinkList *list, ElemType x)
{
    LinkList node = (LinkList)malloc(sizeof(LNode));
    node->data = x;
    /* 顺序不能反：先让新结点接上原表头，再让表头指针指向新结点 */
    node->next = *list;
    *list = node;
}

/* 删除链表 (*list) 的第 i 个元素：成功返回 1；位序不合法则输出错误信息并返回 0 */
int ListDelete(LinkList *list, int i)
{
    LinkList p, q;                    /* p 用来找第 i-1 个结点，q 指向待删结点 */
    int j;                            /* p 所指结点的位序，从 1 开始计 */

    if (i < 1 || *list == NULL) {     /* 合法删除位序：1 ~ 表长 */
        printf("错误：删除位置不合法。\n");
        return 0;
    }
    if (i == 1) {                     /* 删表头：要改动表头指针 */
        q = *list;
        *list = q->next;
        free(q);
        return 1;
    }
    p = *list;                        /* 否则先找到第 i-1 个结点 */
    j = 1;
    /* 走 i-2 步让 p 停在 i-1 处；p->next 为空说明 i 已超出表长，提前退出 */
    while (j < i - 1 && p->next != NULL) {
        p = p->next;
        j++;
    }
    if (j < i - 1 || p->next == NULL) {   /* i 超过表长 */
        printf("错误：删除位置不合法。\n");
        return 0;
    }
    q = p->next;                      /* q 即第 i 个结点，摘下并释放 */
    p->next = q->next;
    free(q);
    return 1;
}

/* 求表长：逐个结点计数，O(n)；形参按值传递，不会改动调用方的表头 */
int Length(LinkList list)
{
    int len = 0;
    while (list != NULL) {
        len++;
        list = list->next;
    }
    return len;
}

/* 按“表长: x1 x2 ... xn”的格式输出链表 */
void PrintList(LinkList list)
{
    printf("%d:", Length(list));
    while (list != NULL) {
        printf(" %d", list->data);
        list = list->next;
    }
    printf("\n");
}

int main(void)
{
    LinkList list = NULL;
    ElemType x;
    int n, i;

    scanf("%d", &n);
    /* 顺次头插会让链表顺序与输入顺序相反：先读入的反而排在最后 */
    for (i = 0; i < n; i++) {
        scanf("%d", &x);
        InsertHead(&list, x);         /* 顺次插入表头 -> 链表是输入的逆序 */
    }
    scanf("%d", &i);
    ListDelete(&list, i);             /* 失败时函数内部已打印错误信息 */
    PrintList(list);
    return 0;
}
```


> ✅ 参考代码已用 2 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
