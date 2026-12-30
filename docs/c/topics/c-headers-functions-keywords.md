---
type: cheatsheet
domain: learn
description: C 语言常用头文件、标准库函数、关键字与预处理指令速查，附高频易错点。
tags: [C语言, 头文件, 标准库函数, 关键字, 速查]
status: growing
created: 2026-12-30
updated: 2026-12-30
related:
  - /c/topics/format-spec
  - /c/topics/math-func
  - /c/topics/string-func
  - /knowledge/topics/c-syntax-to-pointers
  - /c/notes/ch03
---

# C 语言常用头文件、函数与关键字速查

> 一句话：**头文件管「声明从哪来」，函数管「事怎么做」，关键字管「代码什么意思」**。写代码先 `#include`，查函数看原型和返回值，写声明先想清楚类型与存储期。

## 一、常用头文件

| 头文件 | 归类 | 里面的代表声明 | 使用提示 |
| --- | --- | --- | --- |
| `<stdio.h>` | 标准输入输出 | `printf` `scanf` `getchar` `fgets` `fopen` `fclose` `fread` `fwrite` | 控制台与文件；`FILE` 类型在这里定义 |
| `<stdlib.h>` | 通用工具 | `malloc` `free` `calloc` `realloc` `exit` `atoi` `abs` `rand` `srand` `qsort` | 堆内存、退出、类型转换、随机数、排序 |
| `<string.h>` | 字符串与内存 | `strlen` `strcpy` `strncpy` `strcat` `strcmp` `strchr` `strstr` `memcpy` `memmove` `memset` | 字符串以 `'\0'` 结尾；空间和长度要自己保证 |
| `<math.h>` | 数学 | `sqrt` `pow` `fabs` `fmod` `sin` `cos` `log` `exp` `ceil` `floor` | 绝大多数参数与返回值是 `double` |
| `<ctype.h>` | 字符分类 | `isdigit` `isalpha` `isalnum` `isspace` `toupper` `tolower` | 参数传 `(unsigned char)` 或 `EOF` |
| `<stdbool.h>` | 布尔 | `bool` `true` `false` | C99 起；C23 前 `bool` 是宏，展开为 `_Bool` |
| `<stdint.h>` | 定宽整数 | `int8_t` `uint8_t` `int16_t` `uint16_t` `int32_t` `uint32_t` `int64_t` `uint64_t` | 嵌入式与通信协议常用，位宽明确 |
| `<stddef.h>` | 标准定义 | `size_t` `ptrdiff_t` `NULL` `offsetof` | `sizeof` 的结果类型是 `size_t` |
| `<limits.h>` | 整数范围 | `INT_MAX` `INT_MIN` `UINT_MAX` `CHAR_BIT` `LONG_MAX` | 查某整数类型能表示的范围 |
| `<float.h>` | 浮点范围 | `FLT_MAX` `DBL_MAX` `DBL_EPSILON` `FLT_DIG` `DBL_DIG` | 查浮点最大值与有效位数 |
| `<time.h>` | 时间 | `time` `clock` `difftime` `strftime` | `clock()` 除以 `CLOCKS_PER_SEC` 得秒 |
| `<assert.h>` | 断言 | `assert(表达式)` | 调试期检查；定义 `NDEBUG` 后失效 |
| `<errno.h>` | 错误码 | `errno` `EDOM` `ERANGE` `EINVAL` | 库函数失败后查 `errno`，配合 `perror`（在 `<stdio.h>`） |
| `<stdarg.h>` | 可变参数 | `va_list` `va_start` `va_arg` `va_end` | 写可变参数函数用，至少要有一个命名形参 |
| `<inttypes.h>` | 定宽整数打印 | `PRId32` `PRIu32` `PRIx64` `SCNd32` | 配合 `stdint.h` 的整数类型做 `printf` / `scanf` |

::: tip 两个容易误解的头文件
`<stdbool.h>` 和 `<stdint.h>` 都是 **C99 标准头文件**。`stdint.h` 中的定宽类型在支持对应位宽的平台上才有定义（常见 PC 与 ARM MCU 都有）；工程里 `uint8_t`、`uint16_t`、`uint32_t` 比 `unsigned int` 更清楚。`NULL`、`size_t` 也会被 `<stdio.h>`、`<stdlib.h>`、`<string.h>` 顺带提供。
:::

## 二、常用函数（按头文件分组）

### 1. 输入输出 · `<stdio.h>`

| 函数 | 作用 | 要点 |
| --- | --- | --- |
| `int printf(const char *fmt, ...)` | 格式化输出到标准输出 | 返回输出字符数；`double` 输出用 `%f` |
| `int scanf(const char *fmt, ...)` | 格式化输入 | 普通变量前必须 `&`（数组名/指针除外）；读 `double` 必须 `%lf`；返回成功读入项数 |
| `int getchar(void)`<br>`int putchar(int c)` | 读写单个字符 | `getchar` 返回 `int`，要用 `int` 接住才能判断 `EOF` |
| `char *fgets(char *s, int n, FILE *fp)`<br>`int puts(const char *s)` | 读一行 / 输出字符串 | `fgets` 最多读 `n-1` 个字符并补 `'\0'`；`puts` 自动追加换行 |
| `FILE *fopen(const char *path, const char *mode)`<br>`int fclose(FILE *fp)` | 打开 / 关闭文件 | 模式有 `"r"` `"w"` `"a"` `"rb"` `"wb"`；打开失败返回 `NULL`，用完必须 `fclose` |
| `size_t fread(void *buf, size_t size, size_t n, FILE *fp)`<br>`size_t fwrite(const void *buf, size_t size, size_t n, FILE *fp)` | 二进制块读写 | 返回实际读/写的元素个数，调用后要和期望值核对 |
| `int fprintf(FILE *fp, const char *fmt, ...)`<br>`int fscanf(FILE *fp, const char *fmt, ...)` | 文件版格式化读写 | 比 `printf` / `scanf` 多一个 `FILE *` 参数 |
| `int snprintf(char *buf, size_t n, const char *fmt, ...)` | 有界格式化到字符串 | 最多写 `n-1` 个字符并补 `'\0'`，比 `sprintf` 安全 |
| `void perror(const char *prefix)` | 打印 `errno` 对应的错误信息 | 输出到 `stderr`，失败后立即调用才有意义 |

### 2. 字符串与内存 · `<string.h>`

| 函数 | 作用 | 要点 |
| --- | --- | --- |
| `size_t strlen(const char *s)` | 字符串长度 | 不算结尾 `'\0'`；数组空间要按 `strlen + 1` 开 |
| `char *strcpy(char *dst, const char *src)`<br>`char *strncpy(char *dst, const char *src, size_t n)` | 复制字符串 | `strcpy` 连 `'\0'` 一起复制，dst 必须够大；`strncpy` 在 `strlen(src) >= n` 时**不会补 `'\0'`** |
| `char *strcat(char *dst, const char *src)`<br>`char *strncat(char *dst, const char *src, size_t n)` | 拼接字符串 | dst 必须已以 `'\0'` 结尾且剩余空间够用 |
| `int strcmp(const char *s1, const char *s2)`<br>`int strncmp(const char *s1, const char *s2, size_t n)` | 比较字符串 | 相等返回 `0`；只保证正/负号，不要和 `1` 比较 |
| `char *strchr(const char *s, int c)`<br>`char *strstr(const char *haystack, const char *needle)` | 查字符 / 查子串 | 找到返回指针，找不到返回 `NULL` |
| `void *memcpy(void *dst, const void *src, size_t n)`<br>`void *memmove(void *dst, const void *src, size_t n)` | 内存块复制 | `memcpy` 不允许源目标重叠；会重叠就用 `memmove` |
| `void *memset(void *s, int c, size_t n)`<br>`int memcmp(const void *s1, const void *s2, size_t n)` | 按字节填充 / 比较 | `memset` 按**字节**填 `(unsigned char)c`；`memset(p, 1, n)` 不是把整数设成 1 |

::: tip 更细的原型与例子
字符串函数的逐条原型与演示示例见[字符串函数（详解）](/c/topics/string-func)，数学函数的试算参考值与易错点见[数学函数（详解）](/c/topics/math-func)，格式符见[格式说明符](/c/topics/format-spec)。
:::

### 3. 内存管理与通用工具 · `<stdlib.h>`

| 函数 | 作用 | 要点 |
| --- | --- | --- |
| `void *malloc(size_t size)`<br>`void *calloc(size_t nmemb, size_t size)` | 分配堆内存 | `malloc` 不初始化，`calloc` 清零；返回值可能为 `NULL`，必须检查 |
| `void *realloc(void *ptr, size_t size)` | 调整已分配块大小 | 可能搬移内存，用临时指针接返回值；失败时原指针仍有效 |
| `void free(void *ptr)` | 释放堆内存 | 每块 `malloc`/`calloc`/`realloc` 对应一次 `free`；`free(NULL)` 合法，重复释放是未定义行为 |
| `void exit(int status)` | 结束程序 | 刷新 stdio 缓冲区并执行 `atexit` 注册的函数；`EXIT_SUCCESS` / `EXIT_FAILURE` |
| `int atoi(const char *s)`<br>`double atof(const char *s)` | 字符串转整数 / 浮点 | 不报错，非法输入返回 0；需要检测错误用 `strtol` |
| `long strtol(const char *s, char **endptr, int base)` | 字符串转长整数（可检错） | `endptr` 检查是否读完，`base` 可取 2–36 或 0（自动识别） |
| `int abs(int x)`<br>`long labs(long x)`<br>`long long llabs(long long x)` | 整数绝对值 | 浮点绝对值用 `<math.h>` 的 `fabs` |
| `int rand(void)`<br>`void srand(unsigned int seed)` | 伪随机数 / 设种子 | 种子只播一次；`rand()` 范围 `0` 到 `RAND_MAX` |
| `void qsort(void *base, size_t nmemb, size_t size, int (*cmp)(const void *, const void *))` | 快速排序 | 比较函数返回 `<0`、`0`、`>0`；注意传元素个数与元素大小 |

### 4. 数学 · `<math.h>`

| 函数 | 作用 | 要点 |
| --- | --- | --- |
| `double sqrt(double x)` | 平方根 | `x >= 0`；负数返回 NaN |
| `double pow(double x, double y)` | 幂 xʸ | 返回 `double`；整数次幂再强转可能少 1 |
| `double fabs(double x)` | 浮点绝对值 | 整数用 `abs`，浮点用 `fabs` |
| `double fmod(double x, double y)` | 浮点取余 | 结果符号随 `x`；整数取余用 `%` |
| `double ceil(double x)`<br>`double floor(double x)`<br>`double round(double x)` | 向上/向下/四舍五入取整 | 返回值仍是 `double` |
| `double sin(double x)`<br>`double cos(double x)`<br>`double tan(double x)` | 三角函数 | 参数单位是**弧度**，不是角度 |
| `double log(double x)`<br>`double log10(double x)`<br>`double exp(double x)` | 自然对数 / 常用对数 / e 的幂 | 底为 e 用 `log`；底为 a 用 `log(x) / log(a)` |

::: warning 链接数学库
Linux / GCC 下编译带 `<math.h>` 的程序常要加 `-lm`，例如 `gcc main.c -o main -lm`；Windows 的 VS / Dev-C++ 一般自动链接。
:::

### 5. 字符分类 · `<ctype.h>`

| 函数组 | 判断 / 转换 | 说明 |
| --- | --- | --- |
| `isdigit` | 十进制数字 `0`–`9` | 返回非零表示真，`0` 表示假 |
| `isalpha` | 字母 | 大小写都算 |
| `isalnum` | 字母或数字 | 等价于 `isalpha` 或 `isdigit` |
| `isspace` | 空白字符 | 空格、`\t`、`\n`、`\r`、`\f`、`\v` |
| `isupper` / `islower` | 大写 / 小写字母 | 返回非零 / 零 |
| `toupper` / `tolower` | 转为大写 / 小写 | 返回转换后的字符（`int`），不是原字符时原样返回 |

::: warning 传参陷阱
`ctype.h` 的函数参数必须是能表示为 `unsigned char` 的值或 `EOF`。如果 `char` 是有符号类型且传入的字节 ≥ 128，直接传会产生未定义行为，稳妥写法是 `isdigit((unsigned char)c)`。
:::

### 6. 时间、断言与错误

| 函数 / 宏 | 头文件 | 用法要点 |
| --- | --- | --- |
| `time_t time(time_t *t)` | `<time.h>` | 返回当前日历时间（秒）；常写 `time(NULL)` |
| `clock_t clock(void)` | `<time.h>` | 返回程序启动后消耗的处理器时钟；秒数 = `clock() / (double)CLOCKS_PER_SEC` |
| `assert(expr)`（宏，无返回值） | `<assert.h>` | 条件为假时打印位置并 `abort()`；发布时定义 `NDEBUG` 可关闭，不要把副作用写进 `assert` |
| `void abort(void)` | `<stdlib.h>` | 立即异常终止程序 |
| `errno` / `EDOM` / `ERANGE` / `EINVAL` | `<errno.h>` | 数学函数定义域错误常置 `EDOM`，数值溢出常置 `ERANGE` |

## 三、关键字

教材常说 **32 个关键字**，这是 C89 口径；C99 新增 5 个、C11 新增 7 个。关键字区分大小写（`Int` 不是关键字），不能用作变量名、函数名。`bool`、`true`、`false` 在 C23 之前由 `<stdbool.h>` 提供宏，不是 C89 关键字。

### C89 的 32 个（按用途分组）

| 类别 | 关键字 | 要点 |
| --- | --- | --- |
| 基本类型 | `char` `short` `int` `long` `float` `double` `signed` `unsigned` `void` | 可组合，如 `unsigned long`、`long long`、`signed char`；`void` 表示无类型/无返回值/无参数 |
| 结构类型 | `struct` `union` `enum` | 成员访问用 `.`，指针访问用 `->` |
| 存储类别与限定 | `auto` `register` `static` `extern` `typedef` `const` `volatile` | `auto` 是默认存储类别，现代 C 很少显式写；`register` 只是建议且变量不能取地址 |
| 尺寸计算 | `sizeof` | 运算符不是函数；结果是 `size_t`（无符号），打印用 `%zu` |
| 控制流 | `if` `else` `switch` `case` `default` `for` `while` `do` `break` `continue` `goto` `return` | `do-while` 末尾必须写分号；`case` 后必须是整型常量表达式 |

### C99 / C11 新增

| 关键字 | 引入标准 | 作用 |
| --- | --- | --- |
| `inline` | C99 | 建议编译器内联展开函数；头文件里常用 `static inline` |
| `restrict` | C99 | 指针限定：承诺该指针是访问所指对象的唯一途径，帮助优化；用错会 UB，不要乱加 |
| `_Bool` | C99 | 布尔类型；`<stdbool.h>` 的 `bool` 在 C23 前就是它 |
| `_Complex` / `_Imaginary` | C99 | 复数类型，日常编程很少用 |
| `_Alignas` / `_Alignof` | C11 | 指定 / 查询对象或类型的对齐要求 |
| `_Atomic` | C11 | 原子类型与原子操作，用于简单并发同步 |
| `_Generic` | C11 | 按表达式类型选择分支，常用来写“泛型”宏 |
| `_Noreturn` | C11 | 声明函数不返回（如 `exit`、`abort` 那类函数） |
| `_Static_assert(expr, msg)` | C11 | 编译期断言，条件为假直接编译失败 |
| `_Thread_local` | C11 | 线程局部存储期，每个线程各有一份 |

### 最常用的关键字要点

1. **`static`**：修饰局部变量 → 静态存储期，只初始化一次，函数返回后值仍保留；修饰全局变量或函数 → 内部链接，只在本文件可见。它是 C 里最常被考“改变了什么”的关键字。
2. **`extern`**：声明外部变量或函数，告诉编译器“定义在别处”，本身不分配空间；跨文件共享全局变量时，在 `.c` 里定义一次，在 `.h` 里用 `extern` 声明。
3. **`const`**：只读限定。`const int *p` 表示不能通过 `p` 改它指向的内容；`int *const p` 表示 `p` 本身不能改指向；`const int *const p` 两者都不能改。C 里 `const` 变量不是编译期常量，不能用于 `case` 标签。
4. **`volatile`**：告诉编译器每次访问都从内存读写，禁止优化掉或缓存到寄存器。用于硬件寄存器、中断与主循环共享的变量、DMA 缓冲区；它**不保证原子性**，也**不保证线程安全**。
5. **`sizeof`**：运算符不是函数。`sizeof(类型)` 或 `sizeof 表达式` 都行；数组名得到整个数组的字节数，但数组作函数参数退化为指针后只得指针大小；除变长数组外，`sizeof` 不会真正求值其操作数。
6. **`typedef`**：给已有类型起别名，不是定义新类型。常见写法 `typedef struct Node { int val; } Node;`，之后可直接写 `Node n;`。
7. **`inline`**：只是给编译器的内联建议，不一定展开；把函数放头文件时用 `static inline` 可以避免多重定义链接错误。
8. **`switch` / `case` / `break` / `continue`**：`switch` 的表达式必须是整型（`char`、`int`、枚举等）；`case` 必须是整型常量表达式；忘了 `break` 会继续执行下一个 `case`（穿透），故意穿透时注释 `/* fall through */`。`break` 跳出最近一层 `switch` 或循环；`continue` 只作用于循环，`for` 会跳到步进表达式，`while` / `do-while` 会跳到条件判断。

### 预处理指令（不是关键字）

预处理指令在编译之前由预处理器处理，不是 C 关键字，但写 C 程序离不开：

| 指令 | 用途 |
| --- | --- |
| `#include <stdio.h>` / `#include "my.h"` | 引入头文件；尖括号查系统目录，引号先查当前文件所在目录 |
| `#define` / `#undef` | 定义 / 取消宏 |
| `#ifdef` `#ifndef` `#if` `#elif` `#else` `#endif` | 条件编译；头文件保护、平台分支都靠它 |
| `#pragma` | 编译器相关指令，如 `#pragma once`（非标准但主流编译器都支持） |
| `#error` | 主动产生编译错误 |

头文件保护的标准写法：

```c
#ifndef MY_HEADER_H
#define MY_HEADER_H

/* 这里放类型、宏和函数声明 */

#endif /* MY_HEADER_H */
```

带参数宏要把参数和整个表达式都加括号，否则容易踩优先级坑：

```c
#define SQUARE(x) ((x) * (x))   /* 正确 */
/* SQUARE(i++) 会把 i 自增两次，慎把带副作用的表达式传给宏 */
```

## 四、高频易错点

**编译与声明**

- 头文件只放**声明**（类型、宏、函数原型、`extern` 变量），函数定义放 `.c`；普通函数或全局变量的定义放进头文件，被多个 `.c` 包含时会报多重定义错误（`static inline` 等除外）。
- 头文件要加保护宏或 `#pragma once`，防止同一翻译单元里重复包含。
- 函数没有参数时写 `int f(void)`，不要写 `int f()`；`()` 在 C 里表示“参数未指定”，不是“无参数”。
- `return 0;` 表示正常结束；`main` 的标准写法是 `int main(void)` 或 `int main(int argc, char *argv[])`。
- 宏展开没有类型检查，参数加括号，别把 `i++` 这类带副作用表达式传进去。

**格式化与输入输出**

- 格式符要对上类型：`int` 用 `%d`，`unsigned` 用 `%u`，`long` 用 `%ld`，`long long` 用 `%lld`，`size_t` 用 `%zu`；`scanf` 读 `double` 必须 `%lf`，`printf` 输出 `double` 用 `%f`（`%lf` 也可）。
- `scanf` 普通变量前要加 `&`；`scanf("%s", buf)` 不限制长度会溢出，应写成 `%99s` 这类带宽度（数组大小 100 时），或改用 `fgets`。
- 不要用 `gets`：它无法限制输入长度，已被 C11 移除，改用 `fgets`。
- `getchar()` 返回 `int`，用 `char` 接会丢 `EOF`（`EOF` 通常为 `-1`）。读取字符前要处理输入缓冲区里残留的换行。

**字符串与内存**

- `char s[] = "abc";` 是数组，占 4 字节（含 `'\0'`），内容可改；`char *s = "abc";` 指向字符串字面量，修改它是未定义行为。
- `strlen(s)` 运行时数到 `'\0'`，不含 `'\0'`；`sizeof(arr)` 是数组总字节数，两者别混。
- `strncpy(dst, src, n)` 只保证最多复制 n 个字符，`strlen(src) >= n` 时不会补 `'\0'`，需要手动补；`strcpy` / `strcat` 的目标空间要按 `长度 + 1` 预留。
- `memcpy` 要求源目标不重叠；会重叠用 `memmove`。`memset(p, 0, size)` 是按字节清零，但 `memset(p, 1, size)` 不是把整数设成 1。
- `malloc` / `calloc` / `realloc` 的返回值要判 `NULL`；`free` 后把指针置 `NULL`；不要 `free` 栈数组、字符串字面量或已经释放的指针。

**运算与库函数**

- `unsigned` 永远大于等于 0：`for (unsigned i = n - 1; i >= 0; i--)` 是死循环；有符号与无符号混合比较会被转换成无符号，负数可能变成巨大正数。
- 整数除法 `/` 会截断小数，负数向零截断；`%` 的两个操作数都必须为整数。
- `pow` 返回 `double`，整数次幂再强转 `int` 可能因浮点误差得到 `1023.9999` 再截成 `1023`；稳妥做法是手写循环或四舍五入。`sqrt` 传负数、`log(0)` 不报错，返回 NaN 或 −inf。
- `abs` 是 `int` 版（在 `<stdlib.h>`），浮点绝对值用 `fabs`（在 `<math.h>`）；三角函数参数是弧度。
- `<stdbool.h>` 的 `bool` / `true` / `false` 在 C23 前是宏；不包含头文件直接用 `bool` 会编译失败。
- `assert` 里不要写有副作用的表达式（如 `assert(fgetc(fp) != EOF)`），定义 `NDEBUG` 后整个表达式不执行。
- `volatile` 只防编译器优化，不防中断/并发竞态；多字节共享数据仍需要临界区或原子保护。

## 五、最小示例

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <ctype.h>
#include <stdbool.h>
#include <stdint.h>

int main(void)
{
    uint8_t age = 18;
    char name[32];

    if (scanf("%31s", name) != 1) {
        return 1;
    }

    bool adult = age >= 18;
    printf("%s: %s, sqrt(age) = %.2f\n",
           name, adult ? "adult" : "minor", sqrt((double)age));

    if (isdigit((unsigned char)name[0])) {
        puts("name starts with a digit");
    }
    return 0;
}
```

## 关联

- [格式说明符](/c/topics/format-spec)
- [数学函数（详解）](/c/topics/math-func)
- [字符串函数（详解）](/c/topics/string-func)
- [C 语言：从语法到指针](/knowledge/topics/c-syntax-to-pointers)
- [C 语言课程总览](/c/)
