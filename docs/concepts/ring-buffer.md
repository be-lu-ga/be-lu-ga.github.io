---
type: concept
domain: learn
description: 环形缓冲区用固定的数组加读写指针回绕，把生产与消费解耦；关键在空/满判定、容量代价与并发约束，而不是「一个数组」。
tags: [环形缓冲, 队列, 生产者消费者, DMA]
related:
  - /knowledge/topics/communication-and-buffers
  - /stm32/v0-foundations/04-function-pointer-state-machine
  - /stm32/v3-rtos/24-queue-semaphore-notification
  - /rc-embedded/examples/perfect-serial
  - /concepts/interrupt-context
---

# 概念：环形缓冲区

> 一句话定义：环形缓冲区是一段固定大小、首尾相接的存储区，写指针（head）与读指针（tail）各自回绕，从而在不搬移数据的前提下把生产者与消费者解耦。

## 核心解释

**结构**：`buf[N]` + `head`（下一个要写的位置）+ `tail`（下一个要读的位置）。写入：`buf[head] = x; head = (head + 1) % N;`（N 是 2 的幂时可写成 `& (N-1)`）。读取对称。数据永远不移动，只有指针绕圈。

**空/满判定**是设计的核心，常见三选一：

| 方案 | 空 | 满 | 代价 |
| --- | --- | --- | --- |
| 留一个空位 | `head == tail` | `(head + 1) % N == tail` | 最多存 N-1 项 |
| 计数变量 | `count == 0` | `count == N` | 多一个共享变量，读写都要动它 |
| 镜像下标 | `head == tail` | `head == tail + N` | 下标范围翻倍，判断无需取模 |

**生产者消费者**：ISR/DMA 是生产者，主循环/任务是消费者。队列长度决定能吸收多少突发；消费太慢时必须显式选策略——丢新数据（返回满）、覆盖旧数据（overwrite）、还是阻塞等待。

**与中断/DMA 的关系**：

- ISR 每收一个字节入队，主循环批量出队解析；临界区只包住「取/放一个元素」，不要包住整个解析。
- DMA 循环模式下，`HT`（半满）与 `TC`（全满）回调相当于两个「生产者推进」通知；用 `NDTR` 反推已写位置。
- 串口 `IDLE` 中断标出一帧结束，配合 DMA 可一次把整包入队。

**并发约束**：单生产者单消费者（SPSC）时，只要 head 只由生产者写、tail 只由消费者写，且下标是自然对齐的字，通常无需锁；多生产者或多消费者（MPSC/MPMC）必须加锁或原子操作。

## 常见误区

| 误区 | 事实 |
| --- | --- |
| 「环形缓冲就是普通数组」 | 普通数组插入要搬移；环形缓冲靠指针回绕，容量固定、无搬移 |
| 「head == tail 就是空」 | 也可能是满；必须配一种满判定规则，否则丢一项或覆盖一项 |
| 「容量就是数组长度」 | 若留一个空位判满，实际可存 N-1 项 |
| 「加了 volatile 就线程安全」 | 只防编译器优化；读改写与多字段结构仍要临界区或原子操作 |
| 「队列越长越好」 | 越长越吃 RAM，且掩盖消费过慢的问题；延迟也变大 |

## 跨课程引用

- [STM32 第 4 章：函数指针、状态机与调用约定](/stm32/v0-foundations/04-function-pointer-state-machine)：环形缓冲的空/满规则与容量代价，`fsm_feed` 的一次查表调用。
- [STM32 第 24 章：队列、信号量与通知](/stm32/v3-rtos/24-queue-semaphore-notification)：FreeRTOS `prvCopyDataToQueue` 的整项拷贝与指针回绕，队列/信号量同构。
- [RC perfect_serial](/rc-embedded/examples/perfect-serial)：环形发送队列 + 空闲中断 + DMA，出队用短临界区清「队列满」标志。
- [STM32 第 14 章：DMA](/stm32/v1-drivers/14-dma)：循环模式、半满/全满回调与缓冲区寿命。

覆盖课程：STM32、RC 嵌入式培训（2 门）；第 4、24 章对环形缓冲有实质展开。

## 相邻概念边界

- **环形缓冲 vs RTOS 队列**：后者在内核里加了阻塞、超时、任务唤醒；前者只是数据结构。
- **环形缓冲 vs 双缓冲（乒乓）**：环形缓冲是 N 段循环，适合流式；乒乓是两块交替，适合整块处理。
- **环形缓冲 vs 线性缓冲**：线性缓冲要搬移或扩容；环形缓冲容量固定、天然回绕。
- **head/tail vs 读写指针**：ISR 与主循环各自只动一个指针，这是 SPSC 免锁的前提。

## 下一步学习

1. 读 [中断上下文与现场保护](/concepts/interrupt-context)，看 ISR 里为什么只能做「入队」这种短操作。
2. 回 [主题：通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)，把定界、队列、DMA 串起来。
3. 读 [STM32 第 24 章](/stm32/v3-rtos/24-queue-semaphore-notification)，看内核队列如何把同一结构加上阻塞语义。
