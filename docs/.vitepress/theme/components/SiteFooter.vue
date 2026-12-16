<script setup lang="ts">
/**
 * 站内页脚（T4）：所有非首页页面共用一条，首页有自己更完整的页脚。
 * 只放真实存在的信息：四个入口、内容维护方式、构建工具。
 */
import { useData } from 'vitepress'
import { computed } from 'vue'

const { frontmatter } = useData()
const hidden = computed(() => frontmatter.value.layout === 'home' || frontmatter.value.layout === false)

const groups = [
  {
    label: '内容',
    links: [
      { text: '学习', link: '/learn/' },
      { text: '研究', link: '/research/' },
      { text: '项目', link: '/projects/' },
      { text: '知识网络', link: '/knowledge/' }
    ]
  },
  {
    label: '索引',
    links: [
      { text: '知识地图', link: '/knowledge/maps/' },
      { text: '跨课程专题', link: '/knowledge/topics/' },
      { text: 'C 语言', link: '/c/' },
      { text: 'STM32', link: '/stm32/' }
    ]
  }
]
</script>

<template>
  <footer v-if="!hidden" class="r-sitemap">
    <div class="r-sitemap-inner">
      <div class="r-sitemap-brand">
        <p class="r-sitemap-word">RYSTA</p>
        <p class="r-sitemap-desc">个人知识库 · 学习 / 研究 / 工程</p>
      </div>
      <div v-for="group in groups" :key="group.label" class="r-sitemap-group">
        <p class="r-sitemap-label">{{ group.label }}</p>
        <ul class="r-sitemap-list">
          <li v-for="item in group.links" :key="item.text">
            <a :href="item.link">{{ item.text }}</a>
          </li>
        </ul>
      </div>
      <p class="r-sitemap-note">Markdown 维护 · VitePress 构建 · Cloudflare Pages 托管</p>
    </div>
  </footer>
</template>
