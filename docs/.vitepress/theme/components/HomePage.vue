<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { readResume, type ResumeEntry } from '../resume'
import HomeSelections from './HomeSelections.vue'
import ResumeCard from './ResumeCard.vue'

const { page } = useData()
const stats: Record<string, string | number> = page.value.stats ?? {}
const recent: { route: string; title: string; updated: string }[] = page.value.recent ?? []
const entries = ref<ResumeEntry[]>([])

// 服务端和水合首帧共用首访版，挂载后再读本机进度。
onMounted(() => { entries.value = readResume() })

function openSearch() {
  document.querySelector<HTMLButtonElement>('#local-search button')?.click()
}

const shortcuts = [
  { title: 'PTA 题解检索', short: 'PTA 查题', href: '/c/pta/' },
  { title: 'C 语言易错点速查', short: 'C 速查', href: '/c/notes/appendix-a' },
  { title: '串口丢数据排查', short: '串口调试', href: '/knowledge/topics/communication-and-buffers' }
]

const courses = [
  { title: 'C 语言与程序设计', path: '/c/', quick: '易错点总表', href: '/c/notes/appendix-a' },
  { title: 'STM32 嵌入式', path: '/stm32/', quick: '从开箱到点灯', href: '/stm32/onramp/00-from-box-to-blink' },
  { title: '电路基础程序设计', path: '/learn/circuit-programming/', quick: '基本定律', href: '/learn/circuit-programming/chapters/01-basic-concepts' },
  { title: '机器人队培训', path: '/rc-embedded/', quick: '按键消抖', href: '/rc-embedded/examples/perfect-switch' },
  { title: '线性代数', path: '/learn/linear-algebra/', quick: '公式速查', href: '/learn/linear-algebra/cheatsheet' },
  { title: '数学分析', path: '/learn/mathematical-analysis/' },
  { title: '英语四六级', path: '/learn/english/', quick: '做题手册', href: '/learn/english/exam-handbook' },
  { title: '自学教材', path: '/learn/ai-book/' }
]
</script>

<template>
  <div id="top" class="r-home" :class="{ 'r-return': entries.length }">
    <ResumeCard v-if="entries.length" :entries="entries" />
    <header class="r-hero">
      <component :is="entries.length ? 'span' : 'h1'" class="r-display" lang="en"><span class="r-initial" aria-hidden="true"></span>Rysta</component>
      <div v-if="!entries.length" class="r-intro">
        <p class="r-lead">C 语言 · 电路 · 嵌入式系统</p>
        <p class="r-tagline" lang="en">Think clearly. <em>Build deeply.</em></p>
      </div>
      <nav class="r-tools" aria-label="阅读工具">
        <button type="button" aria-haspopup="dialog" @click="openSearch">
          <span class="vpi-search" aria-hidden="true"></span>搜索笔记、题解与概念
        </button>
        <a href="/bookmarks/">书签</a>
      </nav>
    </header>

    <nav class="r-hero-actions" aria-label="快捷入口">
      <a v-for="(item, index) in shortcuts" :key="item.href" :href="item.href">
        <span class="r-course-no" aria-hidden="true">0{{ index + 1 }}</span>
        <span class="r-action-full">{{ item.title }}</span>
        <span class="r-action-short">{{ item.short }}</span>
        <span class="vpi-arrow-right" aria-hidden="true"></span>
      </a>
    </nav>

    <section v-if="entries.length && recent.length" class="r-sec r-recent" aria-labelledby="r-recent-title">
      <h2 id="r-recent-title" class="r-title">最近更新</h2>
      <ul>
        <li v-for="item in recent" :key="item.route">
          <a :href="item.route">
            <time :datetime="item.updated">{{ item.updated }}</time>
            <span>{{ item.title }}</span>
            <span class="vpi-chevron-right" aria-hidden="true"></span>
          </a>
        </li>
      </ul>
    </section>

    <section class="r-sec" aria-labelledby="r-library-title">
      <div class="r-sec-head">
        <h2 id="r-library-title" class="r-title">常用资料</h2>
        <a href="/learn/">全部 {{ courses.length }} 个学习栏目 <span class="vpi-arrow-right" aria-hidden="true"></span></a>
      </div>
      <ul class="r-library">
        <li v-for="(course, index) in courses" :key="course.path" class="r-course">
          <a :href="course.path">
            <span class="r-course-no" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
            {{ course.title }}
          </a>
          <a v-if="course.href" class="r-quick" :href="course.href">{{ course.quick }}</a>
        </li>
      </ul>
    </section>

    <HomeSelections />

    <nav class="r-sec" aria-labelledby="r-explore-title">
      <h2 id="r-explore-title" class="r-title">全部栏目</h2>
      <div class="r-entries">
        <a class="sec-learn" href="/learn/"><span lang="en">Learn</span>课程与资料</a>
        <a class="sec-knowledge" href="/knowledge/"><span lang="en">Knowledge</span>知识网络</a>
        <a class="sec-research" href="/research/"><span lang="en">Research</span>研究笔记</a>
        <a class="sec-build" href="/projects/"><span lang="en">Build</span>开源项目导读</a>
      </div>
    </nav>

    <footer class="r-footer">
      <ul class="r-ledger" aria-label="收录统计">
        <li>C 笔记 {{ stats['notes.chapters'] }} 章</li>
        <li>PTA 收录 {{ stats['pta.total'] }} 题</li>
        <li>STM32 教程 {{ stats['stm32.chapters'] }} 章</li>
        <li>电路讲义 {{ stats['circuit.chapters'] }} 章</li>
        <li>论文精读 {{ stats['research.notes'] }} 篇</li>
        <li>开源项目导读 {{ stats['projects.archives'] }} 篇</li>
      </ul>
      <div class="r-footer-links">
        <span class="r-wordmark">RYSTA</span>
        <a href="/knowledge/maps/">知识地图</a>
        <a href="/knowledge/topics/">跨课程专题</a>
        <a href="/bookmarks/">书签</a>
      </div>
    </footer>
  </div>
</template>
