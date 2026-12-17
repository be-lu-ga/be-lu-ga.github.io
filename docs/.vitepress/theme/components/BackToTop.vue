<script setup lang="ts">
/**
 * 回到顶部（T4）：长章节（STM32 一章上万字）读到底部时不必再用侧栏。
 * 只在滚动过一屏后出现；尊重 prefers-reduced-motion；键盘可达。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const visible = ref(false)
let ticking = false

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    visible.value = window.scrollY > window.innerHeight * 0.9
    ticking = false
  })
}

function toTop() {
  window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <button
    v-show="visible"
    class="r-to-top"
    type="button"
    aria-label="回到顶部"
    title="回到顶部"
    @click="toTop"
  >
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 3.2 3.4 7.8l1.1 1.1L8 5.4l3.5 3.5 1.1-1.1z" fill="currentColor" />
      <path d="M4.5 12.2h7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
    </svg>
  </button>
</template>
