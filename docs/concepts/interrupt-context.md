---
type: concept
domain: learn
description: 中断上下文是异常入口到异常返回之间的一段执行环境：硬件压 8 字、PSR 标记模式、栈用 MSP；它短、不可阻塞，也不能等同于普通函数调用或完整任务切换。
tags: [中断上下文, 异常, 现场保护, PendSV]
related:
  - /knowledge/topics/interrupt-and-concurrency
  - /stm32/v1-drivers/10-interrupts-nvic-exti
  - /stm32/v3-rtos/23-context-switch-porting
  - /rc-embedded/examples/race-condition
  - /concepts/volatile-and-compiler
---

# 概念：中断上下文与现场保护

> 一句话定义：中断上下文是 CPU 从异常入口到异常返回之间所处的执行环境——它有自己的栈（MSP）、自己的返回协议（`EXC_RETURN`），但它仍是「借用当前任务栈」的一段代码，不是新任务。

## 核心解释

**进入异常**时，Cortex-M 硬件自动压 8 个字：`R0–R3`、`R12`、`LR`、`PC`、`xPSR`。压到哪个栈由当时的 SP 决定：线程模式用 PSP 时压 PSP，否则压 MSP；Handler 模式固定用 MSP。同时 `IPSR` 记录当前异常号，`LR` 变成 `EXC_RETURN` 魔法值。

**返回**不是普通的 `bx lr`：把 `EXC_RETURN` 写回 `PC`（或直接 `bx lr`）触发异常返回，硬件按它的位段决定「回线程还是回 Handler、用 MSP 还是 PSP、有没有 FPU 帧」，再弹出那 8 个字。

由此得到三条硬约束：

1. **ISR 的栈不是它自己的**：它压在当前执行流的栈上；中断嵌套时继续压 MSP。
2. **ISR 必须短**：它运行时同优先级/低优先级任务都拿不到 CPU；长 ISR 直接抬高系统最坏响应时间。
3. **ISR 不可阻塞**：不能等信号量、不能 `vTaskDelay`、不能 `malloc` 大块；FreeRTOS 只允许 `FromISR` 版本 API，并用 `portYIELD_FROM_ISR` 把切换推迟。

**现场保护分两层**：

- 硬件层：8 个字，异常入口自动完成。
- 软件层：`R4–R11` 由 PendSV 里的汇编保存/恢复（9 个字，含 `EXC_RETURN`）；任务切换时再换栈指针。

**与 RTOS 任务切换的边界**：中断上下文负责「处理事件」，任务上下文负责「被调度执行」；PendSV 是两者的转换器——它被挂起到最低优先级，等所有高优先级 ISR 处理完，才真正换栈换现场。

## 常见误区

| 误区 | 事实 |
| --- | --- |
| 「ISR 就是普通函数」 | 返回协议、栈、可调用 API 都不同；ISR 不能有返回值、不能阻塞 |
| 「现场保护就是压 8 个字」 | 硬件只压 8 字；R4–R11、FPU 帧要软件补 |
| 「进 ISR 会自动切任务」 | 不会；切换靠 PendSV，且要等中断处理完 |
| 「ISR 里关中断就安全」 | 关中断只挡同级/低级中断，挡不住 NMI/HardFault；共享数据仍要按规则保护 |
| 「volatile 能防 ISR 竞态」 | 只防编译器优化；读改写与多字段结构仍要临界区 |

## 跨课程引用

- [STM32 第 10 章：中断、NVIC/EXTI](/stm32/v1-drivers/10-interrupts-nvic-exti)：EXTI→NVIC→向量表→ISR 的完整链路，含硬件压栈与优先级分组。
- [STM32 第 23 章：上下文切换与移植](/stm32/v3-rtos/23-context-switch-porting)：PendSV、`EXC_RETURN` 与 8+9 字现场的对账。
- [RC race_condition](/rc-embedded/examples/race-condition)：主循环与 ISR 共享变量的读改写丢失，以及短临界区修复。
- [STM32 第 22 章：任务、TCB 与调度器](/stm32/v3-rtos/22-tasks-tcb-scheduler)：任务首帧如何「装成刚被中断」。

覆盖课程：STM32、RC 嵌入式培训（2 门）；第 10、23 章对中断上下文与切换有实质展开。

## 相邻概念边界

- **中断上下文 vs 普通函数调用**：前者由硬件保存现场、用 `EXC_RETURN` 返回；后者由 AAPCS 约定、`bl/bx` 返回。
- **中断现场保护 vs RTOS 任务切换**：前者是「异常进来再回去」，后者是「换一条执行流」；PendSV 把两者接起来。
- **中断 vs 并发**：中断是机制，并发是结果；单任务前后台也有并发（见 [主题：中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)）。
- **优先级 vs 抢占**：数值小优先级高，但同优先级不嵌套；RTOS 任务优先级方向相反。

## 下一步学习

1. 读 [volatile 与编译器可见性](/concepts/volatile-and-compiler)，补齐「共享变量为什么还会坏」。
2. 读 [ring buffer 环形缓冲区](/concepts/ring-buffer)，看 ISR 与主循环如何用队列传递数据。
3. 回 [主题：中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)，按四阶段走一遍。
