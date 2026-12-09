---
type: note
domain: learn
description: 输入捕获测距：TIM 捕获超声波回波脉宽，换算距离并处理计数器溢出。
related:
  - /rc-embedded/lectures/03-peripherals
---

# input_capture — 超声波测距（输入捕获）

> 例程目录：`tutorials/input_capture` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（计时与输入捕获节，Slide 22–24）

## 功能

基于定时器输入捕获实现的 HC-SR04 超声波模块的测距功能。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 定时器 | TIM1，`Prescaler = 72-1` → 计数频率 $1\,\mathrm{MHz}$（1 计数 = $1\,\mathrm{\mu s}$）；`Period = 65535`（最大计时 $65.535\,\mathrm{ms}$） |
| CH1（PA8） | 直接捕获，**上升沿**——保存 Echo 上升沿时刻（间接模式下 CH2 也读它） |
| CH2 | 间接捕获（`ICSELECTION_INDIRECTTI`），**下降沿**——保存 Echo 下降沿时刻 |
| Trig | PA0，输出触发脉冲 |
| 模块 | HC-SR04：Trig 收到触发后发 8 个 40 kHz 脉冲，Echo 高电平宽度 ∝ 声波往返时间 |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "tim.h"

uint16_t capture_value1 = 0;
uint16_t capture_value2 = 0;

float distance = 0.0f;

void User_Init(void){
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_SET);
    HAL_Delay(0);
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_RESET);

    __HAL_TIM_SET_COUNTER(&htim1, 0);
    HAL_TIM_Base_Start(&htim1); // 启动TIM1
    HAL_TIM_IC_Start(&htim1, TIM_CHANNEL_1); // 启动TIM1通道1输入捕获（直接模式）
    HAL_TIM_IC_Start_IT(&htim1, TIM_CHANNEL_2); // 启动TIM1通道2输入捕获（间接模式）
}

void User_Tasks(void){

}

void HAL_TIM_IC_CaptureCallback(TIM_HandleTypeDef *htim){
    if(htim->Instance == TIM1 && htim->Channel == HAL_TIM_ACTIVE_CHANNEL_2){
        capture_value1 = HAL_TIM_ReadCapturedValue(&htim1, TIM_CHANNEL_1);
        capture_value2 = HAL_TIM_ReadCapturedValue(&htim1, TIM_CHANNEL_2);
        
        distance = (float)(capture_value2 - capture_value1) * 340.0 * 100.0 / 1000000.0 / 2.0;
    }
}
```

（`tim.c` 的 `MX_TIM1_Init` 为 CubeMX 生成：CH1 直接 / 上升沿，CH2 间接 / 下降沿，PA8 输入无上下拉。）

## 输入输出与运行方式

- **输入**：PA8（TIM1_CH1）接到 HC-SR04 的 Echo；PA0 接 Trig；
- **输出**：全局变量 `distance`，单位厘米（cm）；
- **运行方式**：烧录后**在调试模式下运行**，对准障碍物，观察 `distance` 随距离变化（调试器实时查看变量，课件未接显示外设）；
- **测距公式**（与代码逐项对应）：

$$d = \frac{(t_2 - t_1)\,\mathrm{\mu s} \times 340\,\mathrm{m/s} \times 100}{10^6 \times 2}\ \mathrm{cm}$$

  其中 $\times 100$ 把米换成厘米，$10^6$ 把微秒换成秒，$/2$ 是声波往返。
- **实现要点**：一个上升沿 + 一个下降沿两次捕获相减得到脉宽，**全程硬件完成、无软件轮询**——间接捕获让一个输入脚占用了两个 CCR。

::: warning 逐字保留的细节
`User_Init` 里的触发脉冲是 `HAL_Delay(0)`——逐字保留原文。HC-SR04 要求 Trig 高电平 ≥ 10 μs，`HAL_Delay(0)` 的实际高电平宽度取决于函数调用开销，属于演示级写法；正式使用建议改用定时器输出一个精确的 10 μs 脉冲（不改例程原文，只是提醒）。
:::
