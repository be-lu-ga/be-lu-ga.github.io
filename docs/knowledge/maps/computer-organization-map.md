---
type: moc
domain: meta
description: 从数制、类型、内存布局、编译链接到启动、指令执行与外设访问，把 C 程序如何变成机器动作这条链拆成八个环节，并标注每环对应的真实页面。
tags: [MOC, 计算机组成, 程序运行]
status: seedling
related:
  - /knowledge/topics/memory-and-address-space
  - /knowledge/topics/interrupt-and-concurrency
  - /knowledge/topics/communication-and-buffers
  - /knowledge/
  - /projects/nand2tetris
---

# 地图：计算机组成与运行原理

> 一句话：一段 C 代码要经过「表示 → 布局 → 编译 → 链接 → 启动 → 执行 → 访存/外设 → 中断」八步才真正作用于硬件。这张图按这条链组织，而不是按课程章节。

## 1. 全景概览

这张图回答四个问题：

1. 信息和数据在机器里怎么表示、放在哪；
2. 编译器、汇编器、链接器各改写了什么；
3. 上电后 CPU 从哪条指令开始、怎么让程序跑起来；
4. 程序如何通过总线碰触外设，以及中断如何打断这条流水线。

**边界**：只覆盖「单核 MCU + C 语言」这条运行路径；不展开编译器优化算法、CPU 流水线微架构、操作系统内核实现。RTOS 只在「中断 vs 任务切换」处出现。

本地图与[嵌入式系统全景](/knowledge/maps/embedded-systems-map)的分工：全景图回答「学什么、先学什么」，本图回答「一段程序在机器里到底发生了什么」。

## 2. 核心知识主线

按下表顺序读，每一环都建立在前一环之上：

| # | 环节 | 主要页面 | 这一环回答什么 |
| --- | --- | --- | --- |
| 1 | 数制与信息编码 | [第一章 计算机基础](/c/notes/ch01) | 二进制、补码、字符编码；为什么 0xFF 既可能是 255 也可能是 -1 |
| 2 | 数据表示与 C 类型 | [第三章 基本数据类型与运算](/c/notes/ch03)、[结构体、ABI 与寄存器映射](/stm32/v0-foundations/03-struct-abi-registers) | 类型宽度、对齐、结构体布局如何决定内存里的字节排列 |
| 3 | 内存、地址空间与数据布局 | [第六章 指针](/c/notes/ch06)、[嵌入式 C 的内存模型与指针](/stm32/v0-foundations/01-c-memory-model)、[架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock) | 变量在哪、栈/堆/静态区怎么分、4 GB 地址空间如何映射 |
| 4 | 编译、汇编与链接 | [工具链与四步构建](/stm32/v0-foundations/05-toolchain-four-steps)、[链接脚本、启动与 map 体积审计](/stm32/v0-foundations/06-linker-startup-map) | 预处理/编译/汇编/链接各产出什么，符号与段怎么合并 |
| 5 | 启动过程与运行时环境 | [链接脚本、启动与 map 体积审计](/stm32/v0-foundations/06-linker-startup-map) | 复位向量、启动文件、`.data` 拷贝与 `.bss` 清零、进入 `main` 之前发生了什么 |
| 6 | 指令执行与处理器架构 | [架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock)、[函数指针、状态机与调用约定](/stm32/v0-foundations/04-function-pointer-state-machine)、[多核、Cache 与内存一致性](/stm32/v4-platforms/34-multicore-cache) | 取指/译码/执行、调用约定、Cache 与一致性 |
| 7 | 总线、存储器与外设访问 | [架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock)、[GPIO](/stm32/v1-drivers/09-gpio)、[寄存器映射与 MMIO](/concepts/mmio) | 一次「写地址」如何变成引脚电平；MMIO 与普通内存的区别 |
| 8 | 中断与硬件事件处理 | [中断、NVIC/EXTI、CLIC 与双核](/stm32/v1-drivers/10-interrupts-nvic-exti)、[SysTick 与时基](/stm32/v1-drivers/11-systick-timebase-rtc)、[中断上下文与现场保护](/concepts/interrupt-context) | 中断如何进入、保存什么、和主流程如何交汇 |

## 3. 跨课程知识对应

| 课程 | 在这条链上的位置 | 代表页面 |
| --- | --- | --- |
| C 语言 | 第 1–3 环：表示、类型、内存与指针 | [第一章](/c/notes/ch01)、[第三章](/c/notes/ch03)、[第六章](/c/notes/ch06)、[第七章](/c/notes/ch07) |
| STM32 教程 | 第 3–8 环：地址空间、编译链接、启动、总线、外设、中断 | [内存模型](/stm32/v0-foundations/01-c-memory-model)、[四步构建](/stm32/v0-foundations/05-toolchain-four-steps)、[链接与启动](/stm32/v0-foundations/06-linker-startup-map)、[架构与存储器地图](/stm32/v1-drivers/08-architecture-memory-clock)、[GPIO](/stm32/v1-drivers/09-gpio)、[中断](/stm32/v1-drivers/10-interrupts-nvic-exti) |
| 机器人队培训 | 第 6–8 环的工程化：真实工程如何组织、寄存器如何被读写、中断如何影响时序 | [第 1 讲 导论](/rc-embedded/lectures/01-intro)、[第 2 讲 环境](/rc-embedded/lectures/02-environment)、[第 3 讲 外设](/rc-embedded/lectures/03-peripherals)、[cmake_template](/rc-embedded/examples/cmake-template) |

## 4. 核心 Topic 导航

三个 Topic 与本图主线的交叉点：

- [内存与地址空间](/knowledge/topics/memory-and-address-space)——覆盖第 3、5 环；把「C 的地址模型 ↔ 链接脚本 ↔ 4 GB 存储器映射」三套说法对齐。
- [中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)——覆盖第 8 环的时序面；从 EXTI/NVIC 讲到 RTOS 的任务切换。
- [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)——覆盖第 7–8 环的数据面；地址相同但「谁在什么时候看到」不同。

研究层按同一张图接入：第 6 环的架构演进读[体系结构的黄金时代](/research/architecture/golden-age-arch)；第 3、7 环的算力与带宽上界读 [Roofline 模型](/research/architecture/roofline)；第 6–7 环的专用加速器读 [TPU v1 剖析](/research/architecture/tpu-v1)。

## 5. 核心 Concept 导航

按它们在运行过程中的位置排列：

| Concept | 在运行过程中的位置 | 一句话作用 |
| --- | --- | --- |
| [volatile 与编译器可见性](/concepts/volatile-and-compiler) | 第 4 环（编译） | 告诉编译器「这次读写不能优化掉」 |
| [栈、堆与对象生命周期](/concepts/stack-and-heap) | 第 3、5 环（布局与运行时） | 对象放在哪、活多久、何时失效 |
| [寄存器映射与 MMIO](/concepts/mmio) | 第 7 环（外设访问） | 地址访问为什么有副作用、为什么要 `volatile` |
| [中断上下文与现场保护](/concepts/interrupt-context) | 第 8 环（事件处理） | 被打断时保存什么、ISR 里能做什么 |
| [环形缓冲区](/concepts/ring-buffer) | 第 7–8 环之间（数据流） | 生产/消费如何解耦、何时需要同步 |

## 6. 程序运行路径

以「一个按键点亮 LED 并打印一行日志」为例，每个环节都指向真实页面：

1. **源代码**：[第二章 C 语言概述](/c/notes/ch02) —— 预处理指令、声明与定义的分工。
2. **编译**：[工具链与四步构建](/stm32/v0-foundations/05-toolchain-four-steps) —— 源文件变成带符号的目标文件；`volatile` 在这一步生效。
3. **链接**：[链接脚本、启动与 map 体积审计](/stm32/v0-foundations/06-linker-startup-map) —— 段合并、地址分配、符号解析；链接脚本决定 `.data`/`.bss` 落在哪。
4. **启动**：同上，复位向量 → 启动文件 → 拷贝 `.data`、清零 `.bss` → `main`。
5. **指令执行**：[架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock) —— 取指、执行，栈帧在[栈、堆与对象生命周期](/concepts/stack-and-heap)描述的位置增长。这一环的性能上界与专用化趋势，见 [Roofline 模型](/research/architecture/roofline) 与[体系结构的黄金时代](/research/architecture/golden-age-arch)。
6. **内存访问**：[嵌入式 C 的内存模型与指针](/stm32/v0-foundations/01-c-memory-model) —— 局部变量在栈、静态表在 `.data`，指针运算落到具体地址。
7. **外设交互**：[GPIO](/stm32/v1-drivers/09-gpio) + [寄存器映射与 MMIO](/concepts/mmio) —— 写 `BSRR` 改变引脚；串口打印走 [UART 帧协议](/stm32/v1-drivers/13-uart-framed-protocol)。
8. **中断**：[中断、NVIC/EXTI](/stm32/v1-drivers/10-interrupts-nvic-exti) —— 按键触发 EXTI，ISR 按[中断上下文与现场保护](/concepts/interrupt-context)的规则与主循环交汇。

## 7. 关键边界与易混淆概念

| 容易混淆 | 区别 | 对应页面 |
| --- | --- | --- |
| 编译 vs 链接 | 编译处理单个翻译单元、产出目标文件；链接合并段、解析跨文件符号、分配最终地址 | [四步构建](/stm32/v0-foundations/05-toolchain-four-steps)、[链接与启动](/stm32/v0-foundations/06-linker-startup-map) |
| 地址 vs 数据 | 地址是「位置」，数据是「内容」；指针的值是地址，解引用才得到数据 | [第六章 指针](/c/notes/ch06)、[内存模型](/stm32/v0-foundations/01-c-memory-model) |
| 内存布局 vs 对象生命周期 | 布局回答「在哪」，生命周期回答「何时有效」；同一地址可以先后属于不同对象 | [栈、堆与对象生命周期](/concepts/stack-and-heap) |
| 普通内存 vs MMIO | 普通内存读写无副作用、可缓存；MMIO 读写触发硬件动作，必须 `volatile` 且受时序约束 | [寄存器映射与 MMIO](/concepts/mmio)、[GPIO](/stm32/v1-drivers/09-gpio) |
| 中断进入 vs 任务切换 | 中断由硬件事件触发、保存部分现场；任务切换由调度器发起、保存完整上下文 | [中断](/stm32/v1-drivers/10-interrupts-nvic-exti)、[上下文切换与移植](/stm32/v3-rtos/23-context-switch-porting) |

## 8. 推荐学习路径

**初学者路径（先建立完整闭环，再补细节）**

| 步 | 读什么 | 读完能回答 |
| --- | --- | --- |
| 1 | [第一章](/c/notes/ch01)、[第三章](/c/notes/ch03) | 数据在机器里怎么表示 |
| 2 | [第六章](/c/notes/ch06)、[内存模型](/stm32/v0-foundations/01-c-memory-model) | 变量、数组、指针和地址的关系 |
| 3 | [四步构建](/stm32/v0-foundations/05-toolchain-four-steps)、[链接与启动](/stm32/v0-foundations/06-linker-startup-map) | 代码怎么变成可烧录的镜像 |
| 4 | [架构与存储器地图](/stm32/v1-drivers/08-architecture-memory-clock)、[GPIO](/stm32/v1-drivers/09-gpio)、[MMIO](/concepts/mmio) | 写寄存器为什么能点灯 |
| 5 | [中断](/stm32/v1-drivers/10-interrupts-nvic-exti)、[中断上下文](/concepts/interrupt-context) | 中断怎么进来、现场怎么保护 |

**进阶路径（面向机制与调试）**

1. [结构体与 ABI](/stm32/v0-foundations/03-struct-abi-registers)、[调用约定](/stm32/v0-foundations/04-function-pointer-state-machine) —— 看懂反汇编里的参数传递与栈帧。
2. [volatile、const 与未定义行为](/stm32/v0-foundations/02-c-volatile-ub) —— 解释「优化后行为变了」的 bug。
3. [UART 帧协议](/stm32/v1-drivers/13-uart-framed-protocol)、[DMA](/stm32/v1-drivers/14-dma) —— 从轮询到中断到 DMA 的演进。
4. [上下文切换与移植](/stm32/v3-rtos/23-context-switch-porting)、[多核与 Cache](/stm32/v4-platforms/34-multicore-cache) —— 并发与一致性的边界。

## 9. 相关开源项目

| 项目 | 为什么放在这张图里 |
| --- | --- |
| [Nand2Tetris](/projects/nand2tetris) | 全链路的**模拟器版**：从 NAND 门到 Jack 编译器与 OS，补齐第 1–7 环节的上游视角。 |
| [Learn-FPGA / FemtoRV](/projects/learn-fpga) | 全链路的**实物版**：用 Verilog 在 FPGA 上实现 RV32I，把第 5、6 环节落到真实硬件。 |

**阅读建议**：先在本图弄清「表示 → 启动 → 执行」这条链，再进项目页看它在真实代码里如何落地；不要反过来从 RTL 开始啃。

## 10. 延伸阅读

- [附录 A 十一章易错点总表](/c/notes/appendix-a)——类型、指针、数组的高频错误。
- [STM32 附录 C 习题与自测答案](/stm32/appendix/C-exercises-answers)、[附录 D 术语表](/stm32/appendix/D-glossary)。
- 速查：[寄存器速查表](/stm32/cheatsheets/寄存器速查表)、[HAL 速查表](/stm32/cheatsheets/HAL速查表)。
- 研究层：[体系结构的黄金时代](/research/architecture/golden-age-arch)、[Roofline 模型](/research/architecture/roofline)、[TPU v1 剖析](/research/architecture/tpu-v1)——三条论文精读，分别对应第 6 环的架构演进与第 3、7 环的访存上限。
- 课程入口：[C 语言](/c/)、[STM32 教程](/stm32/)、[机器人队培训](/rc-embedded/)。

> 维护约定：本图只做「运行机制」这条线；项目落点见[项目总览](/projects/)，领域与顺序见[嵌入式系统全景](/knowledge/maps/embedded-systems-map)。
