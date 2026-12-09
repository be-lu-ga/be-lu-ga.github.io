---
type: note
domain: learn
description: 从串行时序到 USART 中断收发、空闲中断与 DMA，串口帧协议与逐字节时序对照。
related:
  - /stm32/v1-drivers/13-uart-framed-protocol
  - /stm32/v1-drivers/14-dma
  - /rc-embedded/examples/perfect-serial
  - /knowledge/topics/communication-and-buffers
---

# 嵌入式设备通信

> 来源：北京邮电大学机器人队 2026—2027 学年第一学期招新培训（嵌入式组）· 嵌入式软件部分，共 12 页幻灯片。
> 讲者：李睿彤（未来学院 2024 级）。前置：[STM32 基础外设开发](./03-peripherals.md)。
> 主线：**从 GPIO"通知"到串行时序 → 串口帧协议 → USART 外设 → 中断收发 → 空闲中断 → DMA**。注意：本讲课件只展开了串口与 DMA 一条线（I2C / CAN 概念在课程简介中列出，本讲未展开，可延伸阅读本站 [STM32 教程第 16 章 I2C/SPI](/stm32/v1-drivers/16-i2c-spi) 与 [第 35 章 CAN/USB/现场总线](/stm32/v4-platforms/35-can-usb-fieldbus)）。

## 单片机通信概述（Slide 2）

- 通信 → 信息 → 01 电平；
- **通信协议**：双方约定好的信息表示方法。

通信的作用：

- **多机协同**；
- **模块化**；
- **降耦合**。

## 最原始的通信（Slide 3–4）

最简单的"通知"功能：GPIO 输出 + GPIO 输入。只能传递一种二元的信息，信息量低。

**时序**：将信息在时间上铺展。每隔 0.01 s 传递一次二元信息，速率：$100\,\mathrm{bit/s}$。

信息的表示：

- 0/1，二元量；**字节** → 8 个 bit，每 8 个 0/1 表示一个字节；
- 每隔 0.01 s 传递一次二元信息，速率：$100\,\mathrm{bit/s} = 12.5\,\mathrm{byte/s}$；
- 间隔更短，速率更快。

时序：将信息在时间上铺展 → **串行（serial）**。

**串行接口 → 串口（serial port）**：采用单数据线逐位传输数据。

## 串口通信协议（Slide 5）

通信协议具有**层次**：每一层协议依赖于下层协议，同时为上层协议提供依赖。

以串口为例的三层约定：

| 层 | 内容 |
| --- | --- |
| 帧格式 | 一帧包含一个字节；每个字节低位在前，高位在后；字节前后额外加上低电平起始位和高电平终止位 |
| 位规则 | 表示一个二进制位，电平需要保持的特定时间 |
| 电平规则 | 高电平表示 0，低电平表示 1 |

## USART 外设（Slide 6）

使用软件控制 GPIO 生成高速的规律高低电平序列——复杂，困难。需要使用专门的硬件实现该功能。

**通用同步/异步收发器（Universal Synchronous/Asynchronous Receiver/Transmitter, USART）**：单片机中专门用于生成串口电平的外设。

编程演示：基本串口收发（[simple_serial](../examples/simple-serial.md)）。

## 非阻塞的通信过程（Slide 7）

USART 作为外设，其工作过程与 CPU 中的程序执行过程是**并行**的。CPU 执行程序是快速的，外设的工作是缓慢的：

- 波特率 115200 时，发送 "hello world\r\n" 需要的时长：

$$13 \times 10 / 115200 \approx 1.1\,\mathrm{ms}$$

- 事件循环周期小于 0.1 ms；
- **接收阻塞则更为致命**。

::: warning 原则
CPU 不能等待外设，阻塞过程应改为**等待中断**。
:::

编程演示：非阻塞的串口收发（[serial_it](../examples/serial-it.md)）。

## 不定长消息的收发（Slide 8）

发送者发送的消息长度不一定是固定的。

**串口空闲中断**：检测到**空闲帧**时触发。

**空闲帧**：时长 > 1 字节时长（含起始位、停止位）的高电平。

编程演示：带空闲中断的串口接收（[serial_idle](../examples/serial-idle.md)）。

## 中断收发的缺点（Slide 9–10）

STM32 USART 只有**一字节缓冲区**：发送数据寄存器（Transmit Data Register，**TDR**）/ 接收数据寄存器（Receive Data Register，**RDR**）。

发送时：

```
CPU 写入 TDR → USART 发出 → 触发"TDR 空"中断 → CPU 在中断中再次写入 DR
```

**发几个字节，就触发几次中断**。最后一次"TDR 空"中断中，触发 HAL_UART_TxCpltCallback。

接收时：

```
USART 写入 RDR → 触发"RDR 非空"中断 → CPU 在中断中读取 RDR
```

**收几个字节，就触发几次中断**。最后一次"RDR 非空"中断中，触发 HAL_UART_RxCpltCallback。

CPU 整个过程中只做一件事：**及时写入/读走 TDR/RDR 中的数据**。为保证及时性才需要中断。

**软件苦弱 → 硬件飞升**："及时写入/读走"操作需要专门的硬件（外设）来完成。

![Slide 11 配图：DMA 在存储器与外设间搬运数据](/rc/comm-s11-dma.png)

## DMA（Slide 11）

**直接内存访问（Direct Memory Access，DMA）**：一种可以在内存的不同地址间、或内存与其他外设之间**自动进行数据搬运**的外设。只要指定从哪里搬到哪里、搬多少、搬运由什么触发，DMA 就可以进行搬运。

适用场景：

- 通信相关外设与内存间的数据搬运；
- 大数组搬运。

## 使用 DMA 的串口消息收发（Slide 12）

| 问题 | 答案 |
| --- | --- |
| 从哪里搬到哪里 | 发送时：内存 → TDR；接收时：RDR → 内存 |
| 什么时候搬 | 当收到外设的 DMA 请求时，DMA 开始搬运（USART 作为一种外设，可以发起 DMA 请求） |
| 搬多少 | 长度由用户指定 |

DMA 在传输完成时触发中断，HAL_UART_RxCpltCallback 被调用。

::: tip 落到工程
把「空闲中断 + DMA + 循环缓冲队列 + 观察者回调」组合成可直接复用的模块，就是队内推荐精读的 [perfect_serial](../examples/perfect-serial.md)。
:::
