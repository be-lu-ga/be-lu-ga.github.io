---
type: project
domain: learn
status: seedling
description: 用约 40 美元的 FPGA 学 Verilog 与 RISC-V：FemtoRV 把 400 行 RV32I 处理器放进 IceStick，开源工具链全程可复现。
tags: [开源项目, FPGA, Verilog, RISC-V, 体系结构]
related:
  - /knowledge/maps/computer-organization-map
  - /knowledge/topics/memory-and-address-space
  - /c/notes/ch01
  - /stm32/v4-platforms/29-gd32-arm-riscv
  - /projects/nand2tetris
source: https://github.com/BrunoLevy/learn-fpga
references:
  - https://github.com/BrunoLevy/learn-fpga
  - http://www.en.learn-fpga.org/
  - https://github.com/BrunoLevy/learn-fpga/tree/master/FemtoRV
created: 2026-12-10
updated: 2026-12-10
---

# 项目：Learn-FPGA / FemtoRV

> **一句话定位**：它回答「除了在模拟器里画 CPU，怎么在真实芯片上跑起一台 RISC-V 计算机」——400 行 Verilog 的 quark 核、开源综合工具链、$40 的开发板，全链路可复现。

## 1. 基本信息

| 项目 | 说明 |
| --- | --- |
| 仓库 | [BrunoLevy/learn-fpga](https://github.com/BrunoLevy/learn-fpga) |
| 作者 | Bruno Levy（法国 Inria 研究员） |
| 官方站点 | [learn-fpga.org](http://www.en.learn-fpga.org/) |
| 语言 / 工具 | Verilog、C（固件）、Makefile；yosys + nextpnr 开源综合布局布线 |
| License | BSD-3-Clause（© 2020 Bruno Levy） |
| 规模 | 约 3.8k stars、240 MB（2026-10-30 最后推送，2026-12-10 核验） |
| 难度 | ★★★★（需要数字逻辑基础、会看波形；Verilog 语法不是主要门槛） |
| 学习状态 | 计划中（2026-12-10 建档，尚未开始） |
| 硬件门槛 | 最简配置可放进 Lattice IceStick（约 $40）；进阶用 ULX3S/FOMU 等 |

## 2. 项目解决的问题

学 FPGA 的常见路径是「厂商 IDE + 现成 IP 核」，结果是：**会点灯，但说不清一个 CPU 在片内怎么取指、怎么访存**。本项目的取舍相反：

1. **处理器足够小**：`FemtoRV/RTL/PROCESSOR/femtorv32_quark.v` 是 RV32I 的 400 行实现（去掉注释与空白只剩约 100 行），整台 SoC 能塞进最小 FPGA；
2. **工具链全开源**：yosys + nextpnr + IceStorm，不依赖 Vivado/Quartus；
3. **每步都有可运行产物**：从 blinky 到 LED 矩阵，再到能跑 C 程序的 RISC-V SoC。

它不教你「如何设计高性能 CPU」，而是教你「**一个 CPU 最小能有多简单**」。

## 3. 架构与目录结构

```text
learn-fpga/
├── Basic/            # 入门：纯 Verilog 小例子
│   └── ICESTICK/{Blinker,LedMatrix,LedTerminal,Libs,Oled,Serial}
├── FemtoRV/          # 核心：RISC-V 处理器 + SoC
│   ├── RTL/
│   │   ├── PROCESSOR/   femtorv32_quark.v、petitbateau.v、gracilis/intermissum/electron/individua/tachyon/testdrive
│   │   ├── DEVICES/     UART、LED 矩阵、OLED、SPI RAM、SDCard 等外设
│   │   ├── CONFIGS/     不同开发板的引脚/时钟配置
│   │   └── femtosoc.v   把 CPU 与外设拼成 SoC
│   ├── FIRMWARE/        RISC-V 固件（C 程序、启动代码）
│   ├── BOARDS/          板卡定义
│   ├── SIM/             仿真
│   └── TOOLS/           RISC-V 工具链、烧录脚本
├── LiteX/            # 用 LiteX 生成 SoC 的进阶示例
├── Tutorials/        # Episode I / II 教程
├── Notes/            # 讲义与设计笔记
└── Attic/            # 历史版本（不建议从这里开始）
```

**FemtoRV 的命名线索**：`quark` 是最小核；`petitbateau` 是带乘除法与压缩指令（RV32IMFC）的升级版；`gracilis`、`intermissum` 等是不同流水线/配置的实验核。**先读 quark，再横向对比其它核**，差异就是「性能从哪里来」的答案。

## 4. 关键机制

### 4.1 从 blinky 建立「硬件是并行电路」的直觉

`Basic/ICESTICK/Blinker/blink.v` 只有 278 字节：

```text
module blink(input clock, output led1, led2, led3, led4, led5);
    parameter BITS = 25;
    reg [BITS-1:0] counter;
    always @(posedge clock) counter <= counter + 1;
    assign {led5, led4, led3, led2, led1} = counter[BITS-1:BITS-5];
endmodule
```

关键点：`always @(posedge clock)` 描述的是**寄存器**，`assign` 描述的是**连线**。计数器每个时钟沿加一，LED 取高位——**不是「循环延时」，而是分频**。这个区别是从 MCU 思维切到 FPGA 思维的第一道坎。

### 4.2 quark：一条指令的完整旅程

`femtorv32_quark.v` 把 RV32I 拆成「取指 → 译码 → 执行 → 写回」的组合逻辑：

- 指令按 5 种立即数格式（I/S/B/U/J）解出；
- 10 类指令用一组 `isLoad/isALUimm/isStore/isALUreg/isSYSTEM/isJAL/isJALR/isLUI/isAUIPC/isBranch` 信号区分；
- 寄存器堆 32×32，`writeBack && rdId != 0` 时才写（x0 恒零靠这个条件保证）；
- ALU 复用同一个加法器：`aluIn1 = rs1`，`aluIn2 = isALUreg|isBranch ? rs2 : imm`；减法用 33 位减法同时产出 `LT/LTU/EQ`——**比较指令不需要单独的比较器**。

### 4.3 SoC 与外设

`femtosoc.v` 把 CPU、RAM、UART、定时器、LED 矩阵（MAX7219）、OLED（SSD1351）、SPI RAM、SDCard 挂到同一套地址译码上。**最简配置 <1280 LUT，正好进 IceStick**——这个「LUT 预算」是理解 FPGA 资源约束的最好练习。

## 5. 源码导读

### 5.1 `FemtoRV/RTL/PROCESSOR/femtorv32_quark.v`（约 420 行）

- 顶部：`module femtorv32_quark(input clk, reset, ...);` 与参数（复位地址、内存大小）；
- 中段：指令字段拆分与立即数扩展；
- 寄存器堆：`reg [31:0] registers[31:0];` 双读口 + 单写口；
- ALU：`aluPlus = aluIn1 + aluIn2; aluMinus = {1'b0,aluIn1} - {1'b0,aluIn2};` 用最高位与低 32 位同时得到借位；
- 阅读顺序：**先看寄存器堆与 ALU，再看控制信号译码，最后看 PC 更新**。

### 5.2 `Basic/ICESTICK/Blinker/blink.v`（如上，278 字节）

阅读要点：对比 `Blinker`、`LedMatrix`、`Oled` 三个例子，观察「引脚时序协议」如何用状态机写成 Verilog——这就是软件视角的「驱动」。

### 5.3 `FemtoRV/RTL/femtosoc.v`

- 例化 CPU、RAM 与外设；
- 地址译码决定「访问落到哪个设备」；
- 阅读要点：**对照本站 [MMIO](/concepts/mmio) 概念**——SoC 里的地址映射就是 MMIO 的硬件版本。

### 5.4 `FemtoRV/FIRMWARE/`（C 固件）

- 启动代码、`main()`、外设驱动头文件；
- 阅读要点：RISC-V 的启动流程（设置栈指针、跳 `main`）与 Cortex-M 的 `Reset_Handler` 是同构的，可对照 [STM32 启动与链接脚本](/stm32/v0-foundations/06-linker-startup-map)。

### 5.5 `Tutorials/`（Episode I / II）

- Episode I：从 blinky 一路到能跑 RISC-V；
- Episode II：进入流水线与更完整的 SoC 扩展（具体章节以仓库 `Tutorials/` 目录为准）；
- 阅读要点：教程与 `FemtoRV/` 源码是配套的，**先跑通教程的每个 checkpoint，再去读对应 RTL**。

## 6. 学习路径

**前置**：数字逻辑（门、触发器、时序）；[C 语言 ch01 计算机基础](/c/notes/ch01) 的二进制/位运算；最好有 [Nand2Tetris](/projects/nand2tetris) 的 HDL 经历（不必需）。

**推荐路径**：

1. **买板 + 装工具链**：IceStick + yosys/nextpnr/IceStorm，先跑通 `Basic/ICESTICK/Blinker`；
2. **照教程走 Episode I**：blinky → LED 矩阵 → 串口 → RISC-V SoC；
3. **读 quark 并改它**：试着加一条指令（如 `MUL`），用仿真验证；
4. **对照真实 CPU**：把 quark 与 Cortex-M0 的取指/流水线做对比，理解「为什么 MCU 要流水线」。

## 7. 适合谁 / 不适合谁

- **适合**：想从「会用 MCU」进阶到「理解 CPU 内部」的人；准备数字 IC/体系结构方向、想要一个能写进简历的 RISC-V 项目的人；喜欢「全开源工具链、可复现」的工程派。
- **不适合**：只想学 Verilog 语法的人（语法在这里只是工具）；没有板子且不想买的人（纯仿真能跑，但体验差很多）；追求高性能 CPU 设计的人（quark 是教学核）。

## 8. 与本站知识网络的关联

| 关系 | 节点 | 理由 |
| --- | --- | --- |
| 直接 | [计算机组成与运行原理 MOC](/knowledge/maps/computer-organization-map) | quark 是「取指-译码-执行-访存-写回」的最小硬件实例，正好补上 MOC 里「模拟器 CPU → 真实 FPGA」这一环。 |
| 直接 | [内存与地址空间](/knowledge/topics/memory-and-address-space) | SoC 的地址译码、SPI RAM 外扩、SDCard 块访问，是「地址空间如何被硬件切分」的实物版。 |
| 前置 | [C 语言 ch01 计算机基础](/c/notes/ch01) | 位运算、补码、指令字段拆分都建立在这套表示上；读 RTL 前先确认这些直觉。 |
| 主题相似 | [GD32 的 ARM 与 RISC-V](/stm32/v4-platforms/29-gd32-arm-riscv) | 同一颗芯片的两种内核视角，可对照「RV32I 与 Cortex-M 的指令/寄存器差异」。 |
| 项目关联 | [Nand2Tetris](/projects/nand2tetris) | 两者是同一条「从门到 CPU」路线的模拟器版与实物版；先 Nand2Tetris 建立抽象，再 learn-fpga 落到硅片。 |

## 9. 延伸阅读

- 仓库主页：<https://github.com/BrunoLevy/learn-fpga>
- 项目官网（教程与讲义）：<http://www.en.learn-fpga.org/>
- FemtoRV 目录：<https://github.com/BrunoLevy/learn-fpga/tree/master/FemtoRV>
- LiteX 进阶示例：<https://github.com/BrunoLevy/learn-fpga/tree/master/LiteX>
- yosys：<https://github.com/YosysHQ/yosys>；nextpnr：<https://github.com/YosysHQ/nextpnr>

> **待核实**：仓库约 240 MB，含历史版本与工具链二进制，clone 较慢；只想读 RTL 可用 sparse-checkout 只取 `FemtoRV/RTL/` 与 `Tutorials/`。