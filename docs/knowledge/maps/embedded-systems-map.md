---
type: moc
domain: meta
description: 把 C 语言、STM32 教程与机器人队培训放进同一张图：六个知识领域、三门课的衔接关系，以及按先修关系排出的学习顺序。
tags: [MOC, 嵌入式, 学习路径]
status: seedling
related:
  - /knowledge/topics/memory-and-address-space
  - /knowledge/topics/interrupt-and-concurrency
  - /knowledge/topics/communication-and-buffers
  - /knowledge/
  - /projects/uicrm-embedded
---

# 地图：嵌入式系统全景

> 一句话：嵌入式系统不是「学完 C 再学单片机」，而是一条从语言、内存、外设到实时与数据链路的连续路径。这张图回答三件事：有哪些领域、它们怎么互相支撑、先读什么。

## 1. 全景概览

一个能用的嵌入式系统由四层构成：

| 层 | 回答的问题 | 主要载体 |
| --- | --- | --- |
| 语言层 | 变量、指针、结构体如何描述内存里的对象 | C 语言课程 |
| 机器层 | 地址空间、启动、链接脚本、指令如何落地 | STM32 教程卷 0 / 卷 1 |
| 外设层 | 时钟、GPIO、定时器、串口、DMA 如何被配置和驱动 | STM32 教程卷 1 + 机器人队培训 |
| 时序层 | 中断、并发、实时约束下如何保证正确性 | STM32 卷 3 + 机器人队培训第 3–4 讲 |

**覆盖范围**：MCU 裸机开发与入门 RTOS，C 语言中与内存/硬件相关的部分，机器人队培训的 6 讲课件与 14 个例程。
**不覆盖**：Linux 驱动、无线协议栈、控制算法、上位机与云平台；工程项目见 [项目总览](/projects/)，复盘入口尚未建立。

## 2. 知识领域地图

### 2.1 C 语言与程序运行基础

- [第一章 计算机基础](/c/notes/ch01)——数制、编码、程序在机器上的位置。
- [第三章 基本数据类型与运算](/c/notes/ch03)——类型宽度、溢出、整数提升，直接决定寄存器位运算是否正确。
- [第六章 指针](/c/notes/ch06)——地址模型；后面所有「寄存器映射」都建立在这一章上。
- [第七章 结构体、共用体、枚举与文件](/c/notes/ch07)——结构体布局与寄存器组映射。
- [嵌入式 C 的内存模型与指针](/stm32/v0-foundations/01-c-memory-model)——把 C 的对象模型落到 MCU 地址空间。
- [结构体、ABI 与寄存器映射](/stm32/v0-foundations/03-struct-abi-registers)——为什么寄存器组能用结构体指针访问。

### 2.2 内存与地址空间

- [链接脚本、启动与 map 体积审计](/stm32/v0-foundations/06-linker-startup-map)——代码/数据段、启动流程、Flash 与 RAM 的分配。
- [架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock)——4 GB 地址空间里 Flash、SRAM、外设各在哪。
- [内存管理](/stm32/v3-rtos/25-memory-management)——RTOS 下的堆与内存池。
- [多核、Cache 与内存一致性](/stm32/v4-platforms/34-multicore-cache)——DMA/多核场景下「地址相同不等于看到同一份数据」。
- 概念：[栈、堆与对象生命周期](/concepts/stack-and-heap)、[volatile 与编译器可见性](/concepts/volatile-and-compiler)。
- 端侧内存预算：[MCUNet](/research/tinyml/mcunet)——权重、激活与运行时共享同一块 SRAM，峰值内存而非参数量才是约束。

### 2.3 处理器与 MCU 架构

- [架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock)——内核、总线、时钟。
- [函数指针、状态机与调用约定](/stm32/v0-foundations/04-function-pointer-state-machine)——调用约定决定了中断现场保护什么。
- [多核、Cache 与内存一致性](/stm32/v4-platforms/34-multicore-cache)——进阶。
- [STM32 基础外设开发](/rc-embedded/lectures/03-peripherals)——从寄存器视角看外设如何挂在总线上。
- 性能上界：[Roofline 模型](/research/architecture/roofline)——判断端侧推理受算力还是带宽限制，再决定优化方向。

### 2.4 外设与驱动

- [GPIO](/stm32/v1-drivers/09-gpio)——时钟、模式寄存器、BSRR/ODR，最小外设闭环。
- [定时器与 PWM](/stm32/v1-drivers/12-timers-pwm)、[ADC/DAC 与采样](/stm32/v1-drivers/15-adc-dac-sampling)。
- [I2C 与 SPI](/stm32/v1-drivers/16-i2c-spi)——板级总线。
- 例程：[input](/rc-embedded/examples/input)、[pwm](/rc-embedded/examples/pwm)、[input_capture](/rc-embedded/examples/input-capture)。

### 2.5 中断、并发与实时

- [中断、NVIC/EXTI、CLIC 与双核](/stm32/v1-drivers/10-interrupts-nvic-exti)——中断入口、优先级、现场。
- [SysTick 与时基](/stm32/v1-drivers/11-systick-timebase-rtc)——时间基准。
- [为什么需要 RTOS](/stm32/v3-rtos/21-why-rtos)、[任务、TCB 与调度](/stm32/v3-rtos/22-tasks-tcb-scheduler)、[上下文切换与移植](/stm32/v3-rtos/23-context-switch-porting)、[队列、信号量与通知](/stm32/v3-rtos/24-queue-semaphore-notification)。
- 例程：[race_condition](/rc-embedded/examples/race-condition)、[perfect_switch](/rc-embedded/examples/perfect-switch)。
- 概念：[中断上下文与现场保护](/concepts/interrupt-context)。

### 2.6 通信、缓冲与 DMA

- [UART 与可恢复帧协议](/stm32/v1-drivers/13-uart-framed-protocol)——字节流定界、超时与重同步。
- [DMA](/stm32/v1-drivers/14-dma)——搬运与缓冲区寿命。
- [I2C 与 SPI](/stm32/v1-drivers/16-i2c-spi)。
- 例程链：[simple_serial](/rc-embedded/examples/simple-serial) → [serial_it](/rc-embedded/examples/serial-it) → [serial_idle](/rc-embedded/examples/serial-idle) → [perfect_serial](/rc-embedded/examples/perfect-serial)。
- 概念：[环形缓冲区](/concepts/ring-buffer)。

## 3. 跨课程知识关系

**C → STM32：语言机制先变成硬件语义。**
C 的指针给出「地址」这个抽象，STM32 的[存储器地图](/stm32/v1-drivers/08-architecture-memory-clock)把它落成具体数字；C 的结构体布局（[第三章](/c/notes/ch03)、[第七章](/c/notes/ch07)）决定了[寄存器组映射](/stm32/v0-foundations/03-struct-abi-registers)能否成立；`volatile` 的语义（[volatile、const 与未定义行为](/stm32/v0-foundations/02-c-volatile-ub)）决定了编译器会不会把「读寄存器」优化掉。

**STM32 → RC：机制课变成工程课。**
STM32 卷 1 讲清 GPIO/定时器/串口的寄存器与中断机制；机器人队培训把它们放进真实工程：[第 3 讲](/rc-embedded/lectures/03-peripherals)的消抖与 20 ms 采样窗口、[第 4 讲](/rc-embedded/lectures/04-communication)的收发状态机、[perfect_serial](/rc-embedded/examples/perfect-serial)的环形队列 + IDLE + DMA + 观察者 + 临界区。

**一条数据链路串起三门课：**

```
采样（ADC / 输入捕获）
  → 缓冲（环形队列，SPSC/MPSC 约束）
  → 搬运（DMA，缓冲区寿命与 Cache 一致性）
  → 定界（UART 帧、IDLE 中断、超时重同步）
  → 消费（任务 / 状态机）
```

这条链上每一环都能在 STM32 教程与 RC 例程里找到对应页面；[通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers) 把这条链单独展开。

## 4. 核心 Topic 导航

| Topic | 在全景中的位置 | 什么时候读 |
| --- | --- | --- |
| [内存与地址空间](/knowledge/topics/memory-and-address-space) | 语言层 ↔ 机器层的接口 | 学完指针、开始碰链接脚本或 DMA 缓冲区时 |
| [中断、并发与实时](/knowledge/topics/interrupt-and-concurrency) | 时序层的主线 | 第一次写 ISR，或遇到「主循环被中断打断」的 bug 时 |
| [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers) | 外设层 ↔ 数据链路 | 从「能收发」走到「能稳定收发」时 |

> 三个 Topic 是横向切片，本图是纵向全景；Topic 里已展开的机制细节这里不重复。

## 5. 核心 Concept 导航

按所属领域组织：

- **内存与地址**：[栈、堆与对象生命周期](/concepts/stack-and-heap)（对象放在哪、活多久）、[volatile 与编译器可见性](/concepts/volatile-and-compiler)（编译器能不能改你的读写）。
- **机器与外设**：[寄存器映射与 MMIO](/concepts/mmio)（地址访问为什么有副作用）。
- **并发与数据流**：[中断上下文与现场保护](/concepts/interrupt-context)（ISR 里能做什么）、[环形缓冲区](/concepts/ring-buffer)（生产/消费如何解耦）。

## 6. 推荐学习路径

前提：会写基本 C 程序。每一阶段给出「读完能做什么」，不满足就不要跳到下一阶段。

- **阶段 0 · 语言与内存**（先修：无）

  读：[C 第一章](/c/notes/ch01)、[第三章](/c/notes/ch03)、[第六章](/c/notes/ch06)；[嵌入式 C 内存模型](/stm32/v0-foundations/01-c-memory-model)、[结构体与 ABI](/stm32/v0-foundations/03-struct-abi-registers)。

  能做什么：解释变量/数组/结构体在内存中的布局与指针运算。

- **阶段 1 · MCU 与外设**（先修：阶段 0）

  读：[架构与存储器地图](/stm32/v1-drivers/08-architecture-memory-clock)、[GPIO](/stm32/v1-drivers/09-gpio)、[定时器与 PWM](/stm32/v1-drivers/12-timers-pwm)；[RC 第 2 讲](/rc-embedded/lectures/02-environment)、[第 3 讲](/rc-embedded/lectures/03-peripherals)；例程 [cmake_template](/rc-embedded/examples/cmake-template)、[input](/rc-embedded/examples/input)、[pwm](/rc-embedded/examples/pwm)。

  能做什么：独立配置一个外设并让它按预期工作。

- **阶段 2 · 中断与实时**（先修：阶段 1）

  读：[中断、NVIC/EXTI](/stm32/v1-drivers/10-interrupts-nvic-exti)、[SysTick](/stm32/v1-drivers/11-systick-timebase-rtc)、[为什么需要 RTOS](/stm32/v3-rtos/21-why-rtos)；例程 [race_condition](/rc-embedded/examples/race-condition)、[perfect_switch](/rc-embedded/examples/perfect-switch)。

  能做什么：写出可解释的 ISR，说清竞态与临界区。

- **阶段 3 · 通信与 DMA**（先修：阶段 2）

  读：[UART 帧协议](/stm32/v1-drivers/13-uart-framed-protocol)、[DMA](/stm32/v1-drivers/14-dma)；[RC 第 4 讲](/rc-embedded/lectures/04-communication)；例程链 [simple_serial](/rc-embedded/examples/simple-serial) → [perfect_serial](/rc-embedded/examples/perfect-serial)。

  能做什么：实现非阻塞、可变长、可恢复的收发。

先修关系（硬依赖）：

```
阶段 0 ──► 阶段 1 ──► 阶段 2 ──► 阶段 3
   │            │            │
   └─ 内存模型 ─┴─ 寄存器映射 ─┴─ 缓冲区寿命（DMA 前置）
```

## 7. 工程与复盘入口

- **Build｜工程项目**：已上线，入口在 [项目总览](/projects/)；本图的 [UICRM-Embedded](/projects/uicrm-embedded) 就是「工程实现」这一格的实例。
- **Journal｜学习复盘**（规划中）：阶段总结、踩坑记录与反思，当前没有页面，不按图索引。

## 8. 相关开源项目

| 项目 | 为什么放在这张图里 |
| --- | --- |
| [UICRM-Embedded](/projects/uicrm-embedded) | 战队真实固件：CMake 多目标、RTOS 任务化、CAN 多板卡，是第 1–6 节「工程实现」这一格的实例。 |

**阅读建议**：先用本图建立「语言 → 内存 → 外设 → 实时 → 数据链路」的骨架，再把 UICRM 当作「骨架长在真实工程里的样子」来读；读法见项目页第 4–6 节。

## 9. 延伸阅读

- 课程入口：[C 语言](/c/)、[STM32 教程](/stm32/)、[机器人队培训](/rc-embedded/)。
- 速查：[HAL 速查表](/stm32/cheatsheets/HAL速查表)、[寄存器速查表](/stm32/cheatsheets/寄存器速查表)、[外设总线与引脚速查表](/stm32/cheatsheets/外设总线与引脚速查表)。
- 复习：[附录 A 十一章易错点总表](/c/notes/appendix-a)、[STM32 附录 D 术语表](/stm32/appendix/D-glossary)。
- 研究层：[MCUNet](/research/tinyml/mcunet)（端侧内存预算）、[Roofline 模型](/research/architecture/roofline)（带宽与算力上界）、[FlashAttention](/research/ai-core/flash-attention)（IO 感知的访存优化）。

> 维护约定：只链接**真实存在**的页面；Build 已落地到 [项目总览](/projects/)，Journal 未落地前保持「规划中」；新增 MOC 需走 ADR，不在本页临时加目录。
