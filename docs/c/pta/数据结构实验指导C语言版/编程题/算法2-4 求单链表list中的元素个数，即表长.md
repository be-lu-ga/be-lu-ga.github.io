# 算法2-4 求单链表list中的元素个数，即表长

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：15  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564653047836

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 15 | 400 ms | 64 MB | 16 KB | 3 个 | 721 / 1474 |

> 出题单位：浙江大学

## 题目

请编写程序，将 $n$ 个整数顺次插入一个初始为空的单链表的表头。最后输出单链表的表长。
本题旨在训练学习者熟悉单链表的基本操作，不建议直接输出 $n$。
### 输入格式：
输入首先在第一行给出非负整数 $n$（$\le 15$）；随后一行给出 $n$ 个 int 范围内的整数，数字间以空格分隔。
### 输出格式：
在一行中输出单链表的表长。
### 输入样例：
```
5
1 2 3 4 5
```
### 输出样例：
```
5
```

<!-- KP-APPEND START -->
## 知识点

- **L2 单链表** — 链式存储的求表长、取值、查找、插入、删除、分段逆转


## 解题思路

1. 定义结点 `struct LNode { int data; struct LNode *next; }`，`LinkList` 是指向结点的指针，初始链表为空：`LinkList list = NULL;`。
2. 读入 n，循环 n 次，每次读一个整数 x，用头插法插入：新建结点，`node->next = list; list = node;`（函数里通过 `LinkList *` 二级指针修改表头）。
3. 求表长时从表头开始遍历：`while (p != NULL) { len++; p = p->next; }`，len 初值为 0，最后输出 len 并换行。
4. n 可以为 0，此时链表为空、表长为 0，建表循环和遍历都自然处理，不需要特判。
**易错点：** 题目要求用链表实现（不建议直接输出 n），必须真的建表再遍历计数；n 为 0 时不要去读第二行的数。


## 参考代码

```c
/* 单链表的基本操作：头插法建表 + 求表长
 * 输入：n（元素个数）、n 个整数
 * 输出：链表长度（一行）
 * 注意：头插法建出的链表与输入顺序相反，但表长与顺序无关 */
#include <stdio.h>
#include <stdlib.h>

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
    node->next = *list;      /* 新结点指向原来的首结点 */
    *list = node;            /* 头指针改为指向新结点 */
}

/* 求表长：从表头开始逐个结点计数 */
int Length(LinkList list)
{
    int len = 0;
    while (list != NULL) {   /* 走到空指针即到表尾 */
        len++;
        list = list->next;
    }
    return len;
}

int main(void)
{
    LinkList list = NULL;    /* 空表，注意这里没有带头结点 */
    ElemType x;
    int n, i;

    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%d", &x);
        InsertHead(&list, x);      /* 顺次插入表头 */
    }
    printf("%d\n", Length(list));  /* 遍历链表数出表长 */
    return 0;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
