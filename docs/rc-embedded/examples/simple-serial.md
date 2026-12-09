---
type: note
domain: learn
description: 阻塞式串口收发：HAL_UART_Transmit 与 Receive 的最小可运行版本。
related:
  - /rc-embedded/lectures/04-communication
  - /stm32/v1-drivers/13-uart-framed-protocol
---

# simple_serial — 阻塞式串口收发

> 例程目录：`tutorials/simple_serial` · 配套课件：[嵌入式设备通信](../lectures/04-communication.md)（USART 节，Slide 6）

## 功能

最简单的阻塞式串口收发：开始时发送一句 `hello world\r\n`，之后每收够 20 个字节就回传一次收到的内容。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 串口 | USART1，**115200-8-N-1** |
| 引脚 | PA9 = TX，PA10 = RX |
| 收发方式 | 均为阻塞式（`HAL_MAX_DELAY`），无中断、无 DMA |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "usart.h"

uint8_t rx_buf[20];

void User_Init(void){
    HAL_UART_Transmit(&huart1, (uint8_t *)"Hello World!\r\n", 14, HAL_MAX_DELAY);
}

void User_Tasks(void){
    HAL_UART_Receive(&huart1, rx_buf, 20, HAL_MAX_DELAY);
	HAL_UART_Transmit(&huart1, rx_buf, 20, HAL_MAX_DELAY);
}
```

（`usart.c` 为 CubeMX 生成：`BaudRate = 115200`、8 位数据、1 位停止、无校验、TX+RX 模式。）

## 输入输出与运行方式

- **输入**：串口终端发来的字节流，**每攒够 20 字节**为一包；
- **输出**：上电先发 `Hello World!\r\n`，之后把每包 20 字节原样回传；
- **运行方式**：USB 转串口接 PA9/PA10，串口终端选 115200-8-N-1；手动发 20 个字节（或连续发送攒够 20）观察回显；
- **观察点**：`User_Tasks` 里 `Receive` 阻塞等待时整个机器**真的在空等**——此时若有别的任务（比如闪灯）全都停摆。这就是课件"CPU 不能等待外设"的反面教材，升级版见 [serial_it](./serial-it.md)。
