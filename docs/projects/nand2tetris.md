---
type: project
domain: learn
status: seedling
description: 从 NAND 门到操作系统：用 12 个官方项目自底向上造一台计算机，理解硬件抽象、VM 与编译器如何协作。
tags: [开源项目, 计算机组成, HDL, 编译原理, 课程]
related:
  - /knowledge/topics/memory-and-address-space
  - /knowledge/maps/computer-organization-map
  - /c/notes/ch01
source: https://github.com/nand2tetris/projects
references:
  - https://www.nand2tetris.org/
  - https://www.nand2tetris.org/software
  - https://github.com/nand2tetris/web-ide
created: 2026-12-10
updated: 2026-12-10
---

# 项目：Nand2Tetris

> **一句话定位**：这门课不让你背「计算机组成原理」，而是让你用 12 个项目亲手把一台计算机从逻辑门一路造到操作系统——每个抽象层都有可运行的产物。

## 1. 基本信息

| 项目 | 说明 |
| --- | --- |
| 仓库 | [nand2tetris/projects](https://github.com/nand2tetris/projects) |
| 官方站点 | [nand2tetris.org](https://www.nand2tetris.org/) |
| 配套教材 | 《计算机系统要素》（The Elements of Computing Systems, 2nd ed.） |
| 语言 / 工具 | HDL（硬件描述，课程自研语法）、Hack 汇编、Jack 语言、课程模拟器 |
| License | MIT（仓库 LICENSE；GitHub API 未识别，显示 NOASSERTION） |
| 规模 | 约 60 stars（2026-12-10 核验） |
| 难度 | ★★☆（零硬件基础可入，软件层需要编程基础） |
| 学习状态 | 计划中（2026-12-10 建档，尚未开始） |

## 2. 项目解决的问题

多数课程把「计算机怎么跑起来」讲成三层互不相干的知识：数字电路、汇编、编译原理。**Nand2Tetris 把三层接成一条链**：

1. 先用 NAND 门搭出 ALU、寄存器和 CPU；
2. 再写汇编器、虚拟机（VM）和 Jack 编译器；
3. 最后用自己写的操作系统跑自己写的程序。

难点不在每层本身，而在**层与层之间的接口契约**——这正是「为什么 C 程序能跑在裸机上」的答案。

## 3. 架构与目录结构

仓库按「一个项目一章」组织（`00` 是提交练习，`01–12` 对应原书十二章，`13` 只是延伸清单）：

```text
projects/
├── 00/            提交练习（Coursera 用，无代码）
├── 01/ Boolean Logic       NAND、And、Not、Mux、DMux……
├── 02/ Boolean Arithmetic  HalfAdder、FullAdder、ALU
├── 03/ Sequential Logic    Bit、Register、RAM8…RAM64、PC
├── 04/ Machine Language    乘法、键盘回显等 Hack 汇编程序
├── 05/ Computer Architecture  CPU、Memory、Computer 整机
├── 06/ Assembler           把 Hack 汇编翻译成 16 位机器码
├── 07/ VM Translator I     栈运算（push/pop、算术）
├── 08/ VM Translator II    程序控制（分支、函数调用）
├── 09/ High-Level Language  Jack 语言练习（SquareGame、Fraction 等）
├── 10/ Compiler I          词法分析 + 语法分析
├── 11/ Compiler II         代码生成
├── 12/ Operating System    实现 Math/Memory/String/Screen 等 OS 类
└── 13/ 延伸清单            “more fun to go”
```

关键观察：**每一层的输入输出都是课程定义好的文本格式**（`.hdl`、`.asm`、`.vm`、`.jack`），所以你写的工具可以直接被下一章的模拟器消费，形成闭环。

## 4. 关键机制

### 4.1 HDL + 测试台

硬件层用课程自研 HDL 描述芯片，配套 `.tst`（测试脚本）和 `.cmp`（期望输出）：

```text
// projects/01/And.tst（节选）
load And.hdl,
output-file And.out,
compare-to And.cmp,
output-list a%B3.1.3 b%B3.1.3 out%B3.1.3;

set a 0, set b 0, eval, output;
set a 0, set b 1, eval, output;
...
```

`.cmp` 是逐行比对的真值表。**测试先行**——先看接口和期望行为，再填 `PARTS:` 里的实现。

### 4.2 分层抽象

| 层 | 你写什么 | 下一层如何使用它 |
| --- | --- | --- |
| 门电路 | `Nand.hdl` 为原子，其余组合/时序芯片 | CPU 由寄存器与 ALU 拼成 |
| 机器语言 | Hack 汇编（16 位指令：A 指令 / C 指令） | 汇编器翻译成二进制 |
| 虚拟机 | 栈式 VM 语言（push/pop/call/return） | 编译器把 Jack 编译到 VM |
| 高级语言 | Jack（类 Java 的面向对象语言） | 操作系统用 Jack 实现 |

### 4.3 两个「自己造自己」的闭环

- 第 6 章的汇编器用**高级语言**写，但翻译的是第 4 章的 Hack 汇编；
- 第 12 章的操作系统用 **Jack** 写，而 Jack 编译器正是第 10–11 章的产物。

## 5. 源码导读

仓库里多数文件是**骨架 + 测试**，不是完整实现——这正是它的用法：补全空白，用 `.tst/.cmp` 验证。

### 5.1 `projects/01/And.hdl`（20 行，骨架）

```text
CHIP And {
    IN a, b;
    OUT out;

    PARTS:
    // Put your code here:
}
```

阅读要点：课程 HDL 只有 `CHIP/IN/OUT/PARTS` 四个关键字；组合逻辑在 `PARTS` 里连线，时序逻辑还要声明 `CLOCKED` 引脚。先读 `Xor.hdl` 一类已完成示例，再回到本题。

### 5.2 `projects/01/And.tst` + `And.cmp`（测试台）

上面 4.1 已给出结构。注意 `.cmp` 的表头 `| a | b | out |` 与 `.tst` 的 `output-list` 一一对应；**跑不通时先核对列顺序与位宽**，而不是先改实现。

### 5.3 `projects/03/a/PC.hdl`（20 行，骨架 + 语义注释）

```text
CHIP PC {
    IN in[16], load, inc, reset;
    OUT out[16];

    PARTS:
    // Put your code here:
}
```

注释写明了优先级语义：`reset` 最高、`load` 次之、`inc` 再次，三者都不满足时保持原值。实现时用 `Register` + `Mux` 组合即可，但**优先级顺序一旦写反，CPU 取指就会错**。

### 5.4 `projects/09/HelloWorld/Main.jack`（14 行，完整可运行）

```text
class Main {
    function void main() {
        do Output.printString("Hello world!");
        do Output.println();
        return;
    }
}
```

这是第 9 章最小的 Jack 程序：`class` + `function` + `do` 调用 OS 的 `Output` 类。跑它需要先完成第 12 章的 `Output` 实现（或用课程自带 OS）。

### 5.5 `projects/09/Square/SquareGame.jack`（83 行，完整小游戏）

- 字段：`field Square square; field int direction;`
- 方法：`constructor SquareGame new()`、`method void dispose()`、`method void moveSquare()`、`method void run()`
- `run()` 里用 `Keyboard.keyPressed()` 读键，键盘码覆盖 `81/90/88/113/122/120`（Q/Z/X 大小写）与方向键 `131–133`、`130`；
- `moveSquare()` 先 `erase()` 再更新坐标再 `draw()`——这就是「无帧缓冲、靠擦除重绘」的朴素动画。

阅读要点：**先看 `run()` 的主循环结构，再看 `moveSquare()` 的坐标边界处理**；`dispose()` 里调用 `square.dispose()` 体现 Jack 的手工内存管理。

## 6. 学习路径

**前置**：任意一门编程语言基础（有 C 更顺，本站 [ch02](/c/notes/ch02)–[ch06](/c/notes/ch06) 足够）；不需要电路课。

**推荐四阶段**（每阶段都有可验收产物）：

1. **硬件层（01–05）**：从 `Nand` 到 `Computer`。验收＝课程模拟器跑通每章 `.tst`。可与 [计算机组成与运行原理 MOC](/knowledge/maps/computer-organization-map) 对照。
2. **工具层（06–08）**：写汇编器与 VM 翻译器。验收＝把第 4 章的 `.asm` 汇编后用第 5 章 CPU 执行；把第 7–8 章的 `.vm` 翻译后在 VM 模拟器跑通。
3. **语言层（09–11）**：写 Jack 编译器。验收＝编译 `SquareGame` 并在 VM 上运行。
4. **系统层（12）**：实现 Jack OS。验收＝`HelloWorld`、`SquareGame` 全部在你自己的 OS 上跑起来。

**建议顺序**：严格按章推进，不要跳——第 6 章的汇编器依赖第 4–5 章的机器码格式，第 10 章编译器依赖第 9 章的 Jack 语法。

## 7. 适合谁 / 不适合谁

- **适合**：想打通「数字电路 → 体系结构 → 编译 → OS」的本科生；准备嵌入式/体系结构方向、想搞清 C 程序底下发生了什么的人。
- **不适合**：想快速学某门具体语言语法的人；想要生产级工具链实践的人（课程模拟器是教学用的，不涉及真实 CMOS 时序与性能优化）。

## 8. 与本站知识网络的关联

| 关系 | 节点 | 理由 |
| --- | --- | --- |
| 直接 | [内存与地址空间](/knowledge/topics/memory-and-address-space) | 第 3 章的 RAM/PC 与第 5 章的 Memory 芯片，就是「地址 → 存储单元」抽象的最小模型；与 MMIO 对照可看清「统一编址」的来源。 |
| 前置 | [C 语言 ch01 计算机基础](/c/notes/ch01) | 先建立二进制、补码、字符编码的直觉，再进入 HDL 的位级连线会顺很多。 |
| 主题相似 | [栈、堆与对象生命周期](/concepts/stack-and-heap) | 第 7 章的 VM 用栈做运算与函数调用；Jack 对象靠 `dispose()` 手工释放——与 C 的栈/堆模型同构但不同实现。 |
| 项目关联 | [learn-fpga](/projects/learn-fpga) | Nand2Tetris 的 CPU 是「模拟器里的理想机器」；learn-fpga 把它落到真实 FPGA 与 RISC-V 上，是天然的下一站。 |

## 9. 延伸阅读

- 课程官网（含课程大纲与工具下载）：<https://www.nand2tetris.org/>
- 模拟器与工具包：<https://www.nand2tetris.org/software>
- 官方 Web IDE（免安装）：<https://github.com/nand2tetris/web-ide>
- 仓库 release（每期 `YYYY-WW-N`，附件是 `projects.zip`）：<https://github.com/nand2tetris/projects/releases>
- 配套教材第 2 版（原书官网有勘误与补充材料）

> **待核实**：第 12 章 OS 的完整实现（`Math.multiply` 等）在仓库中只有骨架，完成度取决于课程版本；开始前先确认当前 release 的 `12/` 内容。