---
type: note
domain: learn
description: GPIO 输入例程：按键控制 LED，对照轮询读引脚与 HAL_GPIO_ReadPin。
related:
  - /rc-embedded/lectures/03-peripherals
  - /stm32/v1-drivers/09-gpio
---

# input — GPIO 输入：按键控制 LED

> 例程目录：`tutorials/input` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（GPIO 输入节）

## 功能

简单的 GPIO 输入示例：按钮按下时小灯亮，按钮松开时小灯灭。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| LED | PA0，推挽输出，低电平点亮 |
| 按键 | PA1，输入（板载上拉，按下为低电平） |
| 主控 | STM32F103 |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"

void User_Init(void){
    
}

void User_Tasks(void){
    GPIO_PinState now_state = HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_1);
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, now_state);
}
```

## 输入输出与运行方式

- **输入**：PA1 上的按键电平（按下 = 低电平）；
- **输出**：PA0 直接跟随 PA1 的电平——按下时输出低 → LED 亮；松开时输出高 → LED 灭；
- **运行方式**：烧录后**按住**按键观察 LED 亮灭（松手即灭，不是自锁开关）；
- **观察点**：这是最"直白"的输入→输出映射。快速点按会看到灯闪烁不稳——机械抖动引入的误动作，这正是下一站 [toggle_switch](./toggle-switch.md) 要解决的问题。
