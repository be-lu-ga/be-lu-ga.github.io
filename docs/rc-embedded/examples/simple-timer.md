---
type: note
domain: learn
description: 硬件定时器闪灯：TIM 更新中断驱动 LED，替代 HAL_Delay 的阻塞循环。
related:
  - /rc-embedded/lectures/03-peripherals
---

# simple_timer — 硬件定时器闪烁小灯

> 例程目录：`tutorials/simple_timer` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（定时器节，Slide 17–21）

## 功能

使用硬件定时器实现的闪烁小灯。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 定时器 | TIM2，内部时钟 72 MHz |
| 预分频 | `Prescaler = 7200-1` → 计数频率 $72\,\mathrm{MHz} / 7200 = 10\,\mathrm{kHz}$ |
| 重装载 | `Period = 5000-1` → 每 $5000 / 10\,\mathrm{kHz} = 0.5\,\mathrm{s}$ 触发一次更新中断 |
| LED | PA0，低电平点亮 |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "tim.h"

void User_Init(void){
    HAL_TIM_Base_Start_IT(&htim2);
}

void User_Tasks(void){
    
}

void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim){
    if(htim->Instance == TIM2){
        HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
    }
}
```

（`tim.c` 的 `MX_TIM2_Init` 为 CubeMX 生成，关键参数：`Prescaler = 7200-1`、`Period = 5000-1`、向上计数。）

## 输入输出与运行方式

- **输入**：无；
- **输出**：PA0 每 0.5 s 硬件定时翻转一次（1 Hz 闪烁），节拍完全由硬件产生；
- **运行方式**：烧录后观察 LED 以精确的 1 Hz 闪烁；
- **技术要点**：与 [challenge](./challenge.md) 的软件计时对比——`HAL_TIM_Base_Start_IT` 启动后，CPU 只在中断里翻转电平，主循环 `User_Tasks` 为空。**定时精度从"软件轮询"升级到"硬件计数"**，这正是课件"软件苦弱，硬件飞升"的落地。
