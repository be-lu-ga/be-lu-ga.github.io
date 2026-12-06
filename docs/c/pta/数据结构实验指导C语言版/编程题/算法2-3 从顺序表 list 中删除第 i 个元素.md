# 算法2-3 从顺序表 list 中删除第 i 个元素

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：15  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564653047835

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 15 | 400 ms | 64 MB | 16 KB | 6 个 | 582 / 1823 |

> 出题单位：浙江大学

## 题目

请编写程序，将 $n$ 个整数存入顺序表，对任一指定的第 $i$ 个位置，将这个位置上的元素从顺序表中删除。注意：$i$ 代表位序，从 1 开始，不是数组下标。
### 输入格式：
输入首先在第一行给出正整数 $n$（$\le 10^4$）；随后一行给出 $n$ 个 int 范围内的整数，数字间以空格分隔；最后一行给出删除位序 $i$，为 int 范围内的整数。
### 输出格式：
如果删除的位置不合法，则不能删除，在一行中输出句子 `错误：不存在这个元素。`。无论是否删除成功，都在一行中顺序输出表中的元素，每个元素后面跟一个空格。
### 输入样例 1：
```
5
1 2 3 4 5
3
```
### 输出样例 1：
```
1 2 4 5 
```
### 输入样例 2：
```
5
4 3 6 8 0
0
```
### 输出样例 2：
```
错误：不存在这个元素。
4 3 6 8 0 
```

<!-- KP-APPEND START -->
## 知识点

- **L1 顺序表** — 顺序存储的插入、删除、查找、区间删除、循环右移


## 解题思路

1. 用 `int data[MAXSIZE]` + `length` 定义顺序表，读入 n 后把 n 个整数依次存入 `data[0..n-1]`，`length = n`。
2. 读入位序 i。合法的删除位置是 `1 ≤ i ≤ length`；i 是位序，对应数组下标 `i-1`；不合法就不删除，输出 `错误：不存在这个元素。`。
3. 删除操作：从第 i+1 个元素（下标 i）起每个元素前移一位覆盖前一个，即 `for (j = i; j < length; j++) data[j-1] = data[j];`，最后 `length--`。
4. 输出时遍历 `data[0..length-1]`，每个元素后面跟一个空格（`printf("%d ", ...)`），最后输出换行；表空时只剩一个换行。
**易错点：** 位序 i 从 1 开始，不是数组下标；错误信息里的冒号、句号是全角 `：` `。`，而且删除失败也必须照常输出整表。


## 参考代码

```c
#include <stdio.h>
#include <stdlib.h>

#define MAXSIZE 10005
typedef int ElemType;

/* 顺序表：data[0..length-1] 连续存放，length 为当前元素个数 */
typedef struct {
    ElemType data[MAXSIZE];   /* 存储元素的数组 */
    int length;               /* 当前表长 */
} SqList;

static SqList list;

/* 删除顺序表 lst 中第 i 个元素（位序从 1 开始），成功返回 1，位置不合法返回 0
 * 删除后把后面的元素整体前移一位填上空缺，时间开销 O(n)。 */
int ListDelete(SqList *lst, int i)
{
    int j;

    if (i < 1 || i > lst->length) {      /* 合法位序：1 ~ length */
        return 0;
    }
    for (j = i; j < lst->length; j++) {  /* 第 i+1 ~ n 个元素依次前移一位 */
        lst->data[j - 1] = lst->data[j]; /* data[j-1] 就是位序 j 的位置 */
    }
    lst->length--;
    return 1;
}

int main(void)
{
    int n, i, j;

    scanf("%d", &n);
    for (j = 0; j < n; j++) {
        scanf("%d", &list.data[j]);
    }
    list.length = n;
    scanf("%d", &i);
    if (!ListDelete(&list, i)) {
        printf("错误：不存在这个元素。\n");
    }
    for (j = 0; j < list.length; j++) {
        printf("%d ", list.data[j]);
    }
    printf("\n");
    return 0;
}
```


> ✅ 参考代码已用 2 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
