---
layout: home
pageClass: rysta-home
description: Rysta 是一个持续学习、研究与实验的个人知识空间：C 语言复习笔记、PTA 题解、STM32 嵌入式教程、英语四六级、数学分析与线性代数资料，以及五个开源项目的档案。
---

<div class="r-home">
  <header class="r-hero" id="top">
    <div class="r-hero-main">
      <div class="r-brand">
        <span class="r-seal">
          <img class="r-logo" src="/brand/rysta-logo.png" width="52" height="52" alt="" aria-hidden="true" />
        </span>
        <span class="r-word">RYSTA</span>
      </div>
      <p class="r-coord">Silicon · Embedded · Systems · AI</p>
      <h1 class="r-slogan">Learning is a journey.<br />Knowledge is its trace.</h1>
      <p class="r-lead">一个持续学习、研究与实验的个人知识空间：把课程笔记、题解与工程实验，整理成可以检索、可以回看、可以连接的体系。</p>
      <p class="r-hint"><kbd>Ctrl</kbd><kbd>K</kbd> 搜索 __KBSTAT:pta.total__ 道题、__KBSTAT:stm32.chapters__ 章教程、__KBSTAT:english.articles__ 篇英语资料、__KBSTAT:research.notes__ 篇论文精读、__KBSTAT:projects.archives__ 个项目档案、__KBSTAT:math.pdfs__ 份数学分析 PDF，以及线代 __KBSTAT:linearAlgebra.chapters__ 章、__KBSTAT:linearAlgebra.topics__ 个专题与 __KBSTAT:linearAlgebra.cheatsheetSections__ 节速查</p>
    </div>
    <aside class="r-stack" aria-label="技术栈铭牌">
      <p class="r-stack-head"><span>System stack</span><span class="r-stack-ver">RYSTA · 2.0</span></p>
      <ul class="r-stack-list">
        <li><span class="r-stack-id">LANG</span><span class="r-stack-name">C 语言与计算导论</span><span class="r-stack-meta">__KBSTAT:pta.total__ 题</span></li>
        <li><span class="r-stack-id">MCU</span><span class="r-stack-name">STM32 嵌入式</span><span class="r-stack-meta">__KBSTAT:stm32.chapters__ 章</span></li>
        <li><span class="r-stack-id">MOTION</span><span class="r-stack-name">机器人队培训</span><span class="r-stack-meta">__KBSTAT:rc.lectures__ 讲</span></li>
        <li><span class="r-stack-id">BUILD</span><span class="r-stack-name">开源项目档案</span><span class="r-stack-meta">__KBSTAT:projects.archives__ 份</span></li>
      </ul>
      <p class="r-stack-foot"><span class="r-stack-dot" aria-hidden="true"></span>Learning in progress</p>
    </aside>
  </header>

  <ResumeCard />

  <section class="r-sec" aria-labelledby="r-domains-title">
    <p class="r-label">Knowledge domains</p>
    <h2 class="r-title" id="r-domains-title">四种并行的知识活动</h2>
    <ul class="r-domains">
      <li class="r-domain is-live">
        <span class="r-badge">Live</span>
        <h3 class="r-domain-name">Learn</h3>
        <p class="r-domain-desc">系统学习：课程笔记、教材梳理、题解与复习资料。</p>
        <a class="r-go" href="/learn/">进入 Learn <span aria-hidden="true">→</span></a>
      </li>
      <li class="r-domain is-live">
        <span class="r-badge">Live</span>
        <h3 class="r-domain-name">Research</h3>
        <p class="r-domain-desc">论文与技术调研：芯片体系结构、AI 核心架构、端侧 TinyML 三条线的精读记录。</p>
        <a class="r-go" href="/research/">进入 Research <span aria-hidden="true">→</span></a>
      </li>
      <li class="r-domain is-live">
        <span class="r-badge">Live</span>
        <h3 class="r-domain-name">Build</h3>
        <p class="r-domain-desc">编程项目、嵌入式实验与工程日志：五个可复用的项目档案。</p>
        <a class="r-go" href="/projects/">进入 Build <span aria-hidden="true">→</span></a>
      </li>
      <li class="r-domain">
        <span class="r-badge">Planned</span>
        <h3 class="r-domain-name">Journal</h3>
        <p class="r-domain-desc">学习复盘、阶段总结与思考。</p>
      </li>
    </ul>
  </section>

  <section class="r-sec" aria-labelledby="r-library-title">
    <p class="r-label">Learning library</p>
    <h2 class="r-title" id="r-library-title">现在就能读的六门课</h2>
    <ul class="r-library">
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">计算导论与程序设计 <span class="r-kind">Course</span></h3>
          <p class="r-course-desc">从计算机基础、C 语言语法一路到指针、文件，再到操作系统、网络、数据库与信息安全，一门课把复习笔记、PTA 题解和速查专题串起来。</p>
          <p class="r-metrics">__KBSTAT:notes.chapters__ 章笔记 · 易错点总表 · 4 个题集共 __KBSTAT:pta.total__ 题（已通过 __KBSTAT:pta.ac__）· __KBSTAT:c.topics__ 篇专题</p>
        </div>
        <div class="r-course-links">
          <a href="/c/notes/ch01">第 1 章 <span aria-hidden="true">→</span></a>
          <a href="/c/">全部笔记 <span aria-hidden="true">→</span></a>
        </div>
      </li>
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">STM32 嵌入式 <span class="r-kind">Course</span></h3>
          <p class="r-course-desc">从点亮一颗灯到交付一个系统，覆盖裸机驱动、可靠性与 RTOS、多平台连接、运动控制和项目实战。</p>
          <p class="r-metrics">__KBSTAT:stm32.chapters__ 章（__KBSTAT:stm32.parts__ 个部分）+ __KBSTAT:stm32.appendices__ 附录 · __KBSTAT:stm32.figures__ 张原理图 · __KBSTAT:stm32.animations__ 个动画 · __KBSTAT:stm32.quizzes__ 套测验</p>
        </div>
        <div class="r-course-links">
          <a href="/stm32/onramp/00-from-box-to-blink">从开箱到点灯 <span aria-hidden="true">→</span></a>
          <a href="/stm32/">教程总览 <span aria-hidden="true">→</span></a>
        </div>
      </li>
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">机器人队嵌入式培训 <span class="r-kind">Course</span></h3>
          <p class="r-course-desc">2026 秋招培训：从工程结构、工具链到 MCU 与电机控制，边学边烧板，课件与可运行例程双向互链。</p>
          <p class="r-metrics">__KBSTAT:rc.lectures__ 讲课件 · __KBSTAT:rc.examples__ 个可烧录例程</p>
        </div>
        <div class="r-course-links">
          <a href="/rc-embedded/lectures/01-intro">第 1 讲导论 <span aria-hidden="true">→</span></a>
          <a href="/rc-embedded/">培训总览 <span aria-hidden="true">→</span></a>
        </div>
      </li>
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">英语四六级复习资料 <span class="r-kind">Resource</span></h3>
          <p class="r-course-desc">把词汇、精读、翻译与作文并排整理：240 组主题词、__KBSTAT:english.readings__ 篇外刊精读、18 类翻译语言点、可直接背的模板与范文，另附 7 页做题手册。</p>
          <p class="r-metrics">240 组词汇 · __KBSTAT:english.readings__ 篇精读 · 10 篇翻译 · 18 类语言点 · 7 页手册</p>
        </div>
        <div class="r-course-links">
          <a href="/learn/english/vocabulary/">词汇总览 <span aria-hidden="true">→</span></a>
          <a href="/learn/english/exam-handbook">做题手册 <span aria-hidden="true">→</span></a>
          <a href="/learn/english/">英语总览 <span aria-hidden="true">→</span></a>
        </div>
      </li>
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">数学分析资料 <span class="r-kind">Resource</span></h3>
          <p class="r-course-desc">把分类题解、积分专题、积分表与高等数学拾遗放在一处：从系统刷题到思路拓展，四份原版 PDF 按需要直接打开。</p>
          <p class="r-metrics">__KBSTAT:math.pdfs__ 份原版 PDF · 合计 1254 页 · 999 + 208 + 43 + 4 页</p>
        </div>
        <div class="r-course-links">
          <a href="/learn/mathematical-analysis/">资料总览 <span aria-hidden="true">→</span></a>
          <a href="/learn/mathematical-analysis/analysis-demo-1.4.2-electronic.pdf" target="_blank" rel="noopener noreferrer">工科数分 PDF <span aria-hidden="true">↗</span></a>
        </div>
      </li>
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">线性代数复习 <span class="r-kind">Course</span></h3>
          <p class="r-course-desc">先用 __KBSTAT:linearAlgebra.chapters__ 章分章梳理和 __KBSTAT:linearAlgebra.topics__ 个综合专题建立体系，再用 9 页 __KBSTAT:linearAlgebra.cheatsheetSections__ 节公式速查默写判定条件与易错边界；另配 278 页分类题集，历年真题解答统一折叠。</p>
          <p class="r-metrics">__KBSTAT:linearAlgebra.chapters__ 章梳理 · __KBSTAT:linearAlgebra.topics__ 个综合专题 · __KBSTAT:linearAlgebra.cheatsheetSections__ 节速查 · 8 处校注 · __KBSTAT:linearAlgebra.pdfs__ 份原版 PDF</p>
        </div>
        <div class="r-course-links">
          <a href="/learn/linear-algebra/">复习总览 <span aria-hidden="true">→</span></a>
          <a href="/learn/linear-algebra/cheatsheet">10 页纸速查 <span aria-hidden="true">→</span></a>
          <a href="/learn/linear-algebra/kaodian.pdf">原版 PDF <span aria-hidden="true">→</span></a>
        </div>
      </li>
    </ul>
  </section>

  <section class="r-sec" aria-labelledby="r-featured-title">
    <p class="r-label">Featured knowledge</p>
    <h2 class="r-title" id="r-featured-title">值得先看的三页</h2>
    <ul class="r-featured">
      <li class="r-feature">
        <span class="r-kicker">复习 · C</span>
        <h3 class="r-feature-name"><a href="/c/notes/appendix-a">十一章易错点总表</a></h3>
        <p class="r-feature-why">考前最后一遍：把 11 章的高频错误按章排开，查漏比刷题快。</p>
        <a class="r-go" href="/c/notes/appendix-a">打开 <span aria-hidden="true">→</span></a>
      </li>
      <li class="r-feature">
        <span class="r-kicker">教程 · STM32</span>
        <h3 class="r-feature-name"><a href="/stm32/v1-drivers/09-gpio">GPIO · 点灯三步</a></h3>
        <p class="r-feature-why">从时钟、配置到发令，用最小的例程把 GPIO 讲完，配图与测验都在同一页。</p>
        <a class="r-go" href="/stm32/v1-drivers/09-gpio">打开 <span aria-hidden="true">→</span></a>
      </li>
      <li class="r-feature">
        <span class="r-kicker">速查 · C</span>
        <h3 class="r-feature-name"><a href="/c/notes/extras">配套速查页</a></h3>
        <p class="r-feature-why">格式说明符、数学函数与字符串函数，写代码时随手翻，不必翻回正文。</p>
        <a class="r-go" href="/c/notes/extras">打开 <span aria-hidden="true">→</span></a>
      </li>
    </ul>
  </section>
</div>
