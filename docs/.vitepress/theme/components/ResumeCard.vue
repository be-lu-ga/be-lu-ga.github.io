<script setup lang="ts">
import { ref } from 'vue'
import { setResumeTarget, type ResumeEntry } from '../resume'

defineProps<{ entries: ResumeEntry[] }>()
const expanded = ref(false)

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

function onOpen(event: MouseEvent, entry: ResumeEntry): void {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  setResumeTarget(entry.path)
}
</script>

<template>
  <section class="r-resume" aria-labelledby="r-resume-title">
    <div class="r-resume-head">
      <h1 class="r-title" id="r-resume-title">继续阅读</h1>
      <button
        v-if="entries.length > 1"
        type="button"
        aria-controls="r-resume-list"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? '收起' : `另 ${entries.length - 1} 篇` }}
        <span class="vpi-chevron-down" aria-hidden="true"></span>
      </button>
    </div>
    <ul id="r-resume-list">
      <li v-for="(entry, index) in entries" v-show="!index || expanded" :key="entry.path">
        <a
          class="r-resume-link"
          :href="entry.path"
          :aria-label="`继续阅读：${entry.title}，${entry.section?.title || ''}，${percentText(entry.percent)}，${when(entry.updatedAt)}`"
          @click="onOpen($event, entry)"
        >
          <span class="r-resume-main">
            <span class="r-resume-name">{{ entry.title }}</span>
            <span v-if="entry.section" class="r-resume-section">{{ entry.section.title }}</span>
          </span>
          <span class="r-resume-meta">{{ when(entry.updatedAt) }}</span>
          <span class="r-resume-pct">{{ Math.round(entry.percent * 100) }}%</span>
          <span class="vpi-arrow-right" aria-hidden="true"></span>
          <span class="r-resume-bar" aria-hidden="true">
            <span :style="{ width: barWidth(entry.percent) }"></span>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>
