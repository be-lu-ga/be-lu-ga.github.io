---
type: note
domain: learn
description: 延时消抖版按键：用 10 ms 延时确认抖动，暴露阻塞在实时系统中的代价。
related:
  - /rc-embedded/lectures/03-peripherals
  - /rc-embedded/examples/perfect-switch
---

# toggle_switch — 按键检测 + 延时消抖

> 例程目录：`tutorials/toggle_switch` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（按键抖动节，Slide 12）

## 功能

基于 HAL_GPIO_ReadPin 的按键检测，带延时消抖。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| LED | PA0，低电平点亮 |
| 按键 | PA1，输入，按下为低电平 |
| 消抖方式 | 检测到电平变化后 `HAL_Delay(19)` 忽略后续抖动（抖动通常发生在 20 ms 以内） |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"

GPIO_PinState last_result = GPIO_PIN_SET;

void User_Init(void){
    
}

void User_Tasks(void){
    GPIO_PinState result = HAL_GPIO_ReadPin(GPIOA, GPIO_PIN_1);
    if(result != last_result){
        if(result == GPIO_PIN_RESET){
            HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
        }
        HAL_Delay(19);
    }
    last_result = result;
}
```

## 输入输出与运行方式

- **输入**：PA1 按键点按；
- **输出**：**每按下一次**，PA0 翻转一次（像自锁开关：按一下亮，再按一下灭）；松开时的抖动变化不触发翻转（只有 `RESET` 沿才翻转）；
- **运行方式**：烧录后连续点按按键，观察 LED 状态切换是否稳定；
- **代价**：`HAL_Delay(19)` 是**阻塞**的——消抖期间主循环完全停摆。课件在下一节明确指出这是要被淘汰的写法，非阻塞版本见 [perfect_switch](./perfect-switch.md)（连续采样确认）。
