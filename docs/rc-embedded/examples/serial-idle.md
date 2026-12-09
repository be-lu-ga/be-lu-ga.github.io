---
type: note
domain: learn
description: 空闲中断变长接收：IDLE 配 DMA 收整包，讲清读 SR 再读 DR 的清除序列。
related:
  - /rc-embedded/lectures/04-communication
  - /stm32/v1-drivers/14-dma
  - /knowledge/topics/communication-and-buffers
---

# serial_idle — 空闲中断可变长接收

> 例程目录：`tutorials/serial_idle` · 配套课件：[嵌入式设备通信](../lectures/04-communication.md)（不定长消息的收发节，Slide 8）

## 功能

基于空闲中断的可变长消息接收。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 串口 | USART1，115200-8-N-1，PA9 = TX，PA10 = RX |
| 接收方式 | `HAL_UARTEx_ReceiveToIdle_IT`——收到**空闲帧**（时长 > 1 字节时长的高电平）即触发 `RxEventCallback`，消息长度可变 |
| LED | PA0，500 ms 翻转一次（非阻塞演示） |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "usart.h"

uint8_t rx_buf[64];

void User_Init(void){
    HAL_UART_Transmit_IT(&huart1, (uint8_t *)"Hello World!\r\n", 14);
    HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
}

void User_Tasks(void){
    static uint32_t last_tick = 0;
    if(HAL_GetTick() - last_tick >= 500){
        last_tick = HAL_GetTick();
        HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
    }
}

void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size){
    if(huart == &huart1){
        HAL_UART_Transmit_IT(&huart1, rx_buf, Size);
        HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
    }
}
```

（`usart.c` 为 CubeMX 生成，参数与 [serial_it](./serial-it.md) 相同。）

## 输入输出与运行方式

- **输入**：串口发来的**任意长度**消息（≤ 64 字节，两次发送间要有帧间空闲）；
- **输出**：把收到的每条消息按实际长度 `Size` 原样回传；
- **运行方式**：串口终端 115200 接上后，随手发 "hi"、再发一条 60 字节长消息——两次都整条回显，不用凑字节数；
- **技术要点**：与 [serial_it](./serial-it.md) 的固定 20 字节相比，**空闲中断把"分帧"交给了线路本身的静默**，这是不定长协议（如 AT 指令、自定义帧）接收的基础；缓冲区**单份复用**（回调处理完才能收下一条）则由 [perfect_serial](./perfect-serial.md) 的循环队列解决。
