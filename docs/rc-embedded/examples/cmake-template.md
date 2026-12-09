---
type: note
domain: learn
description: STM32F103 HAL 最小工程：CMake 与 ninja 构建、链接脚本和清理/烧录脚本。
related:
  - /rc-embedded/lectures/02-environment
---

# cmake_template — STM32 HAL 工程模板

> 例程目录：`tutorials/cmake_template` · 配套课件：[嵌入式开发导论](../lectures/01-intro.md)、[开发环境搭建](../lectures/02-environment.md)

## 功能

一个简单的 STM32 HAL 库工程模板，实现了一个简单的点灯操作（PA0 输出低电平）。（README 原文）

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 主控 | STM32F103（C8T6 小蓝板系列） |
| LED | PA0，推挽输出，**低电平点亮**（`GPIO_PIN_RESET` 时导通） |
| 工程组织 | CubeMX 生成 + CMake（`CMakeLists.txt` / `CMakePresets.json` / `cmake/`），工具链 arm-none-eabi-gcc + ninja |

## 源码（逐字收录）

业务逻辑放在 `common.c` 中（README 原文）。`main.c` 在 USER CODE 区调用 `User_Init()` 与 `User_Tasks()`：

`Core/Src/common.c`：

```c
# include "main.h"
# include "common.h"

void User_Init(void){
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_RESET);
}

void User_Tasks(void){
    
}
```

`Core/Inc/common.h`：

```c
# ifndef __COMMON_H__
# define __COMMON_H__

void User_Init(void);
void User_Tasks(void);

# endif
```

## 输入输出与运行方式

- **输入**：无；
- **输出**：PA0 持续输出低电平，LED 常亮；
- **运行方式**（README + `flash.bat` 原文）：
  1. 复制本工程用于开始新工程之前，先执行 `clean.bat` 清理旧的编译中间文件；
  2. CMake 配置 + 构建，生成 `build/Debug/cmake_template.elf`；
  3. 烧录：双击 `flash.bat`（先检查使用的调试器是 STLink 还是 DAP-Link），其内容：

     ```bash
     openocd -f interface/stlink-v2.cfg -f target/stm32f1x.cfg -c "program build/Debug/cmake_template.elf verify reset exit"
     ```

     即 OpenOCD 经 ST-Link 完成「写入 + 校验 + 复位运行」；DAP-Link 需把接口配置换成 `cmsis-dap.cfg`；
  4. 现象：小蓝板 PA0 上的 LED 常亮。

::: tip 后续例程
本模板的 `User_Init / User_Tasks` 结构贯穿全部例程（[input](./input.md) 起步），也是队内"业务逻辑与 CubeMX 生成代码分离"的约定。
:::
