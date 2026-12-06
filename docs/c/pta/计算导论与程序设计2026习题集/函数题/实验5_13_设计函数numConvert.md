# 实验5_13_设计函数numConvert

> **题集**：计算导论与程序设计2026习题集 ｜ **类型**：函数题 ｜ **分值**：100  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/2102396968989679616/exam/problems/type/6?problemSetProblemId=2102396969115508753

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 100 | 400 ms | 64 MB | 16 KB | 20 个 | 7 / 11 |

> 出题单位：北京邮电大学

## 题目

设计函数int numConvert(int number,int n,int m)，用于将n进制的数number转化为m进制的数并返回，其中2<=n<=10，2<=m<=10。
例如将二进制数110转化为三进制时，即调用numConvert(110,2, 3)，函数返回值为20。

测试用例保证输入及返回值都在int型变量范围内。

输入与输出要求：
输入三个正整数number、n和m，三个整数的意义如题目叙述。输出转化后的结果。

### 函数接口定义：
```c++
int numConvert(int number,int n,int m);
```

其中 `number`、`n` 和 `m` 都是用户传入的参数，含义如题面所述。函数的返回值为转换后的结果。

### 裁判测试程序样例：
```c++
#include <stdio.h>

//将n进制转换为m进制 
int numConvert(int,int,int) ; 

int main()
{
	int		number , m , n ;
	
	scanf("%d%d%d",&number,&n,&m);

	printf("%d\n",numConvert(number,n,m));
	return 0 ;
}

/* 请在这里填写答案 */
```

### 输入样例一：

```
110 2 3

```

### 输出样例一：

```
20

```

### 输入样例二：

```
666666 9 10

```

### 输出样例二：

```
398580

```

<!-- KP-APPEND START -->
## 知识点

- **D1 函数设计与参数传递** — 函数定义、返回值、值传递、数组作参数
  - 复习笔记：[§5.2 函数的定义和调用](/c/notes/ch05#52-函数的定义和调用), [§5.3 函数的参数传递](/c/notes/ch05#53-函数的参数传递)

- **（涉及）C5 数位处理与进制转换** — 拆位 / %、反转、回文、n 进制 ↔ 十进制
  - 复习笔记：[§3.4.2 算术运算符](/c/notes/ch03#342-算术运算符)


## 解题思路

1. 函数 `int numConvert(int number,int n,int m)` 分两步：先把 n 进制的 number 转成十进制 dec，再把 dec 转成 m 进制的结果。
2. 第一步：`dec=0, base=1`，`while(number>0)`：`dec += number%10 * base; base *= n; number /= 10;`——从最低位起按位权 1, n, n², … 累加。
3. 第二步：`result=0, pos=1`，`while(dec>0)`：`result += dec%m * pos; pos *= 10; dec /= m;`——对 m 反复取余得到 m 进制从低到高的各位，再按十进制位"拼"成整数。
4. 返回 result；number 为 0 时两轮都不执行，返回 0。
5. 自测：110 2 3→20（110₂=6=20₃）；666666 9 10→398580；255 10 2→11111111；1010 2 10→10。

**易错点：** 两步进制别混：第一步位权乘 n、第二步位权乘 10（m 进制的每一位用一个十进制位存储）；两步顺序不能颠倒。


## 参考代码

```c
/* 进制转换：把 n 进制的数 number 转成 m 进制数
 * number 用十进制整数“按位装着” n 进制数码（如 n=2 时 1011 表示二进制 1011），
 * 返回值同样用十进制整数表示 m 进制的结果。 */
int numConvert(int number, int n, int m)
{
    int dec = 0, base = 1;      /* dec 为累计的十进制值，base 为当前位权 n^k */
    int result = 0, pos = 1;    /* result 为 m 进制结果，pos 为位权 m^k */

    /* 第一遍：n 进制 → 十进制，从最低位逐位取数码乘位权 */
    while (number > 0) {
        dec += number % 10 * base;
        base *= n;
        number /= 10;
    }

    /* 第二遍：十进制 → m 进制，余数由低到高依次摆进 result 的十进制的各位 */
    while (dec > 0) {
        result += dec % m * pos;
        pos *= 10;
        dec /= m;
    }
    return result;
}
```


> ✅ 参考代码已用 2 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
