---
type: note
domain: learn
description: 竞态演示：主循环与中断共享变量，复现读改写丢失并给出短临界区修复。
related:
  - /rc-embedded/lectures/03-peripherals
  - /stm32/v1-drivers/10-interrupts-nvic-exti
  - /knowledge/topics/interrupt-and-concurrency
---

# race_condition — 竞态现象演示

> 例程目录：`tutorials/race_condition` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（补充：竞态问题，Slide 27–28）

## 功能

此工程演示了硬件中断带来的"竞态"现象。（README 原文）

编译烧录，在调试模式下运行一小段时间后，查看全局变量 `counter` 的值，发现其并非为预期的 `201000`，而是略小于此值。这是 `counter++` 操作被中断打断导致的。

取消注释 `__disable_irq();` 和 `__enable_irq();`，重新编译烧录，运行一小段时间后，查看全局变量 `counter` 的值，发现其为预期的 `201000`。这表明关闭中断可以避免"竞态"现象。（README 原文，逐字）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 定时器 | TIM2，`Prescaler = 8-1` → $9\,\mathrm{MHz}$；`Period = 100-1` → **90 kHz 更新中断**（约 $11.1\,\mathrm{\mu s}$ 一次） |
| 中断任务 | 前 1000 次中断各执行 `counter++`（约 11 ms 内完成） |
| 主循环任务 | `another_counter < 200000` 期间执行 200000 次 `counter++` |

两条路径对同一个 `volatile uint32_t counter` 做 `counter++`（读-改-写三步），90 kHz 的中断极易插进主循环的读与写之间。

## 源码（逐字收录）

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"
# include "tim.h"
# include <stdatomic.h>

volatile uint32_t counter = 0;

void User_Init(void){
    HAL_TIM_Base_Start_IT(&htim2); // 启动TIM2中断
}

void User_Tasks(void){
    static uint32_t another_counter = 0;
    if(another_counter < 200000){
        // __disable_irq();
        counter++;
        // __enable_irq();
        another_counter++;
    }
}

void HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim){
    static uint32_t another_counter = 0;
    if(htim->Instance == TIM2){
        if(another_counter < 1000){
            counter++;
            another_counter++;
        }
    }
}
```

## 输入输出与运行方式

- **输入**：无（纯软件演示）；
- **输出**：调试器里观察全局变量 `counter`；
- **运行方式**（README 流程）：
  1. 编译烧录，**在调试模式下运行一小段时间后暂停**（90 kHz 中断只持续约 11 ms，之后主循环还会跑一会儿）；
  2. 查看 `counter`：预期 $200000 + 1000 = 201000$，实际**略小于此值**——主循环的"读-改-写"被打断，加法丢失；
  3. 取消注释 `__disable_irq(); / __enable_irq();`，重新编译烧录，再次观察 → `counter == 201000`；
- **结论**：关中断是避免竞态的兜底手段；课件同时指出该模式属于**读-改-写（Read-Modify-Write）**与**检查后使用（Check-Then-Act）**两类典型竞态。
