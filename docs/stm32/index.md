---
title: 通往单片机之路
description: STM32 教程总览：47 章 + 6 附录，从点亮一颗灯到交付一个系统。
type: index
domain: learn
pageClass: stm32 stm32-overview
---

# 🔧 STM32 嵌入式 · 通往单片机之路

从**点亮一颗灯**到**交付一个系统**。47 章 + 6 附录，覆盖 GPIO、串口、时钟树、中断、PWM、ADC、I2C、SPI、DMA、低功耗、RTOS、多平台与运动控制，全部用 HAL 库 + STM32CubeMX 的完整可编译例程讲。

## 📚 怎么用这套教程

1. **先跑通再说原理** —— [第 0 章 · 从开箱到点灯](/stm32/onramp/00-from-box-to-blink) 带你买板、装环境、第一次烧录。
2. **按卷往下读** —— 左侧栏按「上手 → 语言与构建 → 裸机驱动 → 可靠性 → RTOS → 多平台 → 运动控制 → 实验项目 → 交付」九段编排。
3. **卡住了按报错原文查** —— [第 45 章 · 排障手册](/stm32/v7-delivery/45-troubleshooting-handbook) 和 [错误码速查表](/stm32/cheatsheets/错误码与排查速查表) 是两张最快的入口。

## 🗂 卷册一览

| 卷 | 讲什么 | 章 |
| --- | --- | --- |
| 上手 | 买板、装环境、第一次下载 | 第 0 章 |
| 卷 0 · 语言与构建 | 嵌入式 C 内存模型、volatile、链接脚本、构建系统 | 第 1–7 章 |
| 卷 1 · 裸机驱动 | 时钟树、GPIO、中断、定时器、串口、DMA、ADC、I2C/SPI、Flash | 第 8–17 章 |
| 卷 2 · 可靠性与故障 | 低功耗、看门狗、HardFault、调试与性能 | 第 18–20 章 |
| 卷 3 · RTOS | 任务调度、上下文切换、队列信号量、内存管理 | 第 21–27 章 |
| 卷 4 · 多平台与连接 | 芯片迁移、GD32、ESP32-S3、协议栈、多核 Cache、CAN/USB | 第 28–35 章 |
| 卷 5 · 运动控制 | 电机驱动、开环调速、编码器测速、闭环 PI | 第 36–39 章 |
| 卷 6 · 实验与项目 | 实验方法、双板记录仪项目、交付验收 | 第 40–42 章 |
| 卷 7 · 交付与资料 | AI 结对编程、手册核对、排障手册、资料路线图 | 第 43–46 章 |

## 📋 速查表

四份速查表，打印出来对着寄存器查；需要从主题反查入口，先看 [速查表索引页](/stm32/cheatsheets/README)。

| 速查表 | 解决什么 |
| --- | --- |
| [HAL 速查表](/stm32/cheatsheets/HAL速查表) | 各外设 HAL 函数签名、返回值、常用宏 |
| [寄存器速查表](/stm32/cheatsheets/寄存器速查表) | GPIO / RCC / TIM / USART / NVIC / EXTI / FLASH 寄存器位域 |
| [外设总线与引脚速查表](/stm32/cheatsheets/外设总线与引脚速查表) | 外设挂在哪条总线、默认引脚、AF 编号、5V 容忍 |
| [错误码与排查速查表](/stm32/cheatsheets/错误码与排查速查表) | HAL 返回值含义、模块错误标志、现象→原因→定位手段 |

## 📖 附录

- [附录 A · 工程深读](/stm32/appendix/A-engineering-deep-read)
- [附录 B · 配套工程索引](/stm32/appendix/B-project-index)
- [附录 C · 习题与自测答案](/stm32/appendix/C-exercises-answers)
- [附录 D · 术语表](/stm32/appendix/D-glossary)
- [附录 E · 来源、版本与许可](/stm32/appendix/E-sources-version-license)
- [附录 F · 开源项目与社区地图](/stm32/appendix/F-open-source-community-map)

## 🔗 跨课程主题

本教程按卷递进；下面三条主题线把 C、STM32 与机器人队培训中的同一批知识点横向串起来，可按主题跳读：

- [内存与地址空间](/knowledge/topics/memory-and-address-space)——C 的地址模型、链接脚本与 4 GB 存储器映射。
- [中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)——EXTI/NVIC、上下文切换、竞态与最坏响应时间。
- [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)——UART 帧定界、环形队列、IDLE 与 DMA。

## 📌 来源与许可

本教程正文与插图**来自开源项目** [zhuguang-ZFG/STM32](https://github.com/zhuguang-ZFG/STM32)（作者 zhuguang-ZFG），
采用 **CC BY 4.0** 许可转载，**未做内容改动**，仅调整了站内链接与版式适配。

- 原仓库：<https://github.com/zhuguang-ZFG/STM32>
- 许可协议：[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh)
- 作者公众号：**SIAI小宇宙**（有对应的图文连载与配套视频）

若你是原作者并希望调整署名方式或下架，请通过仓库 Issue 联系。

> 学习主线不只一条：另外两条栏目和统一入口见 [学习总览](/learn/)。
