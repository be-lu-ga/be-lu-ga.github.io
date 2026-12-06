# 6-27 实验9_7_设计函数int getVowel(char str[],char vowel[]);

> **题集**：计算导论与程序设计2026习题集 ｜ **类型**：函数题 ｜ **分值**：100  ｜ **我的状态**：未提交  
> **链接**：https://pintia.cn/problem-sets/2102396968989679616/exam/problems/type/6?problemSetProblemId=2102396969115508741

| 分值 | 时间限制 | 内存限制 | 代码长度限制 | 测试点 | 全站通过 / 提交 |
|---|---|---|---|---|---|
| 100 | 400 ms | 64 MB | 16 KB | 10 个 | 11 / 23 |

> 出题单位：北京邮电大学

## 题目

设计函数int getVowel(char str[],char vowel[])，将只包含小写字母的字符串str中的元音字母“a”“e”“i”“o”“u”复制到字符数组vowel，并返回字符串vowel的长度。

### 函数接口定义：
```c++
函数原型如下：
int getVowel(char str[],char vowel[]);
```

其中 `str` 和 `vowel` 都是用户传入的参数。 `str` 为原始字符串； `vowel` 为元音字母字符串。函数的返回值为 `vowel` 的长度。

### 裁判测试程序样例：
```c++
函数被调用进行测试的例子如下：
#include <stdio.h>
#include<stdio.h>

//将只包含小写字母的字符串str中的元音字母复制到字符数组vowel,并返回元音字符的个数。
int getVowel(char str[],char vowel[]);
 
int main()
{
	char	vowel[101] , str[101];//每个数组都至少要101个字节 
	int		len ;
	
	scanf("%s",str);	//读入字符串 
	len = getVowel(str,vowel);	//复制 
	if ( len > 0 ) printf("%d %s\n", len , vowel);	//输出复制后结果 
	else printf("%d\n", len);//仅输出长度 
	
	return 0;	
}

/* 请在这里填写答案 */
```

### 输入样例：

```
abcdefghiijklmn

```

### 输出样例：

```
4 aeii

```

<!-- KP-APPEND START -->
## 知识点

- **G2 字符串处理与指针遍历** — 复制、删除、查找子串、反向打印、字符串排序
  - 复习笔记：[§4.6 字符数组和字符串](/c/notes/ch04#46-字符数组和字符串), [§6.3 指针与字符串](/c/notes/ch06#63-指针与字符串)


## 解题思路

1. 用下标 `i` 遍历 `str` 到 `\0`，用 `len` 记录已复制的元音个数（初始 0）。
2. 若 `str[i]` 是 'a','e','i','o','u' 之一，则 `vowel[len++] = str[i]`。
3. 遍历结束后补 `vowel[len] = '\0'`，返回 `len`。
4. `main` 在 `len>0` 时按 `%d %s` 输出，否则只输出长度。
**易错点：**一定要在末尾加 `\0`，否则 `main` 用 `%s` 打印会越界；没有元音时也要保证 `vowel[0]='\0'` 并返回 0。


## 参考代码

```c
/* 取出字符串里的小写元音：顺序扫描 str，把 a/e/i/o/u 依次写入 vowel，
 * 末尾补 '\0'，返回元音个数；str 本身不被修改 */
int getVowel(char str[], char vowel[])
{
	int len = 0;  /* len 既是已收集个数，也是 vowel 的写入下标 */
	int i;

	for ( i = 0; str[i] != '\0'; i++ ) {            /* 以结束符 '\0' 作为循环边界 */
		/* 只认小写元音，大写字母与其它字符一律跳过 */
		if ( str[i]=='a' || str[i]=='e' || str[i]=='i' || str[i]=='o' || str[i]=='u' ) {
			vowel[len] = str[i];
			len++;
		}
	}
	vowel[len] = '\0';  /* 手动补串尾，使 vowel 成为合法字符串 */
	return len;  /* 返回元音个数 */
}
```


> ✅ 参考代码已用 1 个样例本地验证通过（gcc -std=c99）。

<!-- KP-APPEND END -->
