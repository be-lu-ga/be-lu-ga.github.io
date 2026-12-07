---
title: CLion + CubeMX 操作指南
pageClass: stm32
---

# 🔧 CLion + STM32CubeMX 操作指南

> 本页是**本站附加的**操作指南，不属于上游教程原文。
> 上游《通往单片机之路》主线用 `arm-none-eabi-gcc` + CMake + OpenOCD 手工搭环境，
> 这套工具链恰好就是 CLion 的官方原生路线，所以两者能直接对接。

## 为什么要单独写这一页

教程第 5 章让你手装五件东西：交叉编译器、make、OpenOCD、ST-LINK 驱动、SWD 接线。

CLion 的路线把前四件**打包成一个安装包**，还额外送你图形化下载和单步调试。

| 教程第 5 章做法 | CLion 做法 | 差别 |
| --- | --- | --- |
| 手装 Arm GNU Toolchain | 装 **STM32CubeCLT**（自带 `arm-none-eabi-gcc`） | 少装一个 |
| 手装 xPack make | CubeCLT 自带 **Ninja** | 不用 make |
| 手装 xPack OpenOCD | CubeCLT 自带 **ST-LINK GDB server**，也可另装 OpenOCD | 二选一 |
| 手装 ST-LINK 驱动 | 仍需装 **STSW-LINK009** | 一样要装 |
| 手敲 `make flash` | 点一下 ▶ 按钮 | 图形化 |
| 手敲 `arm-none-eabi-gdb` | 直接打断点、看寄存器、看外设 | 强很多 |

**一句话**：教程讲的是「四步构建」的原理，CLion 只是把命令换成按钮，底层一步都没少。

## 准备清单

装三样东西，顺序不能乱。

| 顺序 | 软件 | 作用 | 下载 |
| --- | --- | --- | --- |
| 1 | **STM32CubeMX** | 图形化配引脚、时钟，生成初始化代码 | [st.com](https://www.st.com/en/development-tools/stm32cubemx.html) |
| 2 | **STM32CubeCLT** | 命令行工具集：GCC、GDB、CMake、Ninja、SVD | [st.com](https://www.st.com/en/development-tools/stm32cubeclt.html) |
| 3 | **CLion** 2025.1.1 或更新 | IDE 本体 | [jetbrains.com](https://www.jetbrains.com/clion/) |

**关于钱**：CLion 自 **2025.1.1** 起对**非商业用途免费**。学生、个人学习、开源项目都算非商业。首次启动选 `Non-commercial use` 登录 JetBrains 账号即可。你有 GitHub Education，也可以直接申请学生授权。

**CubeCLT 里到底有什么**：`GNU-tools-for-STM32`（编译器）、`CMake`、`Ninja`、`STLink-gdb-server`、`STM32CubeProgrammer`、`SVD`（外设寄存器定义）。装它一个，编译调试全齐。

**还要单独装 ST-LINK 驱动**：正版 ST-Link 装 [STSW-LINK009](https://www.st.com/en/development-tools/stsw-link009.html)。这一步 CubeCLT 不替你做，教程第 5 章第四步讲的就是它。

## 路线一：打开教程自带的例程

教程的 `examples/` 是**纯 CMake 工程**，没有 `.ioc` 文件。所以不要走 CubeMX 那套，直接开文件夹。

```bash
# 先把上游仓库的 examples 拉下来（本站没导入这部分）
cd 你的工作目录
git clone --filter=blob:none --sparse --depth 1 https://github.com/zhuguang-ZFG/STM32.git
cd STM32
git sparse-checkout set examples
```

然后在 CLion 里 `文件 → 打开`，选中 `examples/gpio-blink` 这个**目录**。

CLion 会自动识别 `CMakeLists.txt` 并加载。如果提示工具链不对，去配置（见下一节）。

**这类工程不用 CubeMX**，配置是手写的 `main.c`。想改引脚就直接改代码，没有图形界面。

## 路线二：用 CubeMX 新建工程（推荐日常用）

这是 CLion 官方主推的方式，也是你实际开发最常用的。

### 第一步：在 CLion 里起一个 STM32CubeMX 项目

`文件 → 新建 → 项目`，类型选 **STM32CubeMX**。

CLion 会帮你拉起 CubeMX 窗口。跟着走：

1. 点 **Access to MCU Selector**（访问 MCU 选择器）
2. 搜你的芯片型号，比如 `STM32F407ZGT6` 或 `STM32F103C8`
3. 点右上角 **Start Project**
4. 进入 **Pinout & Configuration**，配引脚、时钟、外设
5. 切到 **Project Manager** 标签
6. **Toolchain / IDE 下拉框必须选 `CMake`** ← 最容易漏的一步
7. 填 **Project Name**
8. 点右上角 **GENERATE CODE**

生成完成后，复制 **Toolchain Folder Location** 那个路径，粘回 CLion 的新建项目对话框，点 **Proceed**。

> ⚠️ **项目名绝对不能含中文、空格、特殊字符**。
> `智能车底盘` ✗ &nbsp;&nbsp; `smartcar-chassis` ✓
> 这是 CLion 官方明说的限制，中文路径会在 CMake 生成阶段直接崩。

### 第二步：把 CLion 的编译器指到 CubeCLT

`设置 → 构建、执行、部署 → 工具链`，点 `+` 加一个，类型选 **System**（或 Custom），按下表填：

| 字段 | 填什么 |
| --- | --- |
| 名称 | `STM32CubeCLT` |
| CMake | `...\STM32CubeCLT\CMake\bin\cmake.exe` |
| 构建工具 | `...\STM32CubeCLT\Ninja\bin\ninja.exe` |
| C 编译器 | `...\STM32CubeCLT\GNU-tools-for-STM32\bin\arm-none-eabi-gcc.exe` |
| C++ 编译器 | `...\STM32CubeCLT\GNU-tools-for-STM32\bin\arm-none-eabi-c++.exe` |
| 调试器 | 留空（用 CLion 自带的 ARM GDB） |

路径里的 `...` 是 CubeCLT 的安装目录，Windows 常见位置是 `C:\Program Files\STMicroelectronics\STM32Cube\STM32CubeCLT_1.x.x\`。

**三个坑**：

- 路径**不能含空格**（`C:\Program Files` 也可能出问题，必要时装到 `D:\ST\`）
- 填完点 **Apply** 后，去 `CMake 配置` 里把该工具链选上，否则仍在用系统 gcc
- 改完工具链必须 **重置 CMake 缓存**（`工具 → CMake → 重置缓存并重新加载`），否则还是老配置

### 第三步：配下载与调试

CLion 对 CubeMX 工程会**自动创建** `OpenOCD Download & Run` 配置。打开 `运行 → 编辑配置` 检查：

| 设置项 | 值 |
| --- | --- |
| 调试服务器 | OpenOCD 或 ST-LINK GDB server |
| 板配置文件 | 选你芯片的 `.cfg`，如 `stm32f4x.cfg` |
| 接口 | **SWD**（不是 JTAG） |
| 速度 | 先设 **1000 kHz**，不稳再降到 480 kHz |

**板配置文件选不到怎么办**：点旁边的魔术棒按钮选标准配置。如果 CLion 找不到 OpenOCD 的 `scripts` 目录，去 `设置 → 构建、执行、部署 → 嵌入式开发` 手动指。

**想改配置又不影响别的项目**：用 **「复制到项目并使用」**，`.cfg` 会复制进工程树，随便改。

### 第四步：编译、下载、调试

| 操作 | 按钮 | 底层发生了什么 |
| --- | --- | --- |
| 编译 | 🔨 小锤子 | `cmake --build`，Ninja 干活 |
| 运行 | ▶ 绿色三角 | 编译 → 下载固件 → 复位 → 跑 |
| 调试 | 🐞 虫子 | 编译 → 下载 → 复位 → 挂 GDB → 停在 `main` |

调试时你能用 CLion 的完整能力：

- **外设视图**：实时看 GPIO/定时器/串口寄存器，比 Keil 的 Peripherals 窗口好用
- **内存视图**：看任意地址的原始字节
- **反汇编**：C 源码和汇编对照
- **实时监视**：不用暂停就能看变量刷新
- **HardFault 自动解码**：栈帧、出错地址、对应源码行

> 外设视图依赖 **SVD 文件**，在 `STM32CubeCLT\STMicroelectronics_CMSIS_SVD\` 下。装 CubeCLT 这一步就是为它。

## 改代码的铁律：USER CODE 保护区

CubeMX 重新生成代码时，会**覆盖**你手写的部分。

**保命写法**：所有自己的代码塞进 `USER CODE BEGIN` 和 `USER CODE END` 之间。

```c
/* USER CODE BEGIN 2 */
Motor_Init();          // ← 只有这段是安全的
/* USER CODE END 2 */

while (1)
{
  /* USER CODE BEGIN WHILE */
  Motor_Spin();
  /* USER CODE END WHILE */

  /* USER CODE BEGIN 3 */
  /* USER CODE END 3 */
}
```

**区外的代码，重新生成一次就没了。** 改完在 CubeMX 里点了 Generate，回来代码消失，就是这个原因。

**加新文件**：放 `Src/` 和 `Inc/` 目录。别乱建子目录，CLion 的 CMake 默认不递归扫描。

**要多个 .c 文件**：CubeMX 生成的 `CMakeLists.txt` 里有 `file(GLOB ...)`，新增 `.c` 后需要**重新生成代码**或在 CMake 里手动加。改完记得重置缓存。

## 和教程的对应关系

教程章节 ↔ CLion 操作，一一对得上：

| 教程章节 | 讲什么 | 在 CLion 里对应 |
| --- | --- | --- |
| [第 0 章 点灯](/stm32/onramp/00-from-box-to-blink) | 第一次烧录 | 新建项目 → 生成 → 点 ▶ |
| [第 5 章 工具链](/stm32/v0-foundations/05-toolchain-four-steps) | 四步构建 | 全部由 CLion 后台执行 |
| [第 7 章 构建系统](/stm32/v0-foundations/07-build-systems-legacy) | CMake 原理 | CubeMX 直接生成 CMake 工程 |
| [第 8 章 时钟树](/stm32/v1-drivers/08-architecture-memory-clock) | RCC 配置 | CubeMX 的 **Clock Configuration** 页 |
| [第 9 章 GPIO](/stm32/v1-drivers/09-gpio) | 推挽/开漏 | CubeMX 点引脚 → 选 GPIO_Output |
| [第 10 章 中断](/stm32/v1-drivers/10-interrupts-nvic-exti) | NVIC/EXTI | CubeMX 的 **NVIC** 页勾使能 |
| [第 12 章 PWM](/stm32/v1-drivers/12-timers-pwm) | 定时器 | CubeMX 的 **Timers** 页配通道 |
| [第 13 章 串口](/stm32/v1-drivers/13-uart-framed-protocol) | UART 成帧 | CubeMX 的 **Connectivity** 页 |
| [第 20 章 调试](/stm32/v2-reliability/20-debug-performance) | 调试与性能 | CLion 调试器 + 外设视图 |

**关键认知**：CubeMX 只管**初始化代码生成**，不管你的业务逻辑。

它替你写 `MX_GPIO_Init()`、`MX_USART1_UART_Init()` 这些函数，正文的算法、状态机、协议处理还是你自己写。

所以教程里那些寄存器位域分析，**依然要读**——出问题时 CubeMX 不会告诉你 `MODER` 第几位配错了。

## 常见故障排查

| 现象 | 真正原因 | 怎么修 |
| --- | --- | --- |
| `CMake Error: could not find compiler` | 工具链没指到 CubeCLT | 按上面第三步重填，**重置缓存** |
| 编译出来是 x86 的 | `CMAKE_SYSTEM_NAME` 没设成 Generic | 重置 CMake 缓存 |
| 点 ▶ 提示 `No target connected` | SWD 接线/驱动/供电问题 | 查 BOOT0=0、PA13/PA14 未被占用、驱动无感叹号 |
| 提示 `OpenOCD not found` | 路径没配 | `设置 → 嵌入式开发` 手动指 `openocd.exe` |
| 中文项目名生成失败 | CubeMX 限制 | 改名成英文 |
| 重新 Generate 后代码没了 | 写在 USER CODE 区外 | 挪进保护区 |
| 调试卡在 `HardFault_Handler` | 空指针/栈溢出/时钟没使能 | 用 CLion 的 HardFault 解码看栈帧 |
| 外设视图是空的 | SVD 文件没加载 | 检查 `设置 → 嵌入式开发 → SVD` 路径 |
| **CH340/串口收不到数据** | **CLion 不是串口终端** | 用 **PuTTY** 或 **SSCOM** 单独开串口 |

**最后一条最容易懵**：CLion 负责编译和下载，**不负责看串口输出**。

想看 `printf` 的内容，要么在调试时用 CLion 的 Console，要么另开一个串口助手（波特率跟代码里 `MX_USART1_UART_Init` 配的一致，教程例程常用 115200）。

## 两条路怎么选

| 场景 | 走哪条路 |
| --- | --- |
| 跟着教程跑例程 | **路线一**，直接开 `examples/` 文件夹 |
| 自己写新项目 | **路线二**，CubeMX 生成 |
| 学习寄存器原理 | 两条都不够，要配合教程正文读数据手册 |
| 参加电赛快速搭原型 | **路线二**，CubeMX 配外设最快 |
| 想彻底搞懂启动过程 | 路线一 + 第 6 章链接脚本 |

## 参考来源

- [CLion · STM32CubeMX 项目（官方）](https://www.jetbrains.com/help/clion/embedded-stm32.html)
- [CLion · OpenOCD 支持（官方）](https://www.jetbrains.com/help/clion/openocd-support.html)
- [CLion · 嵌入式开发总览（官方）](https://www.jetbrains.com/help/clion/embedded-overview.html)
- [CLion 非商业免费公告](https://blog.jetbrains.com/clion/2025/05/clion-is-now-free-for-non-commercial-use/)
- [STM32CubeCLT 数据手册](https://www.st.com/resource/en/data_brief/stm32cubeclt.pdf)

> 本页基于 CLion 2026.x 官方文档整理（2026-12 核对）。
> 官方**不支持**的芯片：STM32MP1 系列、F7 双核、H7S 等 Bootflash 型号、L5/U5 等 TrustZone 型号。
> 教程主体用的 F407 / F103 都在支持范围内。
