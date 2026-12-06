# 实验6-3 Windows消息队列

> **题集**：数据结构实验指导C语言版 ｜ **类型**：编程题 ｜ **分值**：25  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/1882327366916743168/exam/problems/type/7?problemSetProblemId=1882327564657242163

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 25 | 150 ms | 64 MB | 16 KB | 3 个 | 19 / 63 |

> 出题单位：浙江大学

## 题目

消息队列是 Windows 系统的基础。对于每个进程，系统维护一个消息队列。如果在进程中有特定事件发生，如点击鼠标、文字改变等，系统将把这个消息连同表示此消息优先级高低的正整数（称为优先级值）加到队列当中。同时，如果队列不是空的，这一进程循环地从队列中按照优先级获取消息。请注意优先级值低意味着优先级高。请编辑程序模拟消息队列，将消息加到队列中以及从队列中获取消息。

### 输入格式:

输入第 1 行给出正整数 $n$（$$\le 10^5$$），随后 $n$ 行，每行给出一个指令——`GET` 或 `PUT`，分别表示从队列中取出消息或将消息添加到队列中。如果指令是 `PUT`，后面就有一个消息名称、以及一个正整数表示消息的优先级，此数越小表示优先级越高。消息名称是长度不超过 10 个字符且不含空格的字符串；题目保证队列中消息的优先级无重复，且输入至少有一个 `GET`。

### 输出格式:

对于每个 `GET` 指令，在一行中输出消息队列中优先级最高的消息的名称和参数。如果消息队列中没有消息，输出 `EMPTY QUEUE!`。对于 `PUT` 指令则没有输出。

### 输入样例:
```
9
PUT msg1 5
PUT msg2 4
GET
PUT msg3 2
PUT msg4 4
GET
GET
GET
GET
```

### 输出样例:
```
msg2
msg3
msg4
msg1
EMPTY QUEUE!
```

<!-- KP-APPEND START -->
## 知识点

- **Q3 堆的应用** — 优先队列、哈夫曼合并、对顶堆中位数、完全树

- **（涉及）Q1 二叉堆** — 插入、删除、建堆（朴素/快速）、堆性质判断、堆中路径


## 解题思路

- 消息带优先级，优先级数值越小越先处理，`GET` 总是取出当前优先级最小的消息——正是最小堆的「插入 + 删除最小元」操作。
- 堆元素用结构体 `{ int prio; char name[12]; }`，按 `prio` 比较大小（题目保证优先级互不相同，无需处理并列）。
- 逐行读入命令：`PUT` 时读入名字和优先级后插入堆（向上调整）；`GET` 时若堆为空输出 `EMPTY QUEUE!`，否则 `DeleteMin` 输出被删消息的名字。
- `DeleteMin`：保存根，把末尾元素移到根，向下调整（与较小的孩子交换）直到满足堆序。
- 用 `scanf("%s", cmd)` 读命令可以跳过换行和空格，不需要自己处理行尾。

**易错点：** 优先级**小的先出**（是最小堆不是最大堆）；堆空时的 `GET` 要输出 `EMPTY QUEUE!`；名字按字符串读入（`%s`）并保证数组足够长。


## 参考代码

```c
#include <stdio.h>
#include <string.h>

typedef struct {
    int prio;                        /* 优先级，数值越小越先出队 */
    char name[12];                   /* 消息名 */
} Message;

Message heap[100005];
int size = 0;      /* heap[1..size] */

/* 插入：先放到末尾，再沿父链上滤到合适位置
 * 堆从下标 1 开始，i 的父亲是 i/2，这样不用特判 0 号 */
void Insert(Message m)
{
    int i;
    for (i = ++size; i > 1 && heap[i / 2].prio > m.prio; i /= 2)
        heap[i] = heap[i / 2];       /* 父结点下移，给 m 腾位置 */
    heap[i] = m;
}

/* 删除堆顶（优先级最小者）并返回它
 * 取末尾元素填到根，再沿较小的孩子下滤，直到两个孩子都不比它小 */
Message DeleteMin(void)
{
    Message minItem = heap[1], last = heap[size--];
    int parent, child;
    for (parent = 1; parent * 2 <= size; parent = child) {
        child = parent * 2;
        if (child != size && heap[child + 1].prio < heap[child].prio) child++;  /* 右孩子更小时选右边 */
        if (last.prio <= heap[child].prio) break;
        heap[parent] = heap[child];
    }
    heap[parent] = last;
    return minItem;
}

int main(void)
{
    int n, prio;
    char cmd[8];
    Message m;
    scanf("%d", &n);                 /* 接下来 n 条指令 */
    while (n--) {
        scanf("%s", cmd);
        if (strcmp(cmd, "PUT") == 0) {
            scanf("%s %d", m.name, &prio);
            m.prio = prio;
            Insert(m);
        } else {                     /* GET：队列空要单独提示 */
            if (size == 0) printf("EMPTY QUEUE!\n");
            else printf("%s\n", DeleteMin().name);
        }
    }
    return 0;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
