---
type: note
domain: learn
description: PWM 呼吸灯：定时器比较通道占空比渐变，附示波器波形与参数对照。
related:
  - /rc-embedded/lectures/03-peripherals
---

# pwm — 呼吸灯

> 例程目录：`tutorials/pwm` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（PWM 节，Slide 25–26）

## 功能

使用硬件定时器实现的简单呼吸灯。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 定时器 | TIM2 CH1，PWM1 模式，输出到 PA0（`TIM2_CH1` 复用推挽） |
| 预分频 | `Prescaler = 7200-1` → 计数频率 $10\,\mathrm{kHz}$ |
| 重装载 | `Period = 100-1` → PWM 频率 $10\,\mathrm{kHz} / 100 = 100\,\mathrm{Hz}$（高于人眼闪烁感知频率） |
| 占空比 | 由 `CCR`（`Pulse` / `__HAL_TIM_SET_COMPARE`）决定，0–100 线性变化 |

按课件公式：$CNT+1 = 100$，占空比 $50\%$ → $CCR = 50$。

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "tim.h"

uint32_t last_tick = 0;
uint16_t cmp = 0;
uint8_t direction = 1;

void User_Init(void){
    HAL_TIM_PWM_Start(&htim2, TIM_CHANNEL_1); // 启动TIM2通道1的PWM
}

void User_Tasks(void){
    uint32_t current_tick = HAL_GetTick();
    if(current_tick - last_tick < 10)return;
    last_tick = current_tick;
    
    __HAL_TIM_SET_COMPARE(&htim2, TIM_CHANNEL_1, cmp);
    if(!direction){
        if(cmp == 0)direction = 1;
        else cmp--;
    }else{
        if(cmp == 100)direction = 0;
        else cmp++;
    }
}
```

（`tim.c` 的 `MX_TIM2_Init` 为 CubeMX 生成，关键参数：`Prescaler = 7200-1`、`Period = 100-1`、`OCMode = TIM_OCMODE_PWM1`、`Pulse = 50`。）

## 输入输出与运行方式

- **输入**：无；
- **输出**：PA0 输出 100 Hz、占空比在 0→100→0 之间每 10 ms 步进 1 的 PWM 波——LED 亮度随之渐亮渐灭，**一个呼吸周期约 2 s**；
- **运行方式**：烧录后观察呼吸节律；有条件可用示波器/逻辑分析仪看 PA0 的矩形波占空比滑动；
- **技术要点**：硬件负责高频矩形波（100 Hz），软件只负责每 10 ms 改一次 CCR——"CPU 不干硬件能干的事"。
