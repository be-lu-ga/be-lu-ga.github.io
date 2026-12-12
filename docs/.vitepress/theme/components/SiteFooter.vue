<script setup lang="ts">
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="r-footer">
    <div class="r-footer-inner">
      <div class="r-lockup">
        <svg class="r-mark" viewBox="0 0 96 96" role="img" aria-label="Rysta">
          <g transform="translate(-6 0)" fill="none" stroke="currentColor" stroke-width="10">
            <path d="M30 84V14H58a20 20 0 0 1 0 40H30" />
            <path d="M52 54l22 30" />
          </g>
        </svg>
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
