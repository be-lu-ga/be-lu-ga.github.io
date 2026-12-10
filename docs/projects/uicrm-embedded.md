---
type: project
domain: learn
status: seedling
description: 北师港浸大 UIC 战队开源的 RoboMaster 嵌入式固件：CMake 组织、多板卡分层、RTOS 任务化，是学完 STM32 后读真实工程的最佳样本。
tags: [开源项目, 嵌入式, RoboMaster, STM32, FreeRTOS]
related:
  - /knowledge/topics/communication-and-buffers
  - /knowledge/maps/embedded-systems-map
  - /c/notes/ch07
  - /stm32/v3-rtos/22-tasks-tcb-scheduler
source: https://github.com/UIC-RoboMaster/UICRM-Embedded
references:
  - https://github.com/UIC-RoboMaster/UICRM-Embedded
  - https://github.com/UIC-RoboMaster/UICRM-Embedded/tree/main/boards
created: 2026-12-10
updated: 2026-12-10
---

# 项目：UICRM-Embedded

> **一句话定位**：这不是「教学 demo」，而是一支 RoboMaster 战队真实上场的 STM32 固件——用它练习「读陌生工程」比练习「从零写外设」更接近实际工作。

## 1. 基本信息

| 项目 | 说明 |
| --- | --- |
| 仓库 | [UIC-RoboMaster/UICRM-Embedded](https://github.com/UIC-RoboMaster/UICRM-Embedded) |
| 维护方 | 北师港浸大（BNBU-UIC）RoboMaster 战队 |
| 语言 / 构建 | C / C++，CMake + GNU Arm 工具链 |
| License | GPL-3.0（**传染性许可证，只能参考学习，不能拷进闭源项目**） |
| 规模 | 约 18 stars、9.4 MB（2026-12-10 核验） |
| 难度 | ★★★★（需要 STM32 外设、RTOS、CAN、电机控制基础） |
| 学习状态 | 计划中（2026-12-10 建档，尚未开始） |

## 2. 项目解决的问题

大部分 STM32 教程是「点灯 → 串口 → 定时器」的单文件流程，而真实机器人固件要同时处理：

1. **多板卡**：主控、云台、底盘、发射机构各一块板，通过 CAN 互联；
2. **实时性**：控制环与通信环必须在固定周期内完成，不能被阻塞；
3. **可维护性**：同一套驱动要在 F103/F407/F427/F446/H723 五种 MCU 上编译；
4. **安全性**：失控检测、超电管理、裁判系统数据校验。

本仓库把这四件事拆成了可读的目录结构，是「从教学代码跨到工程代码」的桥梁。

## 3. 架构与目录结构

README 画了一个带 `uicrm/` 外层的树，但**仓库根目录实际是扁平的**（以 `main` 分支为准）：

```text
UICRM-Embedded/
├── CMakeLists.txt        # 顶层构建入口
├── Doxyfile              # 文档生成配置
├── boards/               # 板级支持与通用库
│   ├── base/             # 基础封装（时钟、延时、断言等）
│   ├── platform/         # 芯片平台适配
│   ├── algorithm/        # 算法库：AHRS、QEKF、PID、CRC、功率限制
│   ├── drivers/          # 外设与器件驱动：电机、IMU、CAN、OLED、超电……
│   ├── components/       # 组件
│   └── third_party/      # 第三方库（CMSIS-DSP 等）
├── cmake/                # 工具链文件（arm-none-eabi）
├── examples/             # 最小示例工程
├── openocd/              # 烧录配置（按芯片系列分目录）
└── programs/             # 各机器人整机工程
    ├── Ares/             # 步兵（云台 + 底盘）
    ├── BulletExchanger/  # 弹丸交换
    ├── Cakey/            # 工程
    ├── DGStandard/       # 平衡步兵
    ├── Hero/             # 英雄
    └── Neo/              # 哨兵
```

**分层原则**：`boards/` 只提供「与机器人无关」的能力（驱动、算法、协议）；`programs/` 只写「这台机器人怎么用这些能力」（任务编排、控制律、状态机）。换机器人时只换 `programs/`，这是 MCU 固件最值得学的工程结构。

> 注意：`programs/` 里还保留 Car3、Dart、FakeSentry、Sentry、Quadrotor_UAV_MAN、Minnie、Turret 等目录，但 README 标注它们在 `RMUL2026` release 中已退役（retired），main 分支只维护上面 6 个。

## 4. 关键机制

### 4.1 CMake 多目标构建

每个 `programs/<机器人>` 是独立可执行目标，共用 `boards/` 的库。构建时用 `-DCMAKE_BUILD_TYPE=Release`，工具链文件在 `cmake/` 下指定交叉编译器。

### 4.2 RTOS 任务化

`programs/Ares/gimbal/src/main.cpp` 的启动流程是标准范式：

- `RM_RTOS_Init()`：初始化 CAN、IMU、蜂鸣器、裁判系统、遥控器、发射、云台、底盘、UI；
- `RM_RTOS_Threads_Init()`：用 `osThreadNew` 为每个子系统建独立任务（imu/buzzer/remote/gimbal/chassis/shoot/ui）。

**读法**：先看 `main.cpp` 的任务表（谁多快跑一次、谁和谁共享数据），再看单个任务内部；不要从驱动层开始读。

### 4.3 控制算法与 CMSIS-DSP 解耦

`boards/algorithm/src/pid.cpp` 把 PID 包了一层，底层直接调 CMSIS-DSP 的 `arm_pid_f32`：

```cpp
// boards/algorithm/src/pid.cpp（节选）
float control::PIDController::ClipMotorRange(float output) {
    return (float)clip<int>(output, -MOTOR_RANGE, MOTOR_RANGE);  // ±30000
}
```

`pid.h` 里 `MOTOR_RANGE = 30000` 对应 DJI 电调的 int16 输出范围。**这是「电机量纲」与「控制量」之间的边界**，调参前必须先确认单位。

### 4.4 上电安全流程

`Ares/gimbal/src/gimbal_task.cpp` 的上电顺序值得单独读：

1. 先 `Disable()` 电机，等遥控器在线；
2. 用 1500 次 `TargetAbs(0,0) + Update()` 把云台慢慢拉回零位（防止上电猛甩）；
3. IMU 采样 2000 次做 `Calibrate()`；
4. 再进入主循环：读 `dbus->GetState()`、裁判系统、`imu->INS_angle[0/1]`，并做失控保护（check_kill）。

这段代码是**「控制环 + 安全状态机」的模板**，比任何教程都接近比赛现场。

## 5. 源码导读

### 5.1 `boards/algorithm/src/pid.cpp`（约 10 KB）

- `namespace control`；
- `PIDController` 三种构造（单环、串级、数组参数）；
- `ComputeOutput` / `ComputeConstrainedOutput` 两个入口，后者带输出限幅；
- 阅读要点：看它如何把 `float` 误差转成 `int16` 电机电流——**限幅位置在积分之后还是之前，决定了抗饱和行为**。

### 5.2 `boards/algorithm/inc/pid.h`

- `constexpr int MOTOR_RANGE = 30000;`
- 类注释是双语的，写明了「输出已限幅」的契约；
- 阅读要点：头文件里的注释往往比 .cpp 更能说明调用者该传什么、会得到什么。

### 5.3 `programs/Ares/gimbal/src/gimbal_task.cpp`（约 11 KB）

- 全局 `osThreadId_t gimbalTaskHandle`；
- `driver::Motor6020 *pitch_motor, *yaw_motor`；
- `control::Gimbal *gimbal`；
- 主循环：`dbus->GetState()` → `imu->INS_angle[0/1]` → `gimbal->SetTarget` → `Update`；
- 阅读要点：**注意 `osDelay` 的位置与周期**，它决定控制环的真实频率；再对照 `check_kill` 的触发条件。

### 5.4 `programs/Ares/gimbal/src/main.cpp`（约 11 KB）

任务创建顺序 = 依赖顺序（先 IMU/遥控/裁判，后云台/底盘）。阅读要点：`SetHighresClockTimer()` 与 `print_use_rtt()` 的位置，说明日志走 RTT 而不是串口——这是调试重载系统的常见做法。

### 5.5 `boards/drivers/src/`（外设层）

`can_bridge`、`connection_driver`、`protocol`、`Motor/`、`BMI088`、`IST8310`、`MPU6500`、`supercap`、`oled`、`rgb` 等是本仓库最厚的部分。建议按「一个器件一条链路」读：**协议帧 → 驱动收发 → 业务任务取数**。

## 6. 学习路径

**前置**（本站已覆盖）：

- C 语言：[ch07 结构体/共用体/枚举/文件](/c/notes/ch07)（协议帧解析大量使用位域与 union）；
- STM32：[架构与存储/时钟](/stm32/v1-drivers/08-architecture-memory-clock)、[GPIO](/stm32/v1-drivers/09-gpio)、[中断](/stm32/v1-drivers/10-interrupts-nvic-exti)、[CAN 之外先看 UART 帧协议](/stm32/v1-drivers/13-uart-framed-protocol)、[DMA](/stm32/v1-drivers/14-dma)；
- RTOS：[任务与调度](/stm32/v3-rtos/22-tasks-tcb-scheduler)。

**推荐路径**：

1. **看一眼 `examples/`**：确认 CMake 能编过、能烧一块板（先跑通工具链，再读业务）；
2. **只读 `programs/Ares/gimbal`**：从 `main.cpp` 的任务表出发，画出「任务 → 共享数据 → 驱动」的依赖图；
3. **顺一条链路读到底**：IMU 数据从 SPI/I2C 到 `INS_angle` 的完整路径；
4. **对照自己的工程**：把「上电安全流程」「PID 限幅」「失控保护」三件事抄成清单，对照 STM32 课程里的裸机实验。

## 7. 适合谁 / 不适合谁

- **适合**：已经会点灯和串口、想读真实机器人固件的人；准备 RoboMaster/智能车校队面试、需要讲清「你读过什么工程」的人；想学 CMake 多目标组织的人。
- **不适合**：还在学寄存器位操作的人（先完成 STM32 v0–v1）；想直接抄代码商用的人（GPL-3.0 会传染，且依赖战队硬件定义）。

## 8. 与本站知识网络的关联

| 关系 | 节点 | 理由 |
| --- | --- | --- |
| 直接 | [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers) | `boards/drivers/` 中 `can_bridge`、`connection_driver`、`protocol` 正是「帧格式 + 收发缓冲 + 校验」的工程实现；对照本站「UART 帧协议」实验可验证同一套思路。 |
| 直接 | [嵌入式系统全景 MOC](/knowledge/maps/embedded-systems-map) | 本仓库同时覆盖 MCU、RTOS、通信、电机控制四层，是 MOC 里「真实工程样本」这一格的最佳实例。 |
| 前置 | [C 语言 ch07 结构体/共用体/枚举/文件](/c/notes/ch07) | 协议帧、寄存器映射、状态枚举全靠这些语言设施；读驱动前先把位域与 union 的布局规则弄清。 |
| 直接 | [任务、TCB 与调度](/stm32/v3-rtos/22-tasks-tcb-scheduler) | `osThreadNew` 建任务的顺序与优先级，直接对应 TCB/就绪队列的知识；对照 `main.cpp` 可验证「任务优先级怎么定」。 |
| 主题相似 | [机器人队培训 · 通信](/rc-embedded/lectures/04-communication) | 同一套「板间 CAN + 自定义帧」的通信模型，培训讲义给了最小版本，本仓库给了完整版本。 |

## 9. 延伸阅读

- 仓库主页：<https://github.com/UIC-RoboMaster/UICRM-Embedded>
- 板级库入口：<https://github.com/UIC-RoboMaster/UICRM-Embedded/tree/main/boards>
- 整机工程（以 Ares 为例）：<https://github.com/UIC-RoboMaster/UICRM-Embedded/tree/main/programs/Ares>
- 官方 README 的构建/烧录命令：`cmake -DCMAKE_BUILD_TYPE=Release ..`；`openocd -f openocd/stm32f4/daplink.cfg`

> **待核实**：README 声称 CI 会检查代码格式（`clang-format 18.1.8`）并构建；main 分支受保护、需 PR 合并。这些是贡献流程，不影响阅读学习，但如果你想提 issue/PR，先看 `.github/` 工作流再动手。