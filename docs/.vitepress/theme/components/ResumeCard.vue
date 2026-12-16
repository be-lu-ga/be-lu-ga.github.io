<script setup lang="ts">
/**
 * 首页「接着上次读」：最近 3 个正文页，主卡带滚动进度。
 * 数据全在浏览器本地（localStorage），首访为空时整块不渲染。
 */
import { onMounted, ref } from 'vue'
import { readResume, resumeLabel, setResumeTarget, type ResumeEntry } from '../resume'

const entries = ref<ResumeEntry[]>([])

onMounted(() => {
  entries.value = readResume()
})

function when(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))} 分钟前`
  const date = new Date(ts)
  const sameDay = date.toDateString() === new Date().toDateString()
  if (sameDay) {
    const time = date.toTimeString().slice(0, 5)
    return `今天 ${time}`
  }
  if (diff < 48 * 3_600_000) return '昨天'
  const days = Math.round(diff / 86_400_000)
  return days < 30 ? `${days} 天前` : date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })
}

function percentText(percent: number): string {
  if (percent < 0.02) return '刚开头'
  if (percent > 0.97) return '读到底了'
  return `停在 ${Math.round(percent * 100)}%`
}

function barWidth(percent: number): string {
  return `${Math.max(3, Math.round(Math.min(1, percent) * 100))}%`
}

function onOpen(entry: ResumeEntry): void {
  setResumeTarget(entry.path)
}
</script>

<template>
  <section v-if="entries.length" class="r-sec r-resume" aria-labelledby="r-resume-title">
    <p class="r-label">Pick up where you left off</p>
    <h2 class="r-title" id="r-resume-title">接着上次读</h2>
    <ul class="r-resume-list">
      <li
        v-for="(entry, index) in entries"
        :key="entry.path"
        class="r-resume-item"
        :class="{ 'is-current': index === 0 }"
      >
        <a
          class="r-resume-link"
          :href="entry.path"
          :aria-label="`${entry.title}${entry.section ? `，第 ${entry.section.index} 节 ${entry.section.title}` : ''}，${percentText(entry.percent)}，${when(entry.updatedAt)}`"
          @click="onOpen(entry)"
        >
          <span class="r-resume-main">
            <span class="r-resume-where">{{ entry.label || resumeLabel(entry.path) }}</span>
            <span class="r-resume-name">{{ entry.title }}</span>
            <span v-if="entry.section" class="r-resume-section">
              <span class="r-resume-section-no">第 {{ entry.section.index }} 节</span>
              <span class="r-resume-section-title">{{ entry.section.title }}</span>
            </span>
            <span class="r-resume-meta">{{ when(entry.updatedAt) }}读到这里</span>
            <span class="r-resume-path">{{ entry.path }}</span>
          </span>
          <span class="r-resume-side">
            <span class="r-resume-pct">
              <span class="r-resume-pct-num">{{ Math.round(entry.percent * 100) }}</span
              ><span class="r-resume-pct-unit" aria-hidden="true">%</span>
            </span>
            <span class="r-resume-cue">继续阅读 <span aria-hidden="true">→</span></span>
          </span>
          <span class="r-resume-bar" aria-hidden="true">
            <span :style="{ width: barWidth(entry.percent) }"></span>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>
