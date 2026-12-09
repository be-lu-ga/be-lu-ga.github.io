---
type: topic
domain: learn
description: 从 EXTI/NVIC 到 RTOS 的上下文切换：中断、并发与实时性三件事分别是什么、在哪一层解决，以及 volatile、临界区和优先级为什么各管一段。
tags: [中断, 并发, 实时, RTOS, 临界区]
status: growing
related:
  - /stm32/v1-drivers/10-interrupts-nvic-exti
  - /rc-embedded/lectures/03-peripherals
  - /rc-embedded/examples/race-condition
  - /stm32/v3-rtos/21-why-rtos
  - /knowledge/topics/communication-and-buffers
---

# 主题：中断、并发与实时

> 一句话：中断解决「事件来了马上处理」，并发解决「多段执行流共享资源」，实时解决「最坏情况下也得来得及」——三者常同时出现，但各自有独立的机制和判据。

## 核心问题

多个执行过程如何共享资源，以及系统如何及时响应事件？

拆成四问：

1. 事件到达硬件后，CPU 是怎么被打断、又怎么回来的？
2. 中断服务函数和主循环共享一个变量时，为什么会丢更新？
3. 多任务之间切换时，现场存在哪里、由谁触发？
4. 一个系统「能跑」和「实时」差在哪？

## 一句话概览

中断是**硬件到 CPU 的控制流切换**；并发是**多段执行流在时间上交错**；实时是**对最坏响应时间的可证明约束**。它们可以独立存在：有中断不一定有并发（单任务前后台），有并发不一定实时（调度延迟不可控），实时系统也不一定用中断（轮询同样可以满足截止期）。

## 知识结构

- **硬件层**：EXTI 边沿检测 → NVIC 挂起/优先级 → 向量表取入口 → 硬件压栈 8 字 → 异常返回。
- **语言层**：共享变量的可见性（`volatile`）、读改写的原子性、临界区。
- **OS 层**：TCB 与私有栈、就绪表、PendSV 上下文切换、队列/信号量/通知。
- **时间层**：中断延迟、调度延迟、WCET、优先级反转。

线性通读顺序（按机制递进）：10 → RC03 → race-condition → 21 → 22 → 23 → 24。

## 分阶段学习路径

### 阶段 1：中断机制与事件响应

读 [中断、NVIC、EXTI 与双核](/stm32/v1-drivers/10-interrupts-nvic-exti)，对照 [RC 课件 03：STM32 基础外设开发](/rc-embedded/lectures/03-peripherals)。

- 链路：引脚边沿 → EXTI 挂起位 → NVIC 使能与优先级 → 向量表 → ISR。
- `IRQn / 32` 定寄存器、`IRQn % 32` 定位：这是「中断号怎么变成寄存器操作」的固定套路。
- 优先级寄存器只实现高 4 位，所以「数值小优先级高」在 Cortex-M 上成立，但可配置级数有限。
- 进入异常时硬件自动压 8 个字（R0–R3、R12、LR、PC、xPSR），返回用 `EXC_RETURN` 魔法值区分「回线程/回 Handler、用 PSP/MSP」。

### 阶段 2：中断上下文与现场保护

继续读 [任务、TCB 与调度器](/stm32/v3-rtos/22-tasks-tcb-scheduler) 与 [上下文切换与移植](/stm32/v3-rtos/23-context-switch-porting)。

- ISR 里不能阻塞、不能长耗时；它借用的栈是「当前执行流的栈」（中断嵌套时是 MSP）。
- 任务切换靠 **PendSV**（最低优先级）：把「保存/恢复现场」推迟到所有高优先级中断处理完之后，避免在 ISR 里做重活。
- 软件上下文 = 硬件 8 字 + 手动保存的 R4–R11（共 9 字）；有 FPU 时还要按 `EXC_RETURN` 的 bit4 决定是否保存 S0–S15。
- 任务首帧是「造出来的」：把入口地址、xPSR 的 T 位、R12/LR 摆好，让第一次 `bx` 出去就像「刚被中断过」。
- 概念速览：[中断上下文与现场保护](/concepts/interrupt-context)。

### 阶段 3：竞态条件、共享变量与临界区

读 [RC 例程 race_condition](/rc-embedded/examples/race-condition)，回看 [中断章](/stm32/v1-drivers/10-interrupts-nvic-exti) 的共享变量示例。

- 典型竞态：主循环 `if (flag) { flag = 0; ... }`，ISR 在判断与清零之间又置位 → 事件丢失。
- 读改写不是原子操作：`counter++` 在汇编层是 load-modify-store，任何能插进来的执行流都能破坏它。
- 临界区的最小实现是「关中断—做事—开中断」，但要短；RTOS 里用 `taskENTER_CRITICAL`/互斥量，ISR 里只能用 `FromISR` 版本。
- **`volatile` 只保证「每次都从内存读、不许优化掉」**，它不提供原子性、不提供顺序、不替代临界区——把它当同步原语是常见错误。
- 概念速览：[volatile 与编译器可见性](/concepts/volatile-and-compiler)。

### 阶段 4：响应时间、优先级与实时性

读 [为什么需要 RTOS](/stm32/v3-rtos/21-why-rtos) 与 [队列、信号量与通知](/stm32/v3-rtos/24-queue-semaphore-notification)。

- 实时 = 截止期 + 可分析的最坏响应时间（WCET + 中断延迟 + 调度延迟 + 阻塞时间），不是「平均很快」。
- 优先级不是越高越好：优先级反转会让高优先级任务被低优先级任务的临界区挡住；互斥量的优先级继承是解法之一。
- 队列/信号量/任务通知解决的是「跨执行流传递事件与数据」，本质仍是共享结构 + 临界区保护。
- 前后台系统（超级循环 + ISR）也能实时，前提是主循环最坏一圈时间可算；一旦某处阻塞，所有任务的时限一起崩。

## 跨课程联系

| 课程 | 在这条线上的位置 |
| --- | --- |
| STM32 | 机制层：EXTI/NVIC、PendSV、TCB、队列与信号量 |
| RC 嵌入式培训 | 工程层：消抖与采样窗口、中断式收发的非阻塞、竞态演示 |
| C 语言 | 语言层：`volatile`、位运算、函数指针（中断向量与回调的底层） |

连接点：**硬件中断 → 语言可见性 → OS 调度 → 时限**。少任何一层，「并发」就会以「偶发丢数据」的形式暴露。

## 关键概念区别

| 概念对 | 区别 |
| --- | --- |
| 中断 vs 并发 | 中断是控制流切换机制；并发是多段执行流交错的事实。单任务前后台也有并发（主循环与 ISR） |
| 并发 vs 实时 | 并发关心「正确性」（不丢、不坏）；实时关心「时限」（最坏情况也来得及） |
| `volatile` vs 原子操作 | 前者只禁止优化读写，后者保证不可分割；二者互不替代 |
| 临界区 vs 互斥量 | 临界区是关中断/关调度的短窗口；互斥量是带阻塞与优先级继承的同步对象 |
| 硬件压栈 vs 软件保存 | 异常入口只压 8 字；R4–R11 由 PendSV 里的汇编保存 |
| 优先级数值 vs 优先级语义 | Cortex-M 数值小=优先级高；RTOS 任务优先级数值大=优先级高，两套方向别混 |

## 综合理解问题

1. 一个变量只在 ISR 里写、主循环里读，需要 `volatile` 吗？需要临界区吗？
2. 为什么任务切换用 PendSV 而不是在 SysTick 的 ISR 里直接切？
3. `xQueueSend` 在任务里和在 ISR 里为什么是两个 API？
4. 系统「平均响应 1 ms」能否说明它满足 5 ms 的硬实时要求？

## 延伸阅读

- [内存与地址空间](/knowledge/topics/memory-and-address-space)：共享变量的地址与生命周期。
- [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)：中断/DMA 在数据链路上的分工。
- [FreeRTOS 常用宏](/stm32/cheatsheets/HAL速查表)：`FromISR`、临界区宏的速查。
