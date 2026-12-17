<script setup lang="ts">
/**
 * 首页（T4）。
 *
 * 为什么是组件而不是 index.md 里的 HTML：Markdown 的 html_block 遇到空行就
 * 结束，之后再遇到缩进的 HTML 会被当成「缩进代码块」原样打印出来 —— 首页
 * 结构层级深、空行多，放在 Markdown 里会整段变成 <pre><code>。首页本来也
 * 没有可搜的正文，所以正文交给组件，index.md 只留 frontmatter。
 *
 * 统计数字走 __KBSTAT:<key>__ 占位符：构建期由 config.mts 的 transformHtml
 * 换成真实计数，客户端切页由 markdown 的 kbstat-tokens 规则替换，两条路径
 * 都不会露出占位符，也不会写死任何数字。
 */
import { useData } from 'vitepress'
import ResumeCard from './ResumeCard.vue'

const { page } = useData()

/** 站点计数由构建期 page-context.mts 随 pageData 注入（见 injectPageContext 注释）。 */
const STATS: Record<string, string | number> = page.value.stats ?? {}
function stat(key: string): string | number {
  return STATS[key] ?? ''
}

/**
 * Hero 里的搜索入口：直接触发默认主题的搜索按钮，键盘用户仍可用 Ctrl/⌘+K。
 * 按钮在导航渲染后才存在，所以按需查询，不缓存节点。
 */
function openSearch() {
  document.querySelector<HTMLButtonElement>('#local-search button')?.click()
}
</script>

<template>
  <div class="r-home">
    <header class="r-hero" id="top">
      <div class="r-hero-main">
        <p class="r-masthead">
          <img class="r-mark" src="/brand/rysta-logo.png" width="34" height="34" alt="" aria-hidden="true" />
          <span class="r-wordmark">RYSTA</span>
          <span class="r-masthead-rule" aria-hidden="true"></span>
          <span class="r-tagline">Personal knowledge · Research · Engineering</span>
        </p>
        <h1 class="r-display" aria-label="Think clearly. Build deeply.">
          <span class="r-display-l1">Think clearly.</span>
          <span class="r-display-l2"><span class="r-display-rule" aria-hidden="true"></span>Build deeply.</span>
        </h1>
        <p class="r-lead">
          一个人从课程、论文到工程的完整学习痕迹：C 语言与计算导论、数学分析与线性代数、STM32 嵌入式、英语四六级资料，以及芯片体系结构、AI 核心架构、端侧 TinyML 三条研究线。所有内容以 Markdown 维护，写着写着就成了体系。
        </p>
        <div class="r-hero-actions">
          <a class="r-btn r-btn-primary" href="/learn/">从学习开始</a>
          <a class="r-btn" href="/research/">读研究笔记</a>
          <button class="r-hint" type="button" @click="openSearch">
            <kbd>Ctrl</kbd><kbd>K</kbd> 搜索全站
          </button>
        </div>
      </div>

      <aside class="r-ledger" aria-labelledby="r-ledger-title">
        <p class="r-ledger-head">
          <span id="r-ledger-title">Knowledge overview</span>
          <span class="r-ledger-ver">RYSTA · 2.0</span>
        </p>
        <dl class="r-ledger-list">
          <div><dt>复习笔记</dt><dd><b>{{ stat('notes.chapters') }}</b> 章</dd></div>
          <div><dt>PTA 题解</dt><dd><b>{{ stat('pta.total') }}</b> 题</dd></div>
          <div><dt>论文精读</dt><dd><b>{{ stat('research.notes') }}</b> 篇</dd></div>
          <div><dt>STM32 教程</dt><dd><b>{{ stat('stm32.chapters') }}</b> 章</dd></div>
          <div><dt>英语资料</dt><dd><b>{{ stat('english.articles') }}</b> 篇</dd></div>
          <div><dt>项目档案</dt><dd><b>{{ stat('projects.archives') }}</b> 份</dd></div>
        </dl>
        <p class="r-ledger-foot"><span class="r-ledger-dot" aria-hidden="true"></span>数字随内容自动统计</p>
      </aside>
    </header>

    <ResumeCard />

    <section class="r-sec sec-learn" aria-labelledby="r-explore-title">
      <div class="r-sec-head">
        <p class="r-label">Explore</p>
        <h2 class="r-title" id="r-explore-title">四种知识活动</h2>
        <p class="r-sec-note">课程按周推进，研究按论文推进，项目按交付推进，四者共用同一套术语与链接。</p>
      </div>

      <ul class="r-entries">
        <li class="r-entry sec-learn">
          <p class="r-entry-idx">01</p>
          <p class="r-entry-en">Learn</p>
          <h3 class="r-entry-name">学习</h3>
          <p class="r-entry-desc">系统推进的课程：从语法到体系结构，配有题解、速查与复习路径。</p>
          <ul class="r-entry-links">
            <li><a href="/learn/">学习总览</a></li>
            <li><a href="/c/">C 语言与计算导论</a></li>
            <li><a href="/stm32/">STM32 嵌入式</a></li>
          </ul>
        </li>
        <li class="r-entry sec-research">
          <p class="r-entry-idx">02</p>
          <p class="r-entry-en">Research</p>
          <h3 class="r-entry-name">研究</h3>
          <p class="r-entry-desc">论文与架构调研：固定结构读机制、结论与适用边界，保留公式与实验数据。</p>
          <ul class="r-entry-links">
            <li><a href="/research/">研究总览</a></li>
            <li><a href="/research/ai-core/transformer">Transformer 精读</a></li>
            <li><a href="/research/architecture/roofline">Roofline 模型</a></li>
          </ul>
        </li>
        <li class="r-entry sec-build">
          <p class="r-entry-idx">03</p>
          <p class="r-entry-en">Build</p>
          <h3 class="r-entry-name">构建</h3>
          <p class="r-entry-desc">可运行、可复盘的工程档案：目标、技术栈、架构取舍与交付结果。</p>
          <ul class="r-entry-links">
            <li><a href="/projects/">项目档案</a></li>
            <li><a href="/projects/uicrm-embedded">UICRM-Embedded</a></li>
            <li><a href="/projects/micrograd">micrograd</a></li>
          </ul>
        </li>
        <li class="r-entry sec-knowledge">
          <p class="r-entry-idx">04</p>
          <p class="r-entry-en">Knowledge</p>
          <h3 class="r-entry-name">知识网络</h3>
          <p class="r-entry-desc">跨课程的概念、专题与地图：把同一件事在不同课里出现的形态连起来。</p>
          <ul class="r-entry-links">
            <li><a href="/knowledge/">知识入口</a></li>
            <li><a href="/knowledge/maps/">两张知识地图</a></li>
            <li><a href="/knowledge/topics/">跨课程专题</a></li>
          </ul>
        </li>
      </ul>

      <p class="r-planned">Journal · 学习复盘与阶段总结，仍未上线，按计划推进中。</p>
    </section>

    <section class="r-sec sec-learn" aria-labelledby="r-library-title">
      <div class="r-sec-head">
        <p class="r-label">Library</p>
        <h2 class="r-title" id="r-library-title">现在就能读的七门课</h2>
        <p class="r-sec-note">按投入产出排序，先给能直接用的：题解、速查、原版资料。</p>
      </div>

      <ul class="r-library">
        <li class="r-course">
          <p class="r-course-no">01</p>
          <div class="r-course-main">
            <h3 class="r-course-name">计算导论与程序设计 <span class="r-kind">Course</span></h3>
            <p class="r-course-desc">
              从计算机基础、C 语言语法一路到指针、文件，再到操作系统、网络、数据库与信息安全，一门课把复习笔记、PTA 题解和速查专题串起来。
            </p>
            <p class="r-metrics">
              {{ stat('notes.chapters') }} 章笔记 · 易错点总表 · 4 个题集共 {{ stat('pta.total') }} 题（已通过 {{ stat('pta.ac') }}）· {{ stat('c.topics') }} 篇专题
            </p>
          </div>
          <div class="r-course-links">
            <a href="/c/notes/ch01">第 1 章 <span aria-hidden="true">→</span></a>
            <a href="/c/">全部笔记 <span aria-hidden="true">→</span></a>
          </div>
        </li>
        <li class="r-course">
          <p class="r-course-no">02</p>
          <div class="r-course-main">
            <h3 class="r-course-name">STM32 嵌入式 <span class="r-kind">Course</span></h3>
            <p class="r-course-desc">
              从点亮一颗灯到交付一个系统，覆盖裸机驱动、可靠性与 RTOS、多平台连接、运动控制和项目实战。
            </p>
            <p class="r-metrics">
              {{ stat('stm32.chapters') }} 章（{{ stat('stm32.parts') }} 个部分）+ {{ stat('stm32.appendices') }} 附录 · {{ stat('stm32.figures') }} 张原理图 · {{ stat('stm32.animations') }} 个动画 · {{ stat('stm32.quizzes') }} 套测验
            </p>
          </div>
          <div class="r-course-links">
            <a href="/stm32/onramp/00-from-box-to-blink">从开箱到点灯 <span aria-hidden="true">→</span></a>
            <a href="/stm32/">教程总览 <span aria-hidden="true">→</span></a>
          </div>
        </li>
        <li class="r-course">
          <p class="r-course-no">03</p>
          <div class="r-course-main">
            <h3 class="r-course-name">机器人队嵌入式培训 <span class="r-kind">Course</span></h3>
            <p class="r-course-desc">
              2026 秋招培训：从工程结构、工具链到 MCU 与电机控制，边学边烧板，课件与可运行例程双向互链。
            </p>
            <p class="r-metrics">{{ stat('rc.lectures') }} 讲课件 · {{ stat('rc.examples') }} 个可烧录例程</p>
          </div>
          <div class="r-course-links">
            <a href="/rc-embedded/lectures/01-intro">第 1 讲导论 <span aria-hidden="true">→</span></a>
            <a href="/rc-embedded/">培训总览 <span aria-hidden="true">→</span></a>
          </div>
        </li>
        <li class="r-course">
          <p class="r-course-no">04</p>
          <div class="r-course-main">
            <h3 class="r-course-name">英语四六级复习资料 <span class="r-kind">Resource</span></h3>
            <p class="r-course-desc">
              把词汇、精读、翻译与作文并排整理：240 组主题词、{{ stat('english.readings') }} 篇外刊精读、18 类翻译语言点、可直接背的模板与范文，另附 7 页做题手册。
            </p>
            <p class="r-metrics">240 组词汇 · {{ stat('english.readings') }} 篇精读 · 10 篇翻译 · 18 类语言点 · 7 页手册</p>
          </div>
          <div class="r-course-links">
            <a href="/learn/english/vocabulary/">词汇总览 <span aria-hidden="true">→</span></a>
            <a href="/learn/english/exam-handbook">做题手册 <span aria-hidden="true">→</span></a>
            <a href="/learn/english/">英语总览 <span aria-hidden="true">→</span></a>
          </div>
        </li>
        <li class="r-course">
          <p class="r-course-no">05</p>
          <div class="r-course-main">
            <h3 class="r-course-name">数学分析资料 <span class="r-kind">Resource</span></h3>
            <p class="r-course-desc">
              把分类题解、积分专题、积分表与高等数学拾遗放在一处：从系统刷题到思路拓展，四份原版 PDF 按需要直接打开。
            </p>
            <p class="r-metrics">{{ stat('math.pdfs') }} 份原版 PDF · 合计 1254 页</p>
          </div>
          <div class="r-course-links">
            <a href="/learn/mathematical-analysis/">资料总览 <span aria-hidden="true">→</span></a>
          </div>
        </li>
        <li class="r-course">
          <p class="r-course-no">06</p>
          <div class="r-course-main">
            <h3 class="r-course-name">线性代数复习 <span class="r-kind">Course</span></h3>
            <p class="r-course-desc">
              先用 {{ stat('linearAlgebra.chapters') }} 章分章梳理和 {{ stat('linearAlgebra.topics') }} 个综合专题建立体系，再用 {{ stat('linearAlgebra.cheatsheetSections') }} 节公式速查默写判定条件与易错边界。
            </p>
            <p class="r-metrics">
              {{ stat('linearAlgebra.chapters') }} 章梳理 · {{ stat('linearAlgebra.topics') }} 个综合专题 · {{ stat('linearAlgebra.cheatsheetSections') }} 节速查 · {{ stat('linearAlgebra.pdfs') }} 份原版 PDF
            </p>
          </div>
          <div class="r-course-links">
            <a href="/learn/linear-algebra/">复习总览 <span aria-hidden="true">→</span></a>
            <a href="/learn/linear-algebra/cheatsheet">速查页 <span aria-hidden="true">→</span></a>
          </div>
        </li>
        <li class="r-course">
          <p class="r-course-no">07</p>
          <div class="r-course-main">
            <h3 class="r-course-name">电路基础程序设计 <span class="r-kind">Course</span></h3>
            <p class="r-course-desc">
              Multisim 仿真讲义的 9 章重排：参考方向、KCL/KVL、网络定理一路做到三相电、动态电路与二端口网络；每个定律都配有可复现的仿真步骤与示波器读数。
            </p>
            <p class="r-metrics">{{ stat('circuit.chapters') }} 章 · {{ stat('circuit.figures') }} 张配图（重绘图 + 实测波形）· {{ stat('circuit.sourcePages') }} 页原文 · 七种 Multisim 分析法</p>
          </div>
          <div class="r-course-links">
            <a href="/learn/circuit-programming/chapters/01-basic-concepts">第 1 章 <span aria-hidden="true">→</span></a>
            <a href="/learn/circuit-programming/">课件总览 <span aria-hidden="true">→</span></a>
          </div>
        </li>
      </ul>
    </section>

    <section class="r-sec sec-knowledge" aria-labelledby="r-featured-title">
      <div class="r-sec-head">
        <p class="r-label">Selected</p>
        <h2 class="r-title" id="r-featured-title">值得先看的三页</h2>
        <p class="r-sec-note">三份不同类型的内容，用来判断这个库的写作密度。</p>
      </div>

      <ul class="r-selected">
        <li class="r-pick">
          <p class="r-pick-kind">论文精读 · AI 核心</p>
          <h3 class="r-pick-name"><a href="/research/ai-core/transformer">Transformer</a></h3>
          <p class="r-pick-why">
            完全基于自注意力的序列模型，把任意两位置间的最长依赖路径压缩为常数——机制、公式与复杂度代价在同一页讲完。
          </p>
        </li>
        <li class="r-pick">
          <p class="r-pick-kind">概念卡 · 系统</p>
          <h3 class="r-pick-name"><a href="/concepts/ring-buffer">环形缓冲区</a></h3>
          <p class="r-pick-why">
            固定数组加读写指针回绕，把生产与消费解耦；真正要记的是空/满判定、容量代价与并发约束，不是「一个数组」。
          </p>
        </li>
        <li class="r-pick">
          <p class="r-pick-kind">项目档案 · 工程</p>
          <h3 class="r-pick-name"><a href="/projects/uicrm-embedded">UICRM-Embedded</a></h3>
          <p class="r-pick-why">
            RoboMaster 战队的开源嵌入式固件：CMake 组织、多板卡分层、RTOS 任务化，学完 STM32 后读真实工程的最佳样本。
          </p>
        </li>
      </ul>
    </section>

    <footer class="r-footer">
      <div class="r-footer-inner">
        <div class="r-footer-brand">
          <p class="r-footer-word">RYSTA</p>
          <p class="r-footer-desc">Personal knowledge · Research · Engineering</p>
        </div>
        <div class="r-footer-col">
          <p class="r-footer-label">内容</p>
          <a href="/learn/">学习</a>
          <a href="/research/">研究</a>
          <a href="/projects/">项目</a>
          <a href="/knowledge/">知识网络</a>
        </div>
        <div class="r-footer-col">
          <p class="r-footer-label">索引</p>
          <a href="/knowledge/maps/">知识地图</a>
          <a href="/knowledge/topics/">跨课程专题</a>
          <a href="/c/">C 语言</a>
          <a href="/stm32/">STM32</a>
        </div>
        <p class="r-footer-note">Markdown 维护 · VitePress 构建 · Cloudflare Pages 托管</p>
      </div>
    </footer>
  </div>
</template>
