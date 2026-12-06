# 6-2 实验5_3_设计函数getDays

> **题集**：计算导论与程序设计2026习题集 ｜ **类型**：函数题 ｜ **分值**：100  ｜ **我的状态**：✅ 已通过  
> **链接**：https://pintia.cn/problem-sets/2102396968989679616/exam/problems/type/6?problemSetProblemId=2102396969111314433

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 100 | 400 ms | 64 MB | 16 KB | 20 个 | 64 / 151 |

> 出题单位：北京邮电大学

## 题目

设计函数int getDays(int year,int month)，根据给定的年year和月份month,计算该月的天数并返回。
提示：注意闰年的判断。

输入与输出要求：
输入两个整数y,m，即年份与月份。输出该年内该月的天数，占一行。
测试用例保证输入合法。

### 函数接口定义：
```c++
函数原型如下：
int getDays(int year,int month);
```

其中 `year` 和 `month` 都是用户传入的参数，分别代表年份和月份。函数须返回该月的天数。

### 裁判测试程序样例：
```c++
函数被调用的例子如下：
#include<stdio.h>

int	getDays(int,int) ;

int main()
{
	int	year, month ;
	
	scanf("%d%d",&year,&month);
	printf("There are %d days in month %d year %d.",getDays(year,month), month, year) ;

	return 0 ;	
}

/* 请在这里填写答案 */
```

### 输入样例：

```
1995 7

```

### 输出样例：

```
There are 31 days in month 7 year 1995.

```

<!-- KP-APPEND START -->
## 知识点

- **D1 函数设计与参数传递** — 函数定义、返回值、值传递、数组作参数
  - 复习笔记：[§5.2 函数的定义和调用](/c/notes/ch05#52-函数的定义和调用), [§5.3 函数的参数传递](/c/notes/ch05#53-函数的参数传递)

- **（涉及）B1 if-else / switch 分支** — 单分支、双分支、多分支、嵌套与条件判断
  - 复习笔记：[§4.2 选择结构](/c/notes/ch04#42-选择结构)


## 解题思路

1. 函数 `int getDays(int year,int month)` 用 `switch(month)` 分支：1、3、5、7、8、10、12 月返回 31；4、6、9、11 月返回 30。
2. 2 月单独处理：闰年返回 29，平年返回 28。闰年条件 `(year%4==0 && year%100!=0) || year%400==0`。
3. `default` 返回 0（题面保证输入合法，不会走到）。
4. 输出 `There are %d days in month %d year %d.` 由 `main` 完成，函数只返回天数。
5. 自测：1995 7→31；2000 2→29（被 400 整除）；1900 2→28（被 100 整除但不被 400 整除）；2024 2→29。

**易错点：** 闰年条件要同时包含"被 4 整除且不被 100 整除"和"被 400 整除"两种情况，漏掉 `%400` 会把 2000 年判成平年；`switch` 每个分支别忘 `break`，否则会顺延落到下一分支。


## 参考代码

```c
/* 求某年某月的天数：大月 31 天、小月 30 天，2 月按闰年规则取 28 或 29 天。
 * 闰年判据：能被 4 整除但不能被 100 整除，或者能被 400 整除。 */
int getDays(int year, int month)
{
    int days;
    switch (month) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            days = 31;                  /* 大月：1、3、5、7、8、10、12 */
            break;
        case 4: case 6: case 9: case 11:
            days = 30;                  /* 小月 */
            break;
        case 2:
            /* 注意运算符优先级：&& 高于 ||，先判“整百年之外能被 4 整除” */
            if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0)
                days = 29;              /* 闰年 2 月 */
            else
                days = 28;
            break;
        default:
            days = 0;                   /* 月份非法时返回 0，由调用方判断 */
    }
    return days;
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
