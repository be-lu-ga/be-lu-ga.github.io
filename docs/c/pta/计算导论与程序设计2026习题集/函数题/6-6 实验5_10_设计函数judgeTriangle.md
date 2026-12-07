# 6-6 实验5_10_设计函数judgeTriangle

> **题集**：计算导论与程序设计2026习题集 ｜ **类型**：函数题 ｜ **分值**：100  ｜ **我的状态**：✅ 已通过  
> **链接**：https://pintia.cn/problem-sets/2102396968989679616/exam/problems/type/6?problemSetProblemId=2102396969111314437

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 100 | 400 ms | 64 MB | 16 KB | 20 个 | 46 / 147 |

> 出题单位：北京邮电大学

## 题目

设计函数int judgeTriangle(int a,int b,int c)，判断a、b、c三边是否能构成三角形，如果能，那么进一步判断是属于哪种三角形（等边、等腰、直角、不规则三角形）。这里的a、b、c没有顺序之分。
当a、b、c三边不能构成三角形时，返回-1；当a、b、c三边构成不规则三角形时，返回0；当a、b、c三边构成直角三角形时，返回1；当a、b、c三边构成等腰三角形时，返回2；当a、b、c三边构成等边三角形时，返回3。

输入与输出要求：
输入三个正整数a、b、c，分别代表三角形的三边，输出判断结果。当无法构成三角形时输出“It is not a triangle.”；当构成不规则三角形时输出“It is a scalenous triangle.”；当构成直角三角形时输出“It is a right-angled triangle.”；当构成等腰三角形时输出“It is an isosceles triangle.”；当构成等边三角形时输出“It is a equilateral triangle.”。

### 函数接口定义：
```c++
函数原型如下：
int judgeTriangle(int a,int b,int c);
```

其中 `a` 、`b`和 `c` 都是用户传入的参数。运算中所有整数均不超过`int`范围。函数须按题目要求返回相应的值。

### 裁判测试程序样例：
```c++
函数被调用的例子如下：
#include<stdio.h>

int judgeTriangle(int,int,int) ; 

int main()
{
	int		a, b, c ;	

	scanf("%d%d%d",&a,&b,&c);
	
	switch(judgeTriangle(a,b,c))
	{
		case	-1	:	printf("It is not a triangle.\n") ;	break ;
		case	0	:	printf("It is a scalenous triangle.\n") ;	break ;
		case	1	:	printf("It is a right-angled triangle.\n") ;	break ;
		case	2	:	printf("It is an isosceles triangle.\n") ;	break ;
		case	3	:	printf("It is a equilateral triangle.\n") ;	break ;
	}
	
	return 0;
}

/* 请在这里填写答案 */
```

### 输入样例：

```
13 5 12

```

### 输出样例：

```
It is a right-angled triangle.

```

<!-- KP-APPEND START -->
## 知识点

- **D1 函数设计与参数传递** — 函数定义、返回值、值传递、数组作参数
  - 复习笔记：[§5.2 函数的定义和调用](/c/notes/ch05#52-函数的定义和调用), [§5.3 函数的参数传递](/c/notes/ch05#53-函数的参数传递)

- **（涉及）B1 if-else / switch 分支** — 单分支、双分支、多分支、嵌套与条件判断
  - 复习笔记：[§4.2 选择结构](/c/notes/ch04#42-选择结构)


## 解题思路

1. 先判断能否构成三角形：任意两边之和必须严格大于第三边，若 `a+b<=c || a+c<=b || b+c<=a` 返回 -1。
2. 构成三角形后按优先级判断：三边全相等返回 3（等边）——必须放在等腰之前，因为等边也满足"两边相等"。
3. 再判断直角：`a*a+b*b==c*c || a*a+c*c==b*b || b*b+c*c==a*a`，成立返回 1（整数边不存在等腰直角三角形，所以与下一步顺序无关）。
4. 再判断等腰：`a==b || b==c || a==c` 返回 2；否则返回 0（不规则）。
5. 输出语句由 `main` 的 `switch` 完成，函数只返回 -1/0/1/2/3。

**易错点：** 三角形条件要用严格大于（`1 2 3` 这类 `a+b==c` 不是三角形）；等边要先于等腰判断，否则 `5 5 5` 会返回 2。


## 参考代码

```c
/* 判断三角形的类型（函数题，只需提交函数本身）
 * 返回值约定：-1 不能构成三角形；3 等边；1 直角三角形；2 等腰；0 普通三角形。
 * 判断顺序很重要：先排除非法三边，再判等边，再判直角，
 * 最后才判等腰——这样"等腰直角三角形"会先被直角分支拦下，返回 1。 */
int judgeTriangle(int a, int b, int c)
{
    if (a + b <= c || a + c <= b || b + c <= a)   /* 两边之和必须严格大于第三边 */
        return -1;
    if (a == b && b == c)
        return 3;
    if (a * a + b * b == c * c || a * a + c * c == b * b || b * b + c * c == a * a)
        return 1;                                 /* 三边都可能做斜边，逐一验证勾股定理 */
    if (a == b || b == c || a == c)
        return 2;
    return 0;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
