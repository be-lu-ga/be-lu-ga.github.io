---
layout: home
pageClass: rysta-home
description: Rysta 是一个持续学习、研究与实验的个人知识空间：C 语言复习笔记、PTA 题解与 STM32 嵌入式教程。
---

<div class="r-home">
  <header class="r-hero" id="top">
    <div class="r-brand">
      <svg class="r-mark" viewBox="0 0 96 96" role="img" aria-label="Rysta">
        <path d="M30 84V14H58a20 20 0 0 1 0 40H30" fill="none" stroke="currentColor" stroke-width="10" />
        <path d="M52 54l22 30" fill="none" stroke="currentColor" stroke-width="10" />
      </svg>
      <span class="r-word">RYSTA</span>
    </div>
    <h1 class="r-slogan">Learning is a journey.<br />Knowledge is its trace.</h1>
    <p class="r-lead">一个持续学习、研究与实验的个人知识空间：把课程笔记、题解与工程实验，整理成可以检索、可以回看、可以连接的体系。</p>
    <p class="r-hint"><kbd>Ctrl</kbd><kbd>K</kbd> 搜索 343 道题、47 章教程与 3 篇专题</p>
  </header>

  <section class="r-sec" aria-labelledby="r-domains-title">
    <p class="r-label">Knowledge domains</p>
    <h2 class="r-title" id="r-domains-title">四种并行的知识活动</h2>
    <ul class="r-domains">
      <li class="r-domain is-live">
        <span class="r-badge">Live</span>
        <h3 class="r-domain-name">Learn</h3>
        <p class="r-domain-desc">系统学习：课程笔记、教材梳理、题解与复习资料。</p>
        <a class="r-go" href="/c/">进入 Learn <span aria-hidden="true">→</span></a>
      </li>
      <li class="r-domain">
        <span class="r-badge">Planned</span>
        <h3 class="r-domain-name">Research</h3>
        <p class="r-domain-desc">论文、技术调研与方向探索的阅读记录。</p>
      </li>
      <li class="r-domain">
        <span class="r-badge">Planned</span>
        <h3 class="r-domain-name">Build</h3>
        <p class="r-domain-desc">编程项目、嵌入式实验与工程日志。</p>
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
    <h2 class="r-title" id="r-library-title">现在就能读的两门课</h2>
    <ul class="r-library">
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">计算导论与程序设计 <span class="r-kind">Course</span></h3>
          <p class="r-course-desc">从计算机基础到指针与文件，按课程整理的 7 章复习笔记，配 343 道 PTA 题解与 3 篇专题。</p>
          <p class="r-metrics">7 章笔记 · 易错点总表 · 3 题集 343 题 · 3 篇专题</p>
        </div>
        <div class="r-course-links">
          <a href="/c/notes/ch01">第 1 章 <span aria-hidden="true">→</span></a>
          <a href="/c/">全部笔记 <span aria-hidden="true">→</span></a>
        </div>
      </li>
      <li class="r-course">
        <div class="r-course-main">
          <h3 class="r-course-name">STM32 嵌入式 <span class="r-kind">Course</span></h3>
          <p class="r-course-desc">从点亮一颗灯到交付一个系统：47 章教程（9 个部分）与 6 个附录，57 张原理图、15 个动画场景和 13 套随堂测验。</p>
          <p class="r-metrics">47 章 + 6 附录 · 57 张原理图 · 15 个动画 · 13 套测验</p>
        </div>
        <div class="r-course-links">
          <a href="/stm32/onramp/00-from-box-to-blink">从开箱到点灯 <span aria-hidden="true">→</span></a>
          <a href="/stm32/">教程总览 <span aria-hidden="true">→</span></a>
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
        <h3 class="r-feature-name"><a href="/c/notes/appendix-a">七章易错点总表</a></h3>
        <p class="r-feature-why">考前最后一遍：把 7 章的高频错误按章排开，查漏比刷题快。</p>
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

  <footer class="r-footer">
    <div class="r-lockup">
      <svg class="r-mark" viewBox="0 0 96 96" role="img" aria-label="Rysta">
        <path d="M30 84V14H58a20 20 0 0 1 0 40H30" fill="none" stroke="currentColor" stroke-width="10" />
        <path d="M52 54l22 30" fill="none" stroke="currentColor" stroke-width="10" />
      </svg>
      <span class="r-word">RYSTA</span>
    </div>
    <nav class="r-footer-links" aria-label="站点链接">
      <a href="https://github.com/be-lu-ga/be-lu-ga.github.io">GitHub</a>
      <a href="#top">回到顶部</a>
    </nav>
    <p class="r-copyright">© 2026 Rysta · 内容来自本地笔记与 PTA 题解</p>
  </footer>
</div>
