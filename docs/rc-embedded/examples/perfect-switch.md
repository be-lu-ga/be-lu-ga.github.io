---
type: note
domain: learn
description: 实战按键模块：20 ms 窗口 4 次采样确认、事件回调与状态机，附逐行源码与取舍。
tags: [重点]
related:
  - /rc-embedded/lectures/03-peripherals
  - /stm32/v1-drivers/10-interrupts-nvic-exti
---

# perfect_switch — 实战级按键检测模块

> 例程目录：`tutorials/perfect_switch` · 配套课件：[STM32 基础外设开发](../lectures/03-peripherals.md)（Slide 14）、[嵌入式软件设计模式](../lectures/05-design-patterns.md)
>
> **【重点内容】**（README 原文标记）：实战级的按键检测模块。规范严谨的接口设计，便于在其他项目中复用。大作业（[摇摇棒](../lectures/06-assignment.md)）的软件硬性要求"应存在对按键抖动现象的处理逻辑"即可用本模块满足。

## 功能

连续采样到多个相同（且与上一稳定状态不同）的电平，才认为发生了电平变化。规范严谨的接口设计，便于在其他项目中复用。（README 原文）

## 设计要点

- **采样节拍**：每 `SAMPLING_TIME`（5 ms）采样一次（用 `HAL_GetTick` 对齐，不阻塞）；
- **稳定窗口**：`WINDOW_TIME`（20 ms）内连续 `STABLE_CNT = WINDOW_TIME / SAMPLING_TIME = 4` 次采到与上一稳定态不同的电平，才确认状态变化并触发回调；
- **观察者模式**：业务模块通过 `Button_RegisterCallback` 注册回调，按键模块不关心按键"意味着什么"（与 [设计模式课件的演化](../lectures/05-design-patterns.md)完全同构）；
- 接口与 [perfect_serial](./perfect-serial.md) 一致：`Xxx_Register` 注册设备、`Xxx_RegisterCallback` 注册回调、`Xxx_Update` 放事件循环。

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 按键 | PA1，输入，按下为低电平 |
| LED | PA0，低电平点亮 |

## 源码（逐字收录）

`Core/Inc/button.h`：

```c
# ifndef __BUTTON_H__
# define __BUTTON_H__

# include "main.h"

typedef struct{
    GPIO_TypeDef* GPIOx;        // GPIO端口
    uint16_t GPIO_Pin;          // GPIO引脚
    GPIO_PinState last_state;   // 上一个稳定的电平状态
    uint8_t different_cnt;      // 电平改变计数器
}Button_t;

void Button_Update(void);
uint8_t Button_Register(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin);
uint8_t Button_RegisterCallback(void (*callback)(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin, GPIO_PinState trigger_state));

# endif
```

`Core/Src/button.c`：

```c
# include "main.h"
# include "button.h"

/* USER CODE BEGIN Button_Config */

# define MAX_BUTTON_NUM 10
# define MAX_CALLBACK_NUM 5
# define WINDOW_TIME 20
# define SAMPLING_TIME 5

/* USER CODE END Button_Config */

# define STABLE_CNT (WINDOW_TIME / SAMPLING_TIME)
static Button_t buttons[MAX_BUTTON_NUM];
static uint8_t button_count = 0;
static void (*user_callbacks[MAX_CALLBACK_NUM])(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin, GPIO_PinState trigger_state) = {NULL};
static uint8_t callback_count = 0;

/**
 * @brief   注册按键设备
 * @param   GPIOx   GPIO端口
 * @param   GPIO_Pin  GPIO引脚
 * @return  成功返回0，失败返回1（按键数量过多，需调大MAX_BUTTON_NUM）
 */
uint8_t Button_Register(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin){
    if(button_count >= MAX_BUTTON_NUM){
        return 1;
    }
    buttons[button_count].GPIOx = GPIOx;
    buttons[button_count].GPIO_Pin = GPIO_Pin;
    buttons[button_count].last_state = HAL_GPIO_ReadPin(GPIOx, GPIO_Pin);
    button_count++;
    return 0;
}

/**
 * @brief   注册按键事件用户回调函数
 * @param   callback  用户回调函数指针
 * @return  成功返回0，失败返回1（回调函数数量过多，需调大MAX_CALLBACK_NUM）
 */
uint8_t Button_RegisterCallback(void (*callback)(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin, GPIO_PinState trigger_state)){
    if(callback_count >= MAX_CALLBACK_NUM){
        return 1;
    }
    user_callbacks[callback_count] = callback;
    callback_count++;
    return 0;
}

/**
 * @brief   按键事件回调函数
 */
static void Button_TriggerCallback(uint8_t button_index, GPIO_PinState trigger_state){
    Button_t* button = &buttons[button_index];
    for(uint8_t i = 0; i < callback_count; i++){
        user_callbacks[i](button->GPIOx, button->GPIO_Pin, trigger_state);
    }
}

/**
 * @brief   按键任务
 * @note    应置于事件循环中
 */
void Button_Update(void){
    static uint32_t update_cnt = 0;
    if(HAL_GetTick() < (update_cnt + 1) * SAMPLING_TIME)return;
    update_cnt = HAL_GetTick() / SAMPLING_TIME;

    for(uint8_t i = 0; i < button_count; i++){
        GPIO_PinState current_state = HAL_GPIO_ReadPin(buttons[i].GPIOx, buttons[i].GPIO_Pin);
        if(current_state != buttons[i].last_state){
            buttons[i].different_cnt++;
            if(buttons[i].different_cnt >= STABLE_CNT){
                Button_TriggerCallback(i, current_state);
                buttons[i].last_state = current_state;
                buttons[i].different_cnt = 0;
            }
        }else{
            buttons[i].different_cnt = 0;
        }
    }
}
```

`Core/Src/common.c`（应用层演示）：

```c
# include "main.h"
# include "common.h"
# include "button.h"

void user_button_callback(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin, GPIO_PinState trigger_state){
    if(GPIOx == GPIOA && GPIO_Pin == GPIO_PIN_1 && trigger_state == GPIO_PIN_RESET){
        HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
    }
}

void User_Init(void){
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_RESET);

    Button_Register(GPIOA, GPIO_PIN_1);
    Button_RegisterCallback(user_button_callback);
}

void User_Tasks(void){
    Button_Update();
}
```

## 输入输出与运行方式

- **输入**：PA1 按键点按；
- **输出**：确认到的状态变化以回调形式通知应用层——演示里在"变为低电平（按下）"时翻转 PA0；
- **运行方式**：烧录后**疯狂抖动按键**、快速点按，LED 每次按下只翻转一次，无抖动误触发；
- **复用方式**：把 `button.c/button.h` 拷进新工程，改 `Button_Config` 区的参数（最大按键数 / 采样时间 / 窗口时间）即可——[perfect_serial](./perfect-serial.md) 的应用层就是这么同时用上两个模块的。
