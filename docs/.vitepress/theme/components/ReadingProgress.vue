<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const { page } = useData()
const progress = ref(0)
let frame = 0
let observer: ResizeObserver | undefined

function update() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const root = document.scrollingElement
    const max = root ? root.scrollHeight - window.innerHeight : 0
    progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
  })
}

watch(() => page.value.relativePath, update, { flush: 'post' })

onMounted(() => {
  // 图片、图解或折叠块改变正文高度时，滚动位置可能完全没变。
  observer = new ResizeObserver(update)
  observer.observe(document.body)
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update, { passive: true })
  update()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
})
</script>

<template>
  <div class="r-reading-progress" aria-hidden="true">
    <span :style="{ transform: `scaleX(${progress})` }"></span>
  </div>
</template>
