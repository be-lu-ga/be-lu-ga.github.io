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
  <div id="top" class="r-home">
    <ResumeCard v-if="entries.length" :entries="entries" />
    <header class="r-hero">
      <div class="r-masthead">
        <component :is="entries.length ? 'span' : 'h1'" class="r-display" lang="en"><span class="r-initial">R</span>ysta</component>
        <span class="r-masthead-rule" aria-hidden="true"></span>
        <nav class="r-tools" aria-label="阅读工具">
          <button type="button" @click="openSearch">
            <span class="vpi-search" aria-hidden="true"></span>搜索全站
          </button>
          <a href="/bookmarks/">我的书签</a>
        </nav>
      </div>
      <div v-if="!entries.length" class="r-intro">
        <p class="r-tagline" lang="en">Think clearly. <em>Build deeply.</em></p>
        <p class="r-lead">C 语言 · 电路 · 嵌入式系统</p>
      </div>
    </header>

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

    <HomeSelections v-if="!entries.length" />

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

    <nav class="r-sec" aria-labelledby="r-explore-title">
      <h2 id="r-explore-title" class="r-title">全部栏目</h2>
      <div class="r-entries">
        <a class="sec-learn" href="/learn/"><span lang="en">Learn</span>课程与资料</a>
        <a class="sec-knowledge" href="/knowledge/"><span lang="en">Knowledge</span>知识网络</a>
        <a class="sec-research" href="/research/"><span lang="en">Research</span>研究笔记</a>
        <a class="sec-build" href="/projects/"><span lang="en">Build</span>开源项目导读</a>
      </div>
    </nav>

    <HomeSelections v-if="entries.length" />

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
