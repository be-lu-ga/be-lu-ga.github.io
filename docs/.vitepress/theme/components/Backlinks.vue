<script setup lang="ts">
/**
 * 反向链接（T4）：把 inbound 引用真正显示出来。
 *
 * 数据来自构建期注入的 `page.backlinks`（每页一小份，最多 10 + 8 条），
 * 不再把 511 KB 的 backlinks.json 送进浏览器。没有引用时整块不渲染。
 */
import { computed } from 'vue'
import { useData } from 'vitepress'

interface LinkRef {
  route: string
  title: string
}
interface BacklinkData {
  total: number
  content: (LinkRef & { count: number })[]
  related: LinkRef[]
}

const { page } = useData()
const data = computed<BacklinkData | null>(() => (page.value as { backlinks?: BacklinkData }).backlinks ?? null)

/**
 * 路由只留最后两段：`/research/ai-core/flash-attention` → `ai-core/flash-attention`。
 * 完整路由在 208px 的窄列里必然被省略号截断，而前缀（/research、/learn）对本站读者
 * 没有信息量——真正要看的是「在哪个子方向/哪门课里」。
 */
function shortRoute(route: string): string {
  const parts = route.replace(/\/$/, '').split('/').filter(Boolean)
  return parts.slice(-2).join('/') || route
}
</script>

<template>
  <section v-if="data" class="r-backlinks" aria-labelledby="r-backlinks-title">
    <div class="r-backlinks-head">
      <!-- 用 p + role=heading：VitePress 会把正文区的 h2 收进右侧目录，
           这块是附加信息，不该出现在「本页目录」里。 -->
      <p id="r-backlinks-title" class="r-backlinks-title" role="heading" aria-level="2">引用本页</p>
      <span class="r-backlinks-count">{{ data.total }} 处</span>
    </div>

    <ul v-if="data.content.length" class="r-backlinks-list">
      <li v-for="item in data.content" :key="item.route" class="r-backlinks-item">
        <a class="r-backlinks-link" :href="item.route">{{ item.title }}</a>
        <span class="r-backlinks-where" :title="item.route">{{ shortRoute(item.route) }}</span>
        <span v-if="item.count > 1" class="r-backlinks-n">×{{ item.count }}</span>
      </li>
    </ul>
    <p v-else class="r-backlinks-empty">暂无页面链接到本页。</p>

    <div v-if="data.related.length" class="r-backlinks-related">
      <p class="r-backlinks-sub" role="heading" aria-level="3">相关页面</p>
      <ul class="r-backlinks-chips">
        <li v-for="rel in data.related" :key="rel.route">
          <a class="r-backlinks-chip" :href="rel.route">{{ rel.title }}</a>
        </li>
      </ul>
    </div>
  </section>
</template>
