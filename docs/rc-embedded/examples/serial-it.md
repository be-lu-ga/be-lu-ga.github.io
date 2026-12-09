---
type: note
domain: learn
description: 中断式串口收发：接收中断配环形缓冲，避免阻塞与丢字节。
related:
  - /rc-embedded/lectures/04-communication
  - /stm32/v1-drivers/13-uart-framed-protocol
---

# serial_it — 中断式串口收发

> 例程目录：`tutorials/serial_it` · 配套课件：[嵌入式设备通信](../lectures/04-communication.md)（非阻塞的通信过程节，Slide 7）

## 功能

基于 TDR 空中断和 RDR 非空中断的串口收发，效果与 simple_serial 相同。额外添加一个闪烁小灯，体现基于中断的串口收发的非阻塞特性。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 串口 | USART1，115200-8-N-1，PA9 = TX，PA10 = RX |
| 中断 | USART1 全局中断使能（CubeMX `NVIC`；TDR 空 / RDR 非空事件在 HAL 内部处理） |
| LED | PA0，500 ms 翻转一次（用 `HAL_GetTick`，非阻塞） |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "usart.h"

uint8_t rx_buf[20];

static void led_task(void){
    static uint32_t last_tick = 0;
    if(HAL_GetTick() - last_tick >= 500){
        last_tick = HAL_GetTick();
        HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
    }
}

void User_Init(void){
    HAL_UART_Transmit_IT(&huart1, (uint8_t *)"Hello World!\r\n", 14);
    HAL_UART_Receive_IT(&huart1, rx_buf, 20);
}

void User_Tasks(void){
    led_task();
}

void HAL_UART_RxCpltCallback(UART_HandleTypeDef *huart){
    if(huart == &huart1){
        HAL_UART_Transmit_IT(&huart1, rx_buf, 20);
        HAL_UART_Receive_IT(&huart1, rx_buf, 20);
    }
}
```

（`usart.c` 为 CubeMX 生成，参数与 [simple_serial](./simple-serial.md) 相同，另加 `HAL_NVIC_EnableIRQ(USART1_IRQn)`。）

## 输入输出与运行方式

- **输入**：串口字节流，每 20 字节触发一次接收完成中断；
- **输出**：上电非阻塞发送 `Hello World!\r\n`；每收够 20 字节，中断回调里非阻塞回传；**同时 PA0 每 500 ms 翻转**；
- **运行方式**：同 [simple_serial](./simple-serial.md) 接线与波特率；区别是**不用发数据也能看到 LED 稳定闪烁**——串口收发不再阻塞主循环；
- **观察点**：收 20 个字节就触发 20 次 RDR 中断（每字节一次）——这正是课件"发/收几个字节就触发几次中断"的缺点现场，解法是 DMA（[串口通信课 Slide 11–12](../lectures/04-communication.md)）与最终形态 [perfect_serial](./perfect-serial.md)。
