# 6-3 实验5_4_设计函数getDigit

> **题集**：计算导论与程序设计2026习题集 ｜ **类型**：函数题 ｜ **分值**：100  ｜ **我的状态**：✅ 已通过  
> **链接**：https://pintia.cn/problem-sets/2102396968989679616/exam/problems/type/6?problemSetProblemId=2102396969111314434

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 100 | 400 ms | 64 MB | 16 KB | 10 个 | 60 / 144 |

> 出题单位：北京邮电大学

## 题目

设计函数int getDigit(long long n)，计算并返回正整数n的长度。

输入与输出要求：
输入一个正整数n，n的取值范围不会超过long long类型变量。输出该正整数的位数，如“The integer 20 has 2 digits.”，占一行。注意单词digits的单复数形式。

### 函数接口定义：
```c++
函数原型如下：
int getDigit(long long n);
```

其中 `n` 是用户传入的参数。 `n` 的值不超过`long long`的范围。函数须返回 `n` 的长度。

### 裁判测试程序样例：
```c++
函数被调用 的例子如下：
#include<stdio.h>

int getDigit(long long n); 

int main()
{
	long long 	n ;
	int			len ;
	
	scanf("%lld",&n);
	len = getDigit(n) ;
	if (len > 1)
		printf("The integer %lld has %d digits.\n",n, len) ;
	else
		printf("The integer %lld has %d digit.\n",n, 1) ;
	return 0 ;	
}

/* 请在这里填写答案 */
```

### 输入样例：

```
1234567890

```

### 输出样例：

```
The integer 1234567890 has 10 digits.

```

<!-- KP-APPEND START -->
## 知识点

- **D1 函数设计与参数传递** — 函数定义、返回值、值传递、数组作参数
  - 复习笔记：[§5.2 函数的定义和调用](/c/notes/ch05#52-函数的定义和调用), [§5.3 函数的参数传递](/c/notes/ch05#53-函数的参数传递)

- **（涉及）C5 数位处理与进制转换** — 拆位 / %、反转、回文、n 进制 ↔ 十进制
  - 复习笔记：[§3.4.2 算术运算符](/c/notes/ch03#342-算术运算符)


## 解题思路

1. 函数签名必须是 `int getDigit(long long n)`，参数用 `long long` 才能容纳 1234567890 及更大的数。
2. 用 `do { len++; n/=10; } while (n>0)` 统计位数：每轮去掉最低位，直到 n 为 0。
3. 选 `do-while` 而不是 `while(n>0)`，保证至少计 1 位。
4. `main` 根据 len>1 决定打印 `digits` 还是 `digit`，函数不打印。
5. 自测：1234567890→10；5→1；100000000000→12。

**易错点：** 参数类型写成 `int` 与接口不符（裁判程序原型是 `long long`），且大数会溢出；用 `while(n>0)` 且 len 初值 0 时个位数会返回 0。


## 参考代码

```c
/* 求非负整数 n 的十进制位数
 * 用 do-while 而非 while：n = 0 也要算 1 位，循环体至少执行一次。
 * 每除一次 10 就丢掉最低位，除到 0 为止，循环次数就是位数 */
int getDigit(long long n)
{
    int len = 0;
    do {
        len++;
        n /= 10;                        /* 丢掉最低一位 */
    } while (n > 0);                    /* 循环结束条件：各位都除完了 */
    return len;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
