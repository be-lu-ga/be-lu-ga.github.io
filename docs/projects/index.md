---
type: index
domain: meta
description: 精选开源项目的学习档案：每个项目解决什么问题、架构怎么读、源码导什么、怎么学、与知识网络怎么关联。
tags: [项目档案, 索引]
related:
  - /knowledge/maps/computer-organization-map
  - /knowledge/maps/embedded-systems-map
created: 2026-12-10
updated: 2026-12-10
---

# 项目

> 这一层不是资源收藏夹，而是**可复用的项目学习档案**：读完一页，你应该知道「这个项目值得不值得学、先读哪个文件、它能接上站内哪个知识点」。

## 1. 收录标准

只有同时满足以下条件的项目才进入本模块：

1. **有真实源码**（不是只有博客/article 的「教程仓库」）；
2. **解决一个可复述的问题**（能用一句话说清「它让什么变得可能」）；
3. **核心结构可验证**（目录、关键文件、许可证都能在仓库里指认，不靠二手总结）；
4. **近期仍可运行**（最后推送在 24 个月内，或属于长期稳定的教学经典）；
5. **有长期档案价值**（值得反复回来读，而不是一次性新闻）。

## 2. 项目一览

| 项目 | 方向 | 难度 | 一句话 | 状态 |
| --- | --- | --- | --- | --- |
| [Nand2Tetris](/projects/nand2tetris) | 计算机体系结构 | ★★☆ | 从 NAND 门造到操作系统 | 计划中 |
| [Learn-FPGA / FemtoRV](/projects/learn-fpga) | FPGA / RISC-V | ★★★★ | 400 行 Verilog 在真实 FPGA 上跑 RISC-V | 计划中 |
| [UICRM-Embedded](/projects/uicrm-embedded) | 嵌入式 / 机器人 | ★★★★ | 战队真实 STM32 固件，读工程的最佳样本 | 计划中 |
| [micrograd](/projects/micrograd) | 自动微分 / 神经网络 | ★★☆ | 约 100 行实现「标量版 PyTorch」 | 计划中 |
| [AI from First Principles](/projects/ai-from-first-principles) | 深度学习 / LLM | ★★★ | 28 课从零写到 tiny GPT | 计划中 |

## 3. 分类导航

### 计算机体系结构

- [Nand2Tetris](/projects/nand2tetris)：抽象层最完整，模拟器路线；
- [Learn-FPGA / FemtoRV](/projects/learn-fpga)：落到真实 FPGA，硬件路线。

**建议顺序**：先 Nand2Tetris 建立「门 → CPU → 编译器」的整链直觉，再用 learn-fpga 把 CPU 放进硅片。两页的关联小节互相指路。

### 嵌入式与机器人

- [UICRM-Embedded](/projects/uicrm-embedded)：RoboMaster 战队固件，CMake + RTOS + 多板卡 CAN。

**读法**：不要从驱动层开始；先看 `programs/<机器人>/.../main.cpp` 的任务表，再顺一条数据链路读到底。

### AI 从零实现

- [micrograd](/projects/micrograd)：标量 autograd，理解反向传播的最小模型；
- [AI from First Principles](/projects/ai-from-first-principles)：矩阵化实现，直到 tiny GPT。

**建议顺序**：micrograd → aifp。前者让你「手推链式法则」，后者让你「用矩阵重写它」。

## 4. 每页档案的固定结构

```text
基本信息 → 解决什么问题 → 架构与目录 → 关键机制
→ 源码导读（2–4 个关键文件）→ 学习路径 → 适合谁
→ 与本站知识网络的关联 → 延伸阅读
```

「与本站知识网络的关联」是档案的核心：每条关系都标注**直接 / 前置 / 主题相似**，并给出内容依据。没有依据的关系不写。

## 5. 与知识网络的关系

| 项目页 | 关联主题 | 关联 MOC |
| --- | --- | --- |
| Nand2Tetris | [内存与地址空间](/knowledge/topics/memory-and-address-space) | [计算机组成 MOC](/knowledge/maps/computer-organization-map) |
| Learn-FPGA | [内存与地址空间](/knowledge/topics/memory-and-address-space) | [计算机组成 MOC](/knowledge/maps/computer-organization-map) |
| UICRM-Embedded | [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers) | [嵌入式系统 MOC](/knowledge/maps/embedded-systems-map) |
| micrograd | —（暂无匹配主题） | — |
| AI from First Principles | —（暂无匹配主题） | — |

**说明**：Theme/Concept 层的 AI 主题尚未建立，扩散/注意力等知识点目前只作为项目内容存在。是否新建「机器学习基础」主题与相关概念，留待实际学习一段后再决定（避免空主题）。

## 6. 维护约定

- 新增项目档案必须用 `type: project`，`domain` 按 `digital-design` / `embedded` / `ai` / `learn` 选最贴近者；
- 关系字段 `related` 不超过 5 条，只链已存在的页面；**不为凑关联创建空 Topic/Concept**；
- 项目页是「导读队」，不是「内容搬运站」：代码片段只用于说明机制，长代码与课件链接回官方仓库；
- 许可证必须写在基本信息表里；GPL 类项目注明「仅参考学习，不可拷贝进闭源工程」；
- 新的项目页创建后，同步在对应 MOC 的「相关开源项目」小节登记（两处都出现才算接入网络）。

> **维护约定**：本页只负责导航与标准说明；项目页之间不互相「拉群」式堆链接，关系一律写进各自的「与本站知识网络的关联」小节。