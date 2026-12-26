<script setup lang="ts">
/**
 * 主题外壳（T1 结构 / T4 插槽化）。
 *
 * VitePress 的默认主题靠固定 DOM 输出，这里不重写 Layout，只用官方插槽往
 * 既有的阅读流里补四块内容，顺序与 DOM 位置都交给默认主题：
 *
 *   doc-before   → 正文之前的眉标（面包屑 / 类型 / 字数）
 *   doc-after    → 正文之后、上一篇下一篇之前的反向链接
 *   layout-bottom→ 站内页脚（首页自带页脚，默认主题页脚在首页隐藏）
 *   回到顶部      → 与页脚同区，长文底部出现
 *
 * 栏目色不在这里传 class：构建期 page-context.mts 已经把 sec-* 写进
 * frontmatter.pageClass，默认主题根节点会带上它。
 */
import DefaultTheme from 'vitepress/theme'
import { computed, onMounted, onUnmounted, provide } from 'vue'
import { dataSymbol, useData, type DefaultTheme as Theme } from 'vitepress'
import BackToTop from './components/BackToTop.vue'
import Backlinks from './components/Backlinks.vue'
import DocHeader from './components/DocHeader.vue'
import HomePage from './components/HomePage.vue'
import ReadingProgress from './components/ReadingProgress.vue'
import SiteFooter from './components/SiteFooter.vue'

const { Layout } = DefaultTheme
const data = useData<Theme.Config>()
const { frontmatter, page } = data

// 侧栏由 VitePress 自己处理 Esc；顶栏菜单需要把焦点交还给展开按钮。
function closeNav(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('#localsearch-input')) return
  const menu = document.querySelector<HTMLButtonElement>('.VPNavBarHamburger[aria-expanded="true"]')
  if (menu) {
    menu.click()
    menu.focus({ preventScroll: true })
  }
}
onMounted(() => window.addEventListener('keydown', closeNav))
onUnmounted(() => window.removeEventListener('keydown', closeNav))

// 让默认主题的侧栏、移动抽屉和上下篇使用同一份页级导航，不修改跨请求共享的站点配置。
provide(dataSymbol, {
  ...data,
  theme: computed(() => {
    const sidebar = (page.value as { ptaSidebar?: Theme.SidebarItem[] }).ptaSidebar
    return sidebar ? { ...data.theme.value, sidebar } : data.theme.value
  })
})
</script>

<template>
  <Layout>
    <template #layout-top>
      <ReadingProgress v-if="!page.isNotFound && !page.relativePath.endsWith('index.md') && frontmatter.type !== 'index'" />
    </template>

    <template #home-hero-before>
      <HomePage />
    </template>

    <template #doc-before>
      <DocHeader />
    </template>

    <template #doc-after>
      <Backlinks />
    </template>

    <template #layout-bottom>
      <SiteFooter />
      <BackToTop />
    </template>
  </Layout>
</template>
