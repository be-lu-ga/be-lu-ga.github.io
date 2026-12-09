---
type: note
domain: learn
description: 用 CMake、VSCode 与 arm-none-eabi-gcc 搭 STM32 工程，讲清从源码到烧录的每个工具环节。
related:
  - /rc-embedded/examples/cmake-template
  - /stm32/guides/clion-cubemx
---

# 开发环境搭建

> 来源：北京邮电大学机器人队 2026—2027 学年第一学期招新培训（嵌入式组）· 专题《基于 CMake+VSCode 的 STM32 开发环境构建》，2026.11.18，共 5 页幻灯片。
> 配套视频：[B 站 BV1T5sh6hEdQ](https://www.bilibili.com/video/BV1T5sh6hEdQ/)
> 本章回答一个问题：**从 C 源码到单片机里跑的程序，中间隔着哪些工具？**

## C 语言与编译器（Slide 2）

C 语言是一种高级语言。高级语言的显著特点是**独立于机器**，即一份代码经过不同的编译器（compiler）编译后，能得到适用于不同机器平台的程序。

例如，经典的"hello world"程序：

- 在 Windows 系统下会被编译为 .exe 文件；
- 在 Linux 系统下会被编译为 Linux 平台上的可执行文件。

校内 C 语言课程中常用的编译器为 gcc，用于为 x86/ARM 主机生成程序。

## 多文件工程（Slide 3）

在复杂项目中，将代码拆分为多个源文件是很常见的。

假设你有两个 C 源文件 main.c 和 function.c，想将它们构建成一个 .exe 文件，需要：

先构建出 .o 文件（编译）：

```bash
gcc -c main.c -o main.o
gcc -c function.c -o function.o
```

再将所有 .o 文件链接为一个可执行文件（链接）：

```bash
gcc main.o function.o -o program
```

最终你得到了 program.exe。

构建 .exe 的过程很麻烦，而且如果你某天对其中某个 .c 文件的内容进行了修改，这些命令又需要重新再敲一遍。

## 批量构建：从 .bat 到 Makefile（Slide 4）

你想出一个办法：将上述命令写进一个 .bat 文件（Windows 批处理文件）中，每次修改后重新构建只需要双击 .bat 文件就可以。

事实上，已经有人想到了这个办法，并将这个过程规范化为了一种叫做 **make** 的工具。使用 make 工具时，我们需要写一个名为 **Makefile** 的文件，表述编译与链接的规则（编译哪些文件、如何编译、如何链接等等）。然后我们直接使用 make 命令，make 工具就会自动解析 Makefile 并生成最终的可执行文件。

尽管这比手动敲编译命令要方便得多，但是这仍然存在不足：

- 文件多的时候，Makefile 也没那么好写；
- **可移植性不佳**：不同的平台诞生了不同的 make 工具，某个平台可用的 Makefile 在另一平台就用不了了。

## 批量构建：CMake（Slide 5）

最终，有人发明了 **CMake** 工具，它能够使用较简洁的方式表示编译与链接的规则，并根据不同的平台自动生成供 make 工具解析的 Makefile。

::: tip 三层工具链总结
- **编译器**（gcc / arm-none-eabi-gcc）：将 C 语言代码变成二进制程序；
- **make 工具**（make、ninja）：根据 makefile，指挥编译器编译许多的 C 语言代码文件；
- **CMake**：自动生成 makefile。
:::

## 在本队例程中的落地

本培训的全部例程都用 **CMake + ninja + arm-none-eabi-gcc** 组织（工程根目录的 `CMakeLists.txt` / `CMakePresets.json` / `cmake/` 目录由 CubeMX 生成）：

- 构建产物在 `build/Debug/` 下，最终可烧录的是 `.elf` 文件；
- 烧录用工程根目录的 `flash.bat`，其内容（以 [cmake_template](../examples/cmake-template.md) 为例）：

```bash
openocd -f interface/stlink-v2.cfg -f target/stm32f1x.cfg -c "program build/Debug/cmake_template.elf verify reset exit"
```

即用 OpenOCD 通过 ST-Link（V2）完成「写入 + 校验 + 复位运行」。若用的是 DAP-Link，需把 `interface/stlink-v2.cfg` 换成 `interface/cmsis-dap.cfg`（复制工程开工前先跑 `clean.bat` 清掉旧编译中间文件）。

::: warning 站长补充
本站 [STM32 教程](/stm32/guides/clion-cubemx) 有一篇《CLion + STM32CubeMX》指南，与本专题的 VSCode + CMake 路线二选一即可，工具链概念（编译器 / 构建器 / 生成器三层）完全一致。
:::
