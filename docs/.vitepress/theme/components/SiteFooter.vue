<script setup lang="ts">
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="r-footer">
    <div class="r-footer-inner">
      <div class="r-lockup">
        <img class="r-logo" src="/brand/rysta-logo.png" width="24" height="24" alt="" aria-hidden="true" />
        <span class="r-word">RYSTA</span>
      </div>
      <nav class="r-footer-links" aria-label="站点链接">
        <a href="/learn/">Learn</a>
        <a href="/projects/">Build</a>
        <a href="/knowledge/">知识网络</a>
        <a href="/research/">Research</a>
        <a href="https://github.com/be-lu-ga/be-lu-ga.github.io" target="_blank" rel="noopener">GitHub</a>
        <a href="#" @click.prevent="scrollToTop">回到顶部</a>
      </nav>
      <p class="r-copyright">© 2026 Rysta · 内容来自本地笔记与 PTA 题解 · 基于 VitePress 构建</p>
    </div>
  </footer>
</template>
