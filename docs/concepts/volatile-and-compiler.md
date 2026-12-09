---
type: concept
domain: learn
description: volatile 约束的是编译器对访问的合并、删除与重排，不是原子性、锁或内存屏障；分清它能解决什么、不能解决什么。
tags: [volatile, 编译器优化, 并发]
related:
  - /knowledge/topics/interrupt-and-concurrency
  - /stm32/v0-foundations/02-c-volatile-ub
  - /stm32/v4-platforms/34-multicore-cache
  - /concepts/interrupt-context
  - /concepts/mmio
---

# 概念：volatile 与编译器可见性

> 一句话定义：`volatile` 告诉编译器「这个对象的每次读写都按源码发生、不能被合并、删除或搬到可观察行为之外」，它约束的是编译器，不是 CPU，也不是并发协议。

## 核心解释

C 的「as-if 规则」允许优化器只要保持**可观察行为**不变，就能缓存、删除、合并访存。普通变量在 `-O2` 下可能只读一次、只写最后一次，甚至整段轮询被优化成死循环——因为编译器不知道有别的执行者会改它。

`volatile` 收回这三项授权：

- **不缓存**：每次读都真的去访问内存，每次写都真的落下去。
- **不删除**：看起来「没用」的读写也保留（例如只写不读的寄存器）。
- **不合并/不重排**：两次 volatile 访问之间的顺序保持不变。

它**不提供**：

- 原子性：`volatile uint32_t n; n++;` 仍是 load-modify-store，任何能插进来的执行流都会破坏它。
- 线程同步：没有 happens-before 语义，不能替代 mutex/信号量/C11 原子操作。
- 内存屏障：编译器不会把普通访存跨过 volatile 重排，但 CPU 仍可能乱序；对 DMA/Cache 场景还要 `DMB`/`DSB` 与 Cache 维护。
- 多核可见性：带 D-Cache 的核（如 ESP32-S3）上，另一核/DMA 看到的数据可能仍是旧的。

典型正确用法：中断里置位、主循环轮询的标志；MMIO 寄存器访问；`setjmp` 后可能被改的局部变量。典型错误：拿它保护计数器、链表、跨任务共享的结构体。

## 常见误区

| 误区 | 事实 |
| --- | --- |
| `volatile` 能保证 `++` 不丢 | 读改写三步，中断插在中间就丢；要原子性用临界区或原子指令 |
| `volatile` 能替代锁 | 它不给互斥，也不建立任务间的顺序保证 |
| `volatile` 能解决多核一致 | Cache 一致性是硬件协议；跨核通信要么禁用 Cache、要么显式维护 |
| 加了 `volatile` 就万无一失 | 只对「单次访问」有效；复合操作、结构体整体、指针目标都要单独判断 |
| 所有共享变量都加 `volatile` | 加了也不安全，反而掩盖真正的同步缺失；先想清楚「谁写、谁读、要不要原子」 |

## 跨课程引用

- [STM32 第 2 章：volatile 与未定义行为](/stm32/v0-foundations/02-c-volatile-ub)：`-O0` / `-O2` 两份汇编对照，讲清被缓存、被删、被合并的三种形态。
- [STM32 第 10 章：中断、NVIC/EXTI](/stm32/v1-drivers/10-interrupts-nvic-exti)：ISR 与主循环共享标志的实际写法。
- [RC perfect_serial](/rc-embedded/examples/perfect-serial)：用短临界区保护队列状态，而不是只靠 `volatile`。
- [STM32 第 34 章：多核、Cache 与一致性](/stm32/v4-platforms/34-multicore-cache)：DMA/双核下 `volatile` 不够用的边界。

覆盖课程：STM32、RC 嵌入式培训（2 门）；其中第 2 章与第 10 章对 volatile 有实质展开。

## 相邻概念边界

- **volatile vs 原子性**：前者约束编译器，后者约束「不可分割」；Cortex-M 上对齐的 32 位 load/store 天然原子，但读改写不是。
- **volatile vs 临界区**：临界区关中断，阻止切换发生；`volatile` 只保证访问不被优化。
- **volatile vs MMIO**：MMIO 必须用 `volatile`，但寄存器之间的时序还要看手册与屏障（见 [寄存器映射与 MMIO](/concepts/mmio)）。
- **volatile vs Cache 维护**：DMA 缓冲区要 clean/invalidate，`volatile` 管不到 Cache。

## 下一步学习

1. 读 [中断上下文与现场保护](/concepts/interrupt-context)，看共享变量在 ISR 与任务之间怎么交接。
2. 读 [存储器映射与 MMIO](/concepts/mmio)，看 `volatile` 在硬件访问里的另一半职责。
3. 回 [主题：中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)，把「可见性 → 原子性 → 临界区」串成一条线。
