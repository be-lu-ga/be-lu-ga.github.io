---
type: index
domain: meta
description: 知识层统一入口：Topic 横向串主题、Concept 纵向立概念、MOC 给出跨课程全景，并说明三者关系和从哪开始读。
tags: [知识入口, 导航, MOC, Topic, Concept]
status: seedling
related:
  - /knowledge/maps/embedded-systems-map
  - /knowledge/maps/computer-organization-map
  - /knowledge/topics/memory-and-address-space
  - /knowledge/topics/interrupt-and-concurrency
  - /knowledge/topics/communication-and-buffers
---

# 知识入口

> 这里不是第三套课程目录，而是课程之上的三种看法：**主题线**（Topic）、**概念卡**（Concept）、**全景图**（MOC）。课程正文在八个栏目里：[C 语言](/c/)、[STM32](/stm32/)、[机器人队培训](/rc-embedded/)、[英语四六级](/learn/english/)、[线性代数复习](/learn/linear-algebra/)、[数学分析资料](/learn/mathematical-analysis/)、[自学教材](/learn/ai-book/)、[电路基础程序设计](/learn/circuit-programming/)。

## 三类资源

| 资源 | 回答的问题 | 形态 | 什么时候用 |
| --- | --- | --- | --- |
| **Topic**（主题） | 同一件事在几门课里分别怎么讲？ | 横向长文，跨课程拼接 | 学完某章、想把散落的知识串起来 |
| **Concept**（概念） | 这个词到底是什么意思、边界在哪？ | 单概念、六段结构 | 遇到一个反复出现但说不清的术语 |
| **MOC**（知识地图） | 整个领域的知识怎么组织、先学什么？ | 全景导航，链接到 Topic/Concept/课程页 | 开始一个新方向，或想检查自己缺哪块 |

三者关系：

<div class="k-graph" aria-label="知识网络结构关系">
  <div class="k-tier">
    <span class="k-tier-tag">面 · MOC 全景</span>
    <div class="k-tier-split">
      <a class="k-node" href="/knowledge/maps/embedded-systems-map"><strong>嵌入式系统全景</strong><span>决定领域边界与学习顺序</span></a>
      <a class="k-node" href="/knowledge/maps/computer-organization-map"><strong>计算机组成与运行原理</strong><span>一段代码如何变成硬件动作</span></a>
    </div>
  </div>
  <div class="k-connector" aria-hidden="true">↓ 串联与拆解</div>
  <div class="k-tier k-tier-split">
    <div class="k-col">
      <span class="k-tier-tag">线 · Topic 横向专题</span>
      <div class="k-pills">
        <a class="k-pill" href="/knowledge/topics/memory-and-address-space">内存与地址空间</a>
        <a class="k-pill" href="/knowledge/topics/interrupt-and-concurrency">中断与并发</a>
        <a class="k-pill" href="/knowledge/topics/communication-and-buffers">通信与 DMA</a>
      </div>
    </div>
    <div class="k-col">
      <span class="k-tier-tag">点 · Concept 概念卡</span>
      <div class="k-pills">
        <a class="k-pill" href="/concepts/stack-and-heap">栈、堆与对象生命周期</a>
        <a class="k-pill" href="/concepts/volatile-and-compiler">volatile 与编译器可见性</a>
        <a class="k-pill" href="/concepts/mmio">寄存器映射与 MMIO</a>
        <a class="k-pill" href="/concepts/interrupt-context">中断上下文与现场保护</a>
        <a class="k-pill" href="/concepts/ring-buffer">环形缓冲区</a>
      </div>
    </div>
  </div>
  <div class="k-connector" aria-hidden="true">↓ 落地与验证</div>
  <div class="k-tier k-tier-split">
    <div class="k-col">
      <span class="k-tier-tag">实 · Build 项目验证</span>
      <div class="k-pills">
        <a class="k-pill" href="/projects/nand2tetris">Nand2Tetris</a>
        <a class="k-pill" href="/projects/learn-fpga">FemtoRV</a>
        <a class="k-pill" href="/projects/uicrm-embedded">UICRM</a>
        <a class="k-pill" href="/projects/micrograd">micrograd</a>
        <a class="k-pill" href="/projects/ai-from-first-principles">AI 原理</a>
      </div>
    </div>
    <div class="k-col">
      <span class="k-tier-tag">源 · 课程正文</span>
      <div class="k-pills">
        <a class="k-pill" href="/c/">C 语言笔记 &amp; PTA</a>
        <a class="k-pill" href="/stm32/">STM32 嵌入式（47 章）</a>
        <a class="k-pill" href="/rc-embedded/">机器人队培训</a>
        <a class="k-pill" href="/learn/linear-algebra/">线性代数</a>
        <a class="k-pill" href="/learn/circuit-programming/">电路基础程序设计</a>
        <a class="k-pill" href="/learn/english/">英语四六级</a>
        <a class="k-pill" href="/learn/mathematical-analysis/">数学分析资料</a>
      </div>
    </div>
  </div>
  <div class="k-connector" aria-hidden="true">↑ 回溯与方法来源</div>
  <div class="k-tier k-tier-split">
    <div class="k-col">
      <span class="k-tier-tag">研 · Research 论文精读</span>
      <div class="k-pills">
        <a class="k-pill" href="/research/architecture/">芯片与体系结构</a>
        <a class="k-pill" href="/research/ai-core/">AI 核心架构</a>
        <a class="k-pill" href="/research/tinyml/">端侧 AI / TinyML</a>
      </div>
    </div>
    <div class="k-col">
      <span class="k-tier-tag">回流 · MOC / Topic / Build</span>
      <div class="k-pills">
        <a class="k-pill" href="/research/">Research 总览</a>
        <a class="k-pill" href="/knowledge/maps/computer-organization-map">组成图 · 架构线</a>
        <a class="k-pill" href="/knowledge/maps/embedded-systems-map">嵌入式全景 · 端侧线</a>
        <a class="k-pill" href="/projects/">项目总览 · 验证</a>
      </div>
    </div>
  </div>
</div>

Topic 与 Concept 都是「点/线」，MOC 是「面」；MOC 不重复它们的正文，只负责摆放位置与顺序。Research 是**方法来源层**：[体系结构线](/research/architecture/) 回链[组成图](/knowledge/maps/computer-organization-map)与 Nand2Tetris / FemtoRV，[AI 核心线](/research/ai-core/) 回链 micrograd 与 AI 原理，[端侧线](/research/tinyml/) 回链[嵌入式全景](/knowledge/maps/embedded-systems-map)与 UICRM；论文页回答「这个结论凭什么成立、边界在哪」，再把结论接回课程与项目，不重复课程正文。

## 两张知识地图

- **总览**：[知识地图](/knowledge/maps/)——两张地图的导读、覆盖范围与使用顺序。
- [嵌入式系统全景](/knowledge/maps/embedded-systems-map)——六个知识领域、三门课的衔接关系、四阶段学习路径。**适合**刚开始接触嵌入式、或想知道「C 学完该接什么」的人。
- [计算机组成与运行原理](/knowledge/maps/computer-organization-map)——从数制、内存布局、编译链接到启动、执行与外设访问的八环链条。**适合**想搞清「一段 C 代码到底怎么变成硬件动作」的人。

两张图的分工：全景图管**领域与顺序**，组成图管**运行机制与因果**。先读哪张取决于你的问题，不存在必须的先后。

## 五个主题

- **总览**：[跨课程专题](/knowledge/topics/)——五个专题的导读、阅读顺序与适用场景。
- [内存与地址空间](/knowledge/topics/memory-and-address-space)——C 的地址模型、链接脚本、MCU 存储器映射三套说法怎么对齐。
- [中断、并发与实时](/knowledge/topics/interrupt-and-concurrency)——从 EXTI/NVIC 到 RTOS 的竞态、临界区与最坏响应时间。
- [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers)——字节流定界、环形队列、DMA 搬运与缓冲区寿命。
- [C 语言：从语法到指针](/knowledge/topics/c-syntax-to-pointers)——声明读法、数组退化、指针算术、结构体对齐，并落到 MCU 的寄存器与链接脚本。
- [信号、阻抗与采样](/knowledge/topics/signal-impedance-sampling)——相量与阻抗、一阶滤波、谐振与 Q，接 ADC 采样、抗混叠与 DMA。

## 五个概念

- 内存与地址：[栈、堆与对象生命周期](/concepts/stack-and-heap)、[volatile 与编译器可见性](/concepts/volatile-and-compiler)。
- 机器与外设：[寄存器映射与 MMIO](/concepts/mmio)。
- 并发与数据流：[中断上下文与现场保护](/concepts/interrupt-context)、[环形缓冲区](/concepts/ring-buffer)。

## 覆盖边界

知识层现在覆盖 C 语言、STM32、机器人队培训、线性代数、[电路基础程序设计](/learn/circuit-programming/)，以及 Research 与 Projects。判断标准只有一条：**这些内容之间是否真的互相引用得起来**——同一个术语在不同课里说法不同、或一个结论要落回工程里验证，才值得拆成 Topic / Concept。

- **英语四六级**是资料型栏目（真题、精读、范文、模板），讲的是题面技巧，不与工程概念共用术语，所以不进 Topic / Concept。
- **数学分析资料**是四份原版 PDF 的入口，正文在书里，这里只有阅读指引，同样不进知识层；它和电路第 6 章（非正弦周期电路）共用的傅里叶级数工具，目前仍是两处各自表述。
- **电路基础程序设计**是正文型课程（9 章 / 49 图），已接上专题 [信号、阻抗与采样](/knowledge/topics/signal-impedance-sampling)：正弦稳态与谐振在第 3、4 章，采样与抗混叠落到 STM32 的 ADC 与定时器。

## 项目档案

- [项目总览](/projects/)——五份开源项目学习档案（Nand2Tetris、Learn-FPGA、UICRM-Embedded、micrograd、AI from First Principles）。

项目页不属于 Topic/Concept/MOC 三类知识节点，而是「知识落到真实工程」的**送检样本**：每页只负责导读、学习路径与关系标注，正文不搬运源码。两张 MOC 已各自增加「相关开源项目」小节作为入口。

## 从哪里开始

| 你的处境 | 建议入口 | 读完的下一步 |
| --- | --- | --- |
| 刚学完 C 的指针与结构体 | [内存与地址空间](/knowledge/topics/memory-and-address-space) | 进 [嵌入式系统全景](/knowledge/maps/embedded-systems-map) 的阶段 1 |
| 正在学 STM32，能点灯但说不清原理 | [寄存器映射与 MMIO](/concepts/mmio) → [计算机组成与运行原理](/knowledge/maps/computer-organization-map) | 读「程序运行路径」一节 |
| 写串口/中断遇到偶发 bug | [中断上下文与现场保护](/concepts/interrupt-context)、[中断、并发与实时](/knowledge/topics/interrupt-and-concurrency) | 看 [race_condition](/rc-embedded/examples/race-condition) 例程 |
| 要做机器人队项目 | [嵌入式系统全景](/knowledge/maps/embedded-systems-map) 的阶段 2–3 | [通信、缓冲与 DMA](/knowledge/topics/communication-and-buffers) |
| 想确认某个结论的出处与边界 | [Research 总览](/research/) | 按方向读论文精读页 |

## 使用约定

- 本入口与各知识页都只链接**真实存在**的页面；Build 已是 [项目总览](/projects/) 的真实档案，Journal（复盘）仍是规划位，不建空页。
- Research 是方法来源层：[Research 总览](/research/) 只做索引与收录标准，论文页统一按「一句话定位 → 原始文献 → 核心问题 → 关键机制 → 实验结论与边界 → 知识网络连接」写，且每页至少回链一个课程页与一个项目页。标题下的「原始文献」区给出原题、作者、DOI/arXiv、图号与实现仓库，读结论前先核对版本。新增论文先复制 `docs/research/_template.md`（`srcExclude`，不参与构建）。
- 项目档案入口在 [项目总览](/projects/)，关系标注（直接/前置/主题相似）写在各自项目页里，本页不重复维护。
- 入口不替代课程总览，也不新增侧栏层级；课程目录仍以 [C 语言](/c/)、[STM32](/stm32/)、[机器人队培训](/rc-embedded/)、[线性代数复习](/learn/linear-algebra/) 为准。
- 新增 MOC 需要走 ADR 决策，不在本页临时挂目录；Topic 与 Concept 的增补同样以决策记录为准。
