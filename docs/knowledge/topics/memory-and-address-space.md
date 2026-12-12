---
type: topic
domain: learn
description: 把 C 的变量/指针模型、链接脚本与 MCU 的 4 GB 存储器映射接成一条线：地址是怎么从源码一路落到 Flash、SRAM 和外设寄存器上的。
tags: [内存模型, 链接脚本, 存储器映射, 指针]
status: growing
related:
  - /stm32/v0-foundations/01-c-memory-model
  - /stm32/v0-foundations/06-linker-startup-map
  - /stm32/v1-drivers/08-architecture-memory-clock
  - /c/notes/ch06
  - /knowledge/topics/interrupt-and-concurrency
---

# 主题：内存与地址空间

> 一句话：同一个「地址」在 C 语言、链接器、MCU 总线上各有一套说法；这个主题把三套说法对齐，让你能回答「这个变量到底在哪、谁在改它、什么时候失效」。

## 核心问题

程序里的变量、指针、内存区域和硬件资源，是怎么对应起来的？

具体拆成四问：

1. 变量有名字、类型、值、地址四个属性——地址从哪来？
2. 编译器把变量分到 `.data` / `.bss` / 栈 / 堆，链接器又把它搬到哪个物理区域？
3. MCU 的 4 GB 地址空间里，Flash、SRAM、外设寄存器分别在哪一段？
4. 软件地址和硬件资源（寄存器、DMA 缓冲区、Cache）之间，谁保证一致？

## 一句话概览

C 语言给你的是**抽象地址模型**（指针就是地址，地址就是整数），MCU 给你的是**物理地址地图**（0x0800_0000 是 Flash，0x2000_0000 是 SRAM，0x4000_0000 是外设）；链接脚本是两者之间的合同，启动代码是合同的执行者。

**不要把两者混为一谈**：C 标准不保证地址一定对应物理内存，也不规定栈的方向；MCU 手册里的地址是芯片事实，不是语言语义。

## 知识结构

三层，自下而上：

- **语言层**：对象、生命周期、存储期（自动/静态/动态）、指针宽度与算术。
- **工具链层**：编译单元 → 段（section）→ 链接脚本 MEMORY/SECTIONS → ELF → bin/hex → 烧录地址。
- **硬件层**：4 GB 映射（Code / SRAM / Peripheral / PPB）、总线矩阵、位带、Cache/MPU。
- **交叉层**：栈与堆的运行时行为、DMA 缓冲区的寿命、多核 Cache 一致性。

线性通读顺序（由浅入深）：01 → 08 → 06 → C 第 1 章 → C 第 6 章 → 25 → 14 → 34。

## 分阶段学习路径

### 阶段 1：变量、指针与地址

先读 [嵌入式 C 的内存模型与指针](/stm32/v0-foundations/01-c-memory-model)，再对照 [C 第 6 章 指针](/c/notes/ch06)。

- 抓住「变量四属性」：名字（编译期）、类型（决定步长与解释方式）、值、地址（运行期）。
- 指针宽度：Cortex-M 是 32 位地址，所以 `sizeof(void*) == 4`；指针算术按**所指类型**缩放，`p+1` 不是加 1 字节。
- 明确 `const` 的两种位置（`const int *` 与 `int * const`）与它落在 Flash 还是 RAM 的关系——这是后面链接脚本的伏笔。

### 阶段 2：栈、堆、全局区与对象生命周期

继续 [C 第 1 章](/c/notes/ch01)（计算机组成与存储层次）与 [内存管理（RTOS）](/stm32/v3-rtos/25-memory-management)。

- 静态存储期：`.data`（有初值）、`.bss`（零初值）、`.rodata`（只读常量）。
- 自动存储期：栈帧随函数进出，**返回局部数组地址是未定义行为**。
- 动态存储期：RTOS 的 heap 是「池子」，heap_4 用块头（每笔多 8 B）+ 空闲链表 + 首次适配 + 相邻合并；碎片看两个数——总空闲与**最大连续块**。
- 关键结论：生命周期不是语法装饰，它决定「谁可以安全地持有这个地址」。
- 概念速览：[栈、堆与对象生命周期](/concepts/stack-and-heap)。

### 阶段 3：Flash、SRAM 与内存映射

读 [架构、存储器地图与时钟树](/stm32/v1-drivers/08-architecture-memory-clock) 与 [链接脚本、启动与 map 体积审计](/stm32/v0-foundations/06-linker-startup-map)。

- 4 GB 分区：`0x0000_0000` 起是 Code 区（Flash 在 `0x0800_0000`，别名映射到 0 地址供启动），`0x2000_0000` 是 SRAM，`0x4000_0000` 是外设，`0xE000_0000` 是内核私有外设（NVIC/SysTick/SCB）。
- 外设地址不是背出来的：总线基址 + 外设偏移推出 `GPIOA`、`USART1` 等基址。
- 链接脚本是合同：MEMORY 定义区域，SECTIONS 决定段放哪；`.data` 有 **VMA（运行地址）与 LMA（加载地址）两个地址**，启动代码负责从 Flash 搬到 SRAM。
- 启动五站：取向量表 → 设栈顶 → 初始化 `.data`/清零 `.bss` → 调 `SystemInit` → `bl main`；最后用 `size` 三列与 map 文件核对占用。
- 概念速览：[寄存器映射与 MMIO](/concepts/mmio)。

### 阶段 4：软件地址空间与硬件资源的联系

读 [DMA](/stm32/v1-drivers/14-dma) 与 [多核、Cache 与内存一致性](/stm32/v4-platforms/34-multicore-cache)。

- DMA 只认**地址 + 长度**：`PAR`（外设地址）、`M0AR`（内存地址）、`NDTR`（数量）；它绕过 CPU，所以「变量还在作用域内」不等于「缓冲区还能用」。
- 缓冲区寿命要覆盖三条时间轴：函数调用、DMA 使用、存储可用；局部数组在函数返回后可能被复用。
- 带 Cache 的核（如 ESP32-S3）上，CPU 写的数据可能停在 Cache 里，DMA 读到旧值——需要 clean/invalidate 或把缓冲区放进不可 Cache 的区域（DTCM/CCM 不是一回事）。
- 位带把「一位」映射成「一个字地址」，让读改写变成原子单字访问——这是地址映射直接影响并发语义的例子。
- 同一问题在论文里被推到极致：[FlashAttention](/research/ai-core/flash-attention) 用分块把注意力矩阵留在 SRAM；[TPU v1](/research/architecture/tpu-v1) 用 28 MiB 片上存储把权重搬动压到最低；判断上界用 [Roofline 模型](/research/architecture/roofline)。

## 跨课程联系

| 课程 | 在这条线上的位置 |
| --- | --- |
| C 语言 | 语言层的地址模型：指针、数组退化、`sizeof`、生命周期 |
| STM32 | 硬件层的 4 GB 地图、链接脚本、启动流程、DMA/Cache |
| RC 嵌入式培训 | 工程层的落地：链接产物怎么烧、串口/DMA 缓冲怎么放（见 [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)） |

连接点：**C 的指针值 → 链接器分配的符号地址 → MCU 总线上的物理地址**。三段都有各自规则，缺一段就会写出「编译通过、运行跑飞」的代码。

## 关键概念区别

| 概念对 | 区别 |
| --- | --- |
| 地址 vs 物理地址 | C 的地址是抽象值；MCU 手册地址是芯片事实。带 MMU/MPU 时两者可能不同 |
| 变量 vs 对象 | 变量是源码实体；对象是运行期占据存储的实体，生命周期看存储期 |
| `.data` 的 VMA vs LMA | VMA 是运行地址（SRAM），LMA 是加载地址（Flash）；启动代码负责搬运 |
| 栈 vs 堆 | 栈由调用约定自动伸缩、地址连续向下；堆由分配器管理、可能碎片化 |
| Flash vs SRAM | 读快写慢、按页擦除；变量默认在 SRAM，常量可留在 Flash（`const` + 链接脚本） |
| DMA 缓冲区 vs 普通变量 | DMA 侧没有作用域概念，只有地址与时间；必须显式保证寿命与一致性 |

## 综合理解问题

1. `int g = 5;` 在 Flash 和 SRAM 里各有一份吗？谁把 5 写进 SRAM？
2. 为什么 `char *p = (char *)0x4002_0000;` 能读写 GPIO，而 `int *q = &g;` 的地址由链接器决定？
3. 一个函数返回局部数组指针，编译能过、偶尔也能跑——它在什么条件下必然出错？
4. 把 DMA 缓冲区从全局数组换成局部数组，为什么「测试时正常、压力下丢数据」？

## 延伸阅读

- [为什么需要 RTOS](/stm32/v3-rtos/21-why-rtos)：栈按字分配、任务私栈与堆的关系。
- [中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)：地址共享之后的另一面——谁在什么时候改它。
- [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)：缓冲区寿命在真实链路里的样子。
