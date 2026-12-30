---
type: cheatsheet
domain: learn
description: 常用数学函数的原型、参数、返回值与易错边界速查。
---

# math.h 常用数学函数（详解）

参数与返回值几乎都是 `double`，只有 `abs` 家族吃整数、`rand` 返回 `int`。

::: warning 头文件不是同一个
`abs`、`labs` 的整型版和 `rand`、`srand` 在 `<stdlib.h>`；`fabs`、`sqrt`、`pow`、`exp`、`log`、`log10` 在 `<math.h>`。
:::

## 函数一览

| 函数 | 类别 | 原型 | 功能 | 例 |
| --- | --- | --- | --- | --- |
| `abs` / `fabs` / `labs` | 整 · 浮点 · 长整 | `int abs(int x)`<br>`double fabs(double x)`<br>`long labs(long x)` | 整型 / 浮点 / 长整的绝对值 | `fabs(-5.6) = 5.6` |
| `exp` / `pow` | 指数 · 幂 | `double exp(double x)`<br>`double pow(double x, double y)` | e 的 x 次方 / x 的 y 次方 | `pow(2.0, 3.0) = 8.0` |
| `log` / `log10` | 对数 | `double log(double x)`<br>`double log10(double x)` | 自然对数 ln x / 常用对数 lg x | `log10(100.0) = 2.0` |
| `sqrt` | 开方 | `double sqrt(double x)` | 平方根 | `sqrt(4.0) = 2.0` |
| `rand` / `srand` | 伪随机 | `int rand(void)`<br>`void srand(unsigned seed)` | 产生伪随机数 / 设置随机种子 | 声明在 `<stdlib.h>` |

## 易错提醒

- `abs` / `fabs` / `labs`：`abs` 吃 `int`，`fabs` 吃 `double`。浮点数求绝对值必须用 `fabs`，写 `abs` 会先把小数截成整数再取绝对值。
- `exp` / `pow`：两个参数都必须是 `double`。`exp` 的底固定是 e，换不了。`pow` 返回 `double`，取整数次幂时结果可能差一点（`pow(2.0, 10.0)` 可能是 1023.9999）。
- `log` / `log10`：C 没有以任意数为底的对数函数。底为 a 时用 `log(x) / log(a)` 换算。x 必须大于 0，等于 0 得 −inf。
- `sqrt`：只能传非负数。传负数得到 NaN，不报错、不中断，是最难查的那种错误。
- `rand` / `srand`：`rand` 返回 0 ~ `RAND_MAX` 的整数。不播种的话每次运行序列完全一样，通常配 `srand(time(NULL))` 使用，`time` 需要 `<time.h>`。

## 试算参考值

| 表达式 | 结果 |
| --- | --- |
| `fabs(-5.6)` | 5.6 |
| `sqrt(2.0)` | 1.41421356 |
| `sqrt(4.0)` | 2.0 |
| `pow(2.0, 2.0)` | 4.0 |
| `pow(2.0, 3.0)` | 8.0 |
| `pow(2.0, 10.0)` | 1024.0 |
| `exp(0.0)` | 1.0 |
| `exp(1.0)` | 2.71828183 |
| `log(1.0)` | 0.0 |
| `log(2.0)` | 0.69314718 |
| `log10(2.0)` | 0.30103 |
| `log10(100.0)` | 2.0 |
| `log10(1000.0)` | 3.0 |

## 三条速记

1. **看到小数就用 `fabs`**：整数绝对值 `abs`，浮点绝对值 `fabs`。用混了编译器不吭声，结果是错的。
2. **参数一律写 `.0`**：这些函数收的都是 `double`。写 `pow(2.0, 3.0)`，别写 `pow(2, 3)`。
3. **定义域错了不报错**：`sqrt(-1)` 和 `log(0)` 都返回 NaN 或 −inf，程序照跑，错值一路传下去。

## 四个最容易踩的坑

1. **`abs` 求浮点绝对值** —— `abs` 的参数是 `int`，传 3.7 进去会先被截成 3，函数确实在运算，只是数已经变了。浮点要用 `fabs`。
2. **以为 `rand` 在 `math.h`** —— 它在 `<stdlib.h>`。只写 `math.h` 会报「隐式声明」警告，有时还能跑，所以特别隐蔽。
3. **用 `pow` 算整数次幂再转 `int`** —— `pow` 返回 `double`，`pow(2.0, 10.0)` 可能是 1023.9999，强转 `int` 就变成 1023。稳妥做法是自己写循环乘。
4. **忘了 `srand` 播种** —— 不播种的话，每次运行 `rand` 出来的序列完全一样，看起来像「随机失效」，其实是种子固定。
