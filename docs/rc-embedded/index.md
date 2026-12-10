---
type: index
domain: learn
description: 北京邮电大学机器人队 2026 秋招新培训的嵌入式软件部分：6 讲课件与 14 个可烧录例程的逐字收录。
tags: [机器人队, 嵌入式培训, STM32F103]
related:
  - /stm32/
  - /stm32/v1-drivers/10-interrupts-nvic-exti
  - /stm32/v1-drivers/13-uart-framed-protocol
  - /stm32/v1-drivers/14-dma
  - /stm32/v0-foundations/04-function-pointer-state-machine
---

# 机器人队嵌入式培训（2026 秋）

> 北京邮电大学机器人队 2026—2027 学年秋季学期招新培训 · 嵌入式组 · 嵌入式软件部分。
> 资料作者：李睿彤（未来学院 2024 级本科生、机器人队嵌入式组队员）。本区为**队内培训资料的整理与收录**：课件逐页转 Markdown、公式转 LaTeX、例程源码逐字收录，课件与例程双向互链。

## 课程结构

六讲课件按学习顺序（编号即推荐阅读顺序）：

| # | 课件 | 页数 | 配套例程 |
| --- | --- | --- | --- |
| 1 | [嵌入式开发导论](./lectures/01-intro.md) | 15 | —（概念铺垫） |
| 2 | [开发环境搭建](./lectures/02-environment.md)（专题） | 5 | [cmake_template](./examples/cmake-template.md) |
| 3 | [STM32 基础外设开发](./lectures/03-peripherals.md) | 28 | input / toggle_switch / exti / perfect_switch / challenge / simple_timer / pwm / input_capture / race_condition |
| 4 | [嵌入式设备通信](./lectures/04-communication.md) | 12 | simple_serial / serial_it / serial_idle |
| 5 | [嵌入式软件设计模式](./lectures/05-design-patterns.md) | 11 | （从 simple_serial 演化到 perfect_serial） |
| 6 | [大作业：摇摇棒](./lectures/06-assignment.md) | 11 | 综合运用 perfect_switch + perfect_serial 思路 |

## 例程总览

14 个例程全部基于 **STM32F103 + HAL 库 + CMake（ninja + arm-none-eabi-gcc）**，从点灯到实战级驱动一条线递进。逐字源码、硬件配置、输入输出与烧录方法见各例程页：

**基础工程与 GPIO**：[cmake_template](./examples/cmake-template.md) → [input](./examples/input.md) → [toggle_switch](./examples/toggle-switch.md) → [exti](./examples/exti.md)（反面教材）→ [perfect_switch](./examples/perfect-switch.md)【重点】→ [challenge](./examples/challenge.md)（编程挑战答案）

**定时器与 PWM**：[simple_timer](./examples/simple-timer.md) → [pwm](./examples/pwm.md) → [input_capture](./examples/input-capture.md) → [race_condition](./examples/race-condition.md)

**串口通信**：[simple_serial](./examples/simple-serial.md) → [serial_it](./examples/serial-it.md) → [serial_idle](./examples/serial-idle.md)

**实战模块**：[perfect_serial](./examples/perfect-serial.md)【重点，建议精读】

## 🔗 跨课程主题

本区例程与 STM32 教程、C 语言笔记共享同一条知识线，按主题读能看清「为什么这样设计」：

- [中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)——第 3 讲的中断/消抖/竞态，接到 RTOS 的调度与临界区。
- [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)——第 4 讲的串口收发，接到环形队列与 DMA 搬运。
- [内存与地址空间](/knowledge/topics/memory-and-address-space)——缓冲区放哪、为什么局部数组传给 DMA 会出事。

## 学习路线建议

1. **先看课件再跑例程**：课件页每一节都链着对应例程，例程页回链课件；
2. **两个【重点】模块是精华**：perfect_switch（20 ms 窗口 4 次采样确认）与 perfect_serial（环形队列 + 空闲中断 + DMA + 观察者 + 短临界区），大作业和队内项目会反复用到它们的设计；
3. **烧录**：`clean.bat` 清理 → CMake 构建 → `flash.bat` 烧录（OpenOCD + ST-Link，DAP-Link 换 cfg）；
4. **向上延伸**：本区只覆盖裸机入门。系统化的原理展开见 [STM32 教程（通往单片机之路）](/stm32/)：中断原理 → [第 10 章](/stm32/v1-drivers/10-interrupts-nvic-exti)，串口与协议 → [第 13 章](/stm32/v1-drivers/13-uart-framed-protocol)，DMA → [第 14 章](/stm32/v1-drivers/14-dma)，RTOS 之后见 [v3 卷](/stm32/v3-rtos/21-why-rtos)。

## 收录说明

- 来源压缩包：`嵌入式软件培训资料（PPT+全部示例源码）.zip`（6 份 pptx + 14 个工程）；
- 课件文字**逐字转写**（只还原层级结构），计算式转 LaTeX；PPT 内嵌图仅收录有信息量者，存放于 `/rc/`，alt 文本按所在幻灯片标注；
- 例程源码**逐字收录**（含 tab 缩进、注释、甚至 challenge 里多余的 `'`），不改算法；CubeMX 生成的 usart.c/tim.c 只收关键参数，全文见原工程；
- 例程 README 原文整体收录在各例程页「功能」一节。

> 学习主线不只一条：另外两条栏目和统一入口见 [学习总览](/learn/)。
