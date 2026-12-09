---
type: note
domain: learn
description: 编程挑战参考答案：三灯同闪，对比阻塞延时与定时器中断两种实现。
related:
  - /rc-embedded/lectures/03-peripherals
---

# challenge — 编程挑战参考答案：三灯同闪

> 例程目录：`tutorials/challenge` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（Slide 15 编程挑战）

## 功能

在 PA0、PA1、PA2 引脚上实现 3 个闪烁频率不同的 LED 小灯。三个小灯之间互不干扰。（README 原文）

即课件 Slide 15 的现场编程挑战：用 `HAL_GetTick` 实现亮 1 s / 灭 1 s、亮 0.5 s / 灭 0.5 s、亮 0.75 s / 灭 0.75 s 三个小灯，周而复始，不使用硬件定时器。

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| LED1 | PA0，1 s 周期 |
| LED2 | PA1，0.5 s 周期 |
| LED3 | PA2，0.75 s 周期 |

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"'

void LED_Task1(void){
    static uint32_t last_tick = 0;
    if(HAL_GetTick() - last_tick < 1000)return;
    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
    last_tick = HAL_GetTick();
}
void LED_Task2(void){
    static uint32_t last_tick = 0;
    if(HAL_GetTick() - last_tick < 500)return;
    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_1);
    last_tick = HAL_GetTick();
}
void LED_Task3(void){
    static uint32_t last_tick = 0;
    if(HAL_GetTick() - last_tick < 750)return;
    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_2);
    last_tick = HAL_GetTick();
}

void User_Init(void){
    
}

void User_Tasks(void){
    LED_Task1();
    LED_Task2();
    LED_Task3();
}
```

::: warning 逐字说明
第 3 行 `# include "common.h"'` 末尾多了一个 `'`（原文如此，逐字保留；多数编译器会在预处理阶段报错或告警，以此提醒：收录代码时连瑕疵一起保留才是"逐字"）。如需编译通过请自行去掉该字符。
:::

## 输入输出与运行方式

- **输入**：无；
- **输出**：PA0 每 1 s 翻转（2 s 一个亮灭周期）、PA1 每 0.5 s 翻转、PA2 每 0.75 s 翻转；
- **运行方式**：烧录后肉眼观察三灯节拍差异（1 : 2 : 1.333…）；
- **技术要点**：每个任务一个 `static last_tick`，用 `HAL_GetTick() - last_tick` 做非阻塞计时——**三个任务在同一个 `User_Tasks` 事件循环里"并发"跑，互不干扰**。这就是"事件循环 + 非阻塞任务"模式的最小示范，也是 [perfect_serial](./perfect-serial.md) `Serial_Update` 的组织方式。
