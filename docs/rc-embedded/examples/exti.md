---
type: note
domain: learn
description: EXTI 外部中断按键的反面教材：在中断里做延时消抖，说明为什么不该这样写。
related:
  - /rc-embedded/lectures/03-peripherals
  - /stm32/v1-drivers/10-interrupts-nvic-exti
---

# exti — 外部中断按键检测（反面教材）

> 例程目录：`tutorials/exti` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（中断与外部中断节，Slide 9–11）
>
> **README 明确将其标注为反面教材**："网络上的课程多喜欢用中断实现按键检测，这是不好的。实际项目中都是用 'HAL_GPIO_ReadPin + 定时采样'。外部中断这个东西，能不用就别用。"

## 功能

外部中断实现按键检测。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| LED | PA0，推挽输出，低电平点亮 |
| 按键 | PA1，`GPIO_MODE_IT_FALLING`（下降沿触发外部中断），上拉输入，按下产生下降沿 |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"

uint32_t last_trigger_tick = 0;

void User_Init(void){
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_RESET);
}

void User_Tasks(void){

}

void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin){
    if(GPIO_Pin == GPIO_PIN_1){
        if(HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_1) == GPIO_PIN_RESET){
            if(HAL_GetTick() - last_trigger_tick >= 40)HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
        }
        last_trigger_tick = HAL_GetTick();
    }
}
```

## 输入输出与运行方式

- **输入**：PA1 按键点按（下降沿进中断）；
- **输出**：中断内用 40 ms 时间窗过滤后的翻转动作（PA0）；
- **运行方式**：烧录后点按按键观察翻转，并**有意快速抖动按键**，观察偶发的多次翻转。

## 为什么它是反面教材（README「评价」原文，逐字）

只通过"中断+延时"几乎不可能实现稳定的按键检测：

- 如果中断只能由下降沿触发，那么按键松开时候的抖动会再次产生下降沿。这个下降沿与上一次下降沿（也就是按下的时候）的时间间隔肯定能超过延时的时长；
- 如果中断由双边沿触发，那么只能通过触发中断后读取引脚电平来判断是上边沿还是下边沿。但是，**通过实验观察到了"上边沿触发后仍然读到低电平"的现象**。这种现象的存在可能是由非常迅速的抖动引起的；
- 所以按键检测必须要用那种"**多次采样到相同（且与之前的稳定电平不同）的电平才认为电平出现变化**"的方式，也就是用"HAL_GPIO_ReadPin + 定时采样"来实现。或者用最原始的"HAL_GPIO_ReadPin 两次不同 + 延时"，都比"中断+延时"更好。

::: warning 工程结论
外部中断适合的是**持续时间极短、错过就没了**的信号（如光电门计数），而不是机械按键这类"状态稳定但边沿抖动"的信号。稳定按键检测的正确姿势见 [perfect_switch](./perfect-switch.md)。
:::
