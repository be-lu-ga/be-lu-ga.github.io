# 6-31 实验10_4_设计函数 locatesubstr

> **题集**：计算导论与程序设计2026习题集 ｜ **类型**：函数题 ｜ **分值**：100  ｜ **我的状态**：✅ 已通过  
> **链接**：https://pintia.cn/problem-sets/2102396968989679616/exam/problems/type/6?problemSetProblemId=2102396969115508745

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 100 | 400 ms | 64 MB | 16 KB | 10 个 | 29 / 78 |

> 出题单位：北京邮电大学

## 题目

设计函数 char \*locatesubstr(char \*str1,char \*str2)，查找str2指向的字符串在str1指向的字符串中首次出现的位置，返回指向该位置的指针。若str2指向的字符串不包含在str1指向的字符串中，则返回空指针NULL。
注意这里必须使用指针而不是数组下标来访问字符串。

### 函数接口定义：
```c++
char *locatesubstr(char *str1,char *str2);
```

其中 `str1` 和 `str2` 都是用户传入的参数，其含义如题面所述 。若查找成功则返回指向该位置的指针，若失败则返回空指针。

### 裁判测试程序样例：
```c++
#include <stdio.h>

char *locatesubstr(char *str1,char *str2);
int main()
{
	char str1[505],str2[505];
	char *p;
	gets(str1);
	gets(str2);
	p=locatesubstr(str1,str2);
	
	if(p==NULL)	printf("NULL!\n");
	else	puts(p);
	
	return 0;
}

/* 请在这里填写答案 */
```

### 输入样例：

```
didjfsd dabcxxxxxx
abc

```

### 输出样例：

```
abcxxxxxx

```

<!-- KP-APPEND START -->
## 知识点

- **G2 字符串处理与指针遍历** — 复制、删除、查找子串、反向打印、字符串排序
  - 复习笔记：[§4.6 字符数组和字符串](/c/notes/ch04#46-字符数组和字符串), [§6.3 指针与字符串](/c/notes/ch06#63-指针与字符串)

- **（涉及）H1 指针基础与指针作函数参数** — 地址传递、用指针遍历数组
  - 复习笔记：[§6.1 地址和指针变量](/c/notes/ch06#61-地址和指针变量), [§6.4 指针作为函数参数](/c/notes/ch06#64-指针作为函数参数)


## 解题思路

1. 特判 `*str2 == '\0'`（空模式串）直接返回 `str1`，与 `strstr` 语义一致。
2. 外层让 `p` 从 `str1` 串首逐字符后移直到 `\0`，`p` 是候选匹配起点。
3. 内层用 `q = p`、`r = str2` 同步前进，条件 `*r != '\0' && *q == *r`；循环结束后若 `*r == '\0'` 说明整段匹配成功，返回 `p`。
4. 外层走完仍未匹配返回 `NULL`；`main` 据 `p==NULL` 打印 `NULL!` 或 `puts(p)`。
5. 全程只用指针解引用（`*p`、`p++`），不用数组下标，满足题目要求。
**易错点：**内层条件必须先判 `*r` 再比较 `*q`，当 `q` 已到 `\0` 而 `r` 未到时靠 `*q != *r` 退出，不会越界；题面用 `gets` 读含空格的串，PTA 的 gcc 版本支持 `gets`，本地新版 gcc 已移除，自测时用 `fgets` 替代验证逻辑。


## 参考代码

```c
/* 在 str1 中查找子串 str2 第一次出现的位置，返回该位置的指针；找不到返回 NULL。
 * 空串可视为在任意位置匹配，直接返回 str1。
 * 朴素匹配：外层枚举起点，内层逐字符比较，最坏 O(n*m)。 */

char *locatesubstr(char *str1, char *str2)
{
	char *p, *q, *r;
	if ( *str2 == '\0' ) return str1;    /* 空串是任何串的子串 */
	for ( p = str1; *p != '\0'; p++ ) {  /* p：本轮尝试的匹配起点 */
		for ( q = p, r = str2; *r != '\0' && *q == *r; q++, r++ )
			;                             /* q 与 r 同步后移，直到失配或 str2 走完 */
		if ( *r == '\0' ) return p;       /* str2 全部比完：从 p 起完全匹配 */
	}
	return NULL;                          /* 所有起点都试过，没有匹配 */
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
