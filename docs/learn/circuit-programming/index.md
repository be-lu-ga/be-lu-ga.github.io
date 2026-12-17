---
title: 电路基础程序设计
description: 113 页 Multisim 仿真讲义重排为 9 章：参考方向与基尔霍夫定律、网络定理、正弦稳态、谐振与互感、三相电路、谐波、动态电路、二端口与 Multisim 操作，配 49 张重绘图与实测截图。
type: index
domain: learn
tags:
  - 电路基础
  - Multisim
  - 仿真实验
  - 电工学
created: 2026-12-17
updated: 2026-12-17
related:
  - /learn/mathematical-analysis/
  - /learn/linear-algebra/
---

# 电路基础程序设计

> 原文是 113 页课堂讲义（配套 NI Multisim 仿真实验），本站按"知识点 + 公式 + 案例数据 + 仿真步骤"重排为 9 章，并把原讲义里靠截图承载的曲线、面板、电路图重绘或裁切为 49 张配图，随文内嵌。

这门课的骨架是**先算、再仿、后对**：每个定律都先给公式与手算例题，再用 Multisim 搭同样的电路跑一次仿真，最后用示波器/探针读数验证结论。所以读的时候别只看公式——右边的仿真数值和波形才是这门的考点。

## 九章怎么排

| 章 | 主题 | 原讲义页码 | 配图 |
| --- | --- | --- | --- |
| [第 1 章 电路的基本概念与基本定律](/learn/circuit-programming/chapters/01-basic-concepts) | 参考方向、欧姆定律、KCL/KVL、独立源与受控源 | P1–P12 | 3 |
| [第 2 章 电阻电路的分析方法与定理](/learn/circuit-programming/chapters/02-resistive-theorems) | 等效变换、Y-Δ、支路/网孔/节点法、叠加与戴维南 | P13–P25 | 4 |
| [第 3 章 正弦交流电路的稳态分析](/learn/circuit-programming/chapters/03-sinusoidal-steady-state) | 相量法、RLC 串并联、交流功率与功率因数 | P26–P36 | 4 |
| [第 4 章 谐振电路与互感](/learn/circuit-programming/chapters/04-resonance-and-mutual) | 频率特性、串并联谐振、互感与变压器 | P37–P47 | 7 |
| [第 5 章 三相交流电路的仿真实验](/learn/circuit-programming/chapters/05-three-phase) | 三相电源与负载、二瓦计法、相序测量 | P48–P53 | 4 |
| [第 6 章 非正弦周期电路的仿真分析](/learn/circuit-programming/chapters/06-nonsinusoidal) | 傅里叶分解、有效值与平均功率、谐波稳态 | P54–P61 | 4 |
| [第 7 章 线性动态电路的时域分析](/learn/circuit-programming/chapters/07-dynamic-circuits) | 换路定律、一阶三要素法、阶跃冲激、二阶电路 | P62–P74 | 18 |
| [第 8 章 二端口网络参数的测量](/learn/circuit-programming/chapters/08-two-port) | Z/Y/H/T 参数、二端口连接、回转器 | P75–P84 | 4 |
| [第 9 章 NI Multisim 11 基本操作](/learn/circuit-programming/chapters/09-multisim-basics) | 界面与元件库、连线、虚拟仪器、七种分析法 | P85–P113 | 1 |

## 三条阅读路线

1. **按课时走**：第 1 → 2 → 3 章，把直流与正弦稳态的算法打牢，这两块是所有实验题的底子。
2. **按实验走**：每章的"仿真步骤"小节单独拎出来配合第 9 章的操作速查，边搭电路边对照。
3. **考前扫一遍**：第 2 章的网络定理、第 7 章的三要素法与二阶阻尼，是这门课最常出计算题的地方。

## 配图说明

- 共 **49 张**，全部放在 `/learn/circuit-programming/figures/`，文件名 `fig-NN-xx_主题.png`，与正文图注一一对应。
- 约七成是**按原图语义重绘的理论示意图**（参考方向、伏安特性、Y-Δ、相量图、谐振曲线族、三相星三角、四阻尼与状态轨迹等）：原讲义这类图多为 300×250 像素截图，重绘后放大到 880px 宽，线条与标注清晰可读。
- 约三成**保留原讲义截图**（示波器实测波形、仿真参数面板）：这类图信息量大，重画会失真，直接裁切原图并附参数表。
- 图注中的"图 1-1""图 4-2"就是原讲义图号，可据此回查 113 页原文。

## 与原文的差异

正文、图注、公式与原讲义一致；差异只在排版层面：

- 原讲义用整页截图承载流程，这里改成分步编号 + 图注引用。
- 原讲义的多栏数值表被重排为 GFM 表格，单元格数值未改动。
- 少数原图重绘时按同一坐标系重标刻度，坐标轴的量与单位与原图保持一致。

> 原 PDF 不在站内分发（体积与版权原因）；需要原文请用课程群里的讲义版本对照页码阅读。
