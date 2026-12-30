---
type: cheatsheet
domain: learn
description: 字符串与内存函数的原型、行为、返回值与常见陷阱速查。
---

# string.h 常用字符串函数（详解）

这些函数都要求字符串以 `'\0'` 结尾，目标数组必须**足够大**，编译器不会帮你检查越界。

## 函数一览

| 函数 | 类别 | 原型 | 功能 | 例 |
| --- | --- | --- | --- | --- |
| `strcpy` | 复制 | `char *strcpy(char *dst, const char *src)` | 把 src 整个复制到 dst，连同结尾的 `'\0'` | `char a[20];`<br>`strcpy(a, "China");` |
| `strncpy` | 限长复制 | `char *strncpy(char *dst, const char *src, size_t n)` | 最多复制 src 的前 n 个字符 | `strncpy(a, "China", 2);` |
| `strcat` | 拼接 | `char *strcat(char *dst, const char *src)` | 把 src 接到 dst 末尾，结果仍以 `'\0'` 结尾 | `char a[40] = "People's Republic of ";`<br>`strcat(a, "China");` |
| `strcmp` | 比较 | `int strcmp(const char *s1, const char *s2)` | 按 ASCII 逐字符比较，返回 0 / 正数 / 负数 | `strcmp("abc", "abd") < 0`<br>`strcmp("abc", "abc") == 0` |
| `strlen` | 测长 | `size_t strlen(const char *s)` | 返回字符串实际长度，不含结尾的 `'\0'` | `strlen("China") == 5` |
| `strlwr` / `strupr` | 大小写 | `char *strlwr(char *s)`<br>`char *strupr(char *s)` | 把字符串就地转小写 / 转大写 | `strlwr("ABC") → "abc"` |

## 易错提醒

- **`strcpy`**：dst 空间必须能装下 src 的全部字符加一个 `'\0'`。dst 必须是数组名（可写的地址），不能写字符串常量。
- **`strncpy`**：只复制 n 个字符，比 `strcpy` 安全。但 src 长度 ≥ n 时不会自动补 `'\0'`，用完最好手动补 `a[n] = '\0'`。
- **`strcat`**：dst 必须已经有 `'\0'`，且剩余空间要够装 src。拼接结果的长度是 `strlen(dst) + strlen(src)`，别按 `strlen(src)` 算空间。
- **`strcmp`**：相等返回 0，s1 大返回正数，s1 小返回负数。具体数值不一定是 ±1，别拿它的结果和 1 比较。
- **`strlen`**：返回类型是 `size_t`（无符号），拿去和负数比较会出现意外结果。数组空间要按 `strlen + 1` 来开。
- **`strlwr` / `strupr`**：⚠ 这两个不是标准 C 函数，只有微软环境（VC / Turbo C）提供。GCC / Linux 下编译不过，要改用 `tolower` / `toupper` 逐字符转换。

## 演示示例

设 `A = "Hello"`、`B = "World"`，`n = 3`：

| 调用 | 结果 | 说明 |
| --- | --- | --- |
| `strcpy(A, B)` | `World` | A 被整体覆盖成 B |
| `strncpy(A, B, 3)` | `Wor` | 取 B 的前 3 个字符；源串长于 n 时不补 `'\0'` |
| `strcat(A, B)` | `HelloWorld` | 长度 10 = `strlen(A) + strlen(B)` |
| `strcmp(A, B)` | 负数 | `'H'`(72) < `'W'`(87)，A 排在 B 之前 |
| `strlen(A)` | 5 | 不含 `'\0'`，存下需 6 字节 |
| `strlwr(A)` | `hello` | 非标准 C，GCC 下编译不过 |

## 三条速记

1. **长度不含 `'\0'`**：`strlen("China")` 得 **5**，但存下它需要 **6** 个字节。数组开小了必炸。
2. **`strcmp` 不看等号看正负**：相等返回 **0**，前者大返回**正数**，前者小返回**负数**。别用 `if (strcmp(a,b))` 判相等。
3. **目标必须是数组名**：`strcpy` 第一个参数要能写入，**不能是字符串常量**，也不能加 `&`。

## 五个最容易踩的坑

1. **用 `=` 赋值字符串** —— `char s[20]; s = "abc";` 编译不过，数组名不是可修改的左值。必须用 `strcpy`。
2. **用 `==` 比较字符串** —— `if (s1 == s2)` 比的是两个地址，几乎永远不成立。必须用 `strcmp(s1, s2) == 0`。
3. **`strcpy` 目标空间不够** —— `char s[5]; strcpy(s, "Hello");` 需要 6 字节（含 `'\0'`），只给 5 字节就会写坏相邻内存，可能当场没事、后面莫名崩溃。
4. **`strncpy` 不一定补 `'\0'`** —— 源串长度 ≥ n 时，复制完 n 个字符后**不会**加终止符，后面的输出会接着读到垃圾。安全的做法是显式补 `dst[n] = '\0';`。
5. **`strlwr` / `strupr` 不是标准 C** —— 这两个是微软扩展（Turbo C / VC 时代留下的），**标准 C 和 GCC 里根本没有**。跨平台要用 `tolower` / `toupper` 逐个字符转（在 `<ctype.h>`）。
