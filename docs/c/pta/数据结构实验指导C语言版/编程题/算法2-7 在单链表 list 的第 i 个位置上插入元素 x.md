# 算法2-7 在单链表 list 的第 i 个位置上插入元素 x

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：15  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564653047839

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 15 | 400 ms | 64 MB | 16 KB | 3 个 | 362 / 1200 |

> 出题单位：浙江大学

## 题目

请编写程序，将 $n$ 个整数插入初始为空的单链表，第 $i$ 个整数插入在第 $i$ 个位置上。注意：$i$ 代表位序，从 1 开始。插入结束后，输出链表长度，并顺序输出链表中的每个结点的数值。最后，尝试将最后一个整数插入到链表的第 0 个、第 $n+2$ 个位置上，以测试错误信息的输出。
### 输入格式：
输入首先在第一行给出正整数 $n$（$\le 20$）；随后一行给出 $n$ 个 int 范围内的整数，数字间以空格分隔。
### 输出格式：
按照题面描述的要求，首先在第 1 行输出链表信息，格式为：
```
表长: x1 x2 ... xn
```
注意数字间有 1 个空格分隔，行首尾无多余空格。
在第 2、3 行分别输出将最后一个整数插入到链表的第 0 个、第 $n+2$ 个位置上的信息 —— 当插入位置不合法时，应输出 `错误：插入位置不合法。`。
### 输入样例：
```
5
1 2 3 4 5
```
### 输出样例：
```
5: 1 2 3 4 5
错误：插入位置不合法。
错误：插入位置不合法。
```

<!-- KP-APPEND START -->
## 知识点

- **L2 单链表** — 链式存储的求表长、取值、查找、插入、删除、分段逆转


## 解题思路

1. 结点定义 `struct LNode { int data; struct LNode *next; }`，无头结点，`LinkList list = NULL;` 表示空表。
2. `ListInsert(LinkList *list, int i, int x)`：合法插入位序为 `1 ≤ i ≤ 表长+1`，否则输出 `错误：插入位置不合法。` 并返回 0。i 为 1 时直接头插（新结点 next 指向原表头，再更新表头指针）；否则先走到第 i−1 个结点 p（走的过程中 p 变空说明 i 超界），再把新结点接到 p 后面。
3. 建表：读入 n 个整数，第 j 个整数调用 `ListInsert(&list, j, x)` 插到第 j 位，于是链表顺序与输入一致。
4. 先输出链表信息：`printf("%d:", len)`，然后对每个结点 `printf(" %d", data)`，最后换行。
5. 再分别调用 `ListInsert(&list, 0, last)` 和 `ListInsert(&list, n+2, last)`（last 是最后一个整数），两次都因位序不合法各输出一行 `错误：插入位置不合法。`。
**易错点：** 第 1 个位置要单独处理（会改变表头指针，所以函数要接收二级指针）；错误提示中的冒号、句号均为全角，且恰好输出两行。


## 参考代码

```c
#include <stdio.h>
#include <stdlib.h>

/* 单链表的基本操作演示：在第 i 个位序上插入元素
 * 表头指针通过 LinkList* 传入，所以“插在表头”时能改写调用者的指针。
 * 约定：位序从 1 开始，合法插入位置为 1 ~ 表长+1。 */

typedef int ElemType;              /* 数据元素类型：本题为整数 */
typedef struct LNode {
    ElemType data;                 /* 数据域 */
    struct LNode *next;            /* 后继指针，表尾为 NULL */
} LNode, *LinkList;                /* LinkList 即指向结点的指针 */

/* 在链表 (*list) 的第 i 个位置上插入 x：成功返回 1；位序不合法则输出错误信息并返回 0
 * 定位前驱需顺序走 i-2 步，故时间复杂度 O(i) */
int ListInsert(LinkList *list, int i, ElemType x)
{
    LinkList p, node;
    int j;

    if (i < 1) {                       /* 合法插入位序：1 ~ 表长+1 */
        printf("错误：插入位置不合法。\n");
        return 0;
    }
    if (i == 1) {                      /* 插在表头：要改动表头指针 */
        node = (LinkList)malloc(sizeof(LNode));
        node->data = x;
        node->next = *list;            /* 新结点接在原来的第一个结点之前 */
        *list = node;                  /* 再更新调用者的表头指针 */
        return 1;
    }
    p = *list;                         /* 否则先找到第 i-1 个结点 */
    j = 1;                             /* 不变量：j 始终是 p 所指结点的位序 */
    while (p != NULL && j < i - 1) {
        p = p->next;
        j++;
    }
    if (p == NULL) {                   /* 链表长度不足 i-1，位置超界 */
        printf("错误：插入位置不合法。\n");
        return 0;
    }
    node = (LinkList)malloc(sizeof(LNode));
    node->data = x;
    node->next = p->next;              /* 先接好后继再改前驱，两步顺序不能反 */
    p->next = node;
    return 1;
}

/* 求表长：从表头一直数到 NULL，O(n) */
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
    printf("%d:", Length(list));       /* 先输出表长和冒号 */
    while (list != NULL) {
        printf(" %d", list->data);     /* 每个元素前带一个空格，行尾不留空格 */
        list = list->next;
    }
    printf("\n");
}

int main(void)
{
    LinkList list = NULL;              /* 从空表开始 */
    ElemType x = 0;                    /* 留着最后读入的值，后面用来测越界插入 */
    int n, i;

    scanf("%d", &n);
    for (i = 1; i <= n; i++) {
        scanf("%d", &x);
        ListInsert(&list, i, x);      /* 第 i 个整数插到第 i 个位置 -> 链表顺序与输入一致 */
    }
    PrintList(list);
    ListInsert(&list, 0, x);          /* 测试：插到第 0 个位置 */
    ListInsert(&list, n + 2, x);      /* 测试：插到第 n+2 个位置 */
    return 0;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
