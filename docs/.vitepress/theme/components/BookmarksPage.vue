<script setup lang="ts">
/**
 * 「书签」页：按页面分组列出收藏的页内小节。
 *
 * 全部数据来自 localStorage，所以首屏（SSR）渲染成空，挂载后立刻回读一次；
 * 不在 setup 里读写浏览器存储，避免水合不一致。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  clearBookmarks,
  onBookmarksChanged,
  readBookmarks,
  removeBookmark,
  type BookmarkEntry
} from '../bookmarks'

const items = ref<BookmarkEntry[]>([])
let off: (() => void) | undefined

const refresh = () => {
  items.value = readBookmarks()
}

const groups = computed(() => {
  const map = new Map<string, { path: string; page: string; label: string; rows: BookmarkEntry[] }>()
  for (const item of items.value) {
    const group = map.get(item.path) ?? { path: item.path, page: item.page, label: item.label, rows: [] }
    group.rows.push(item)
    map.set(item.path, group)
  }
  return [...map.values()]
})

const href = (item: BookmarkEntry) => `${item.path}#${encodeURIComponent(item.hash)}`

const when = (at: number) => {
  const date = new Date(at)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const drop = (item: BookmarkEntry) => {
  removeBookmark(item.path, item.hash)
  refresh()
}

const clearAll = () => {
  if (!items.value.length) return
  if (window.confirm(`清空全部 ${items.value.length} 条书签？此操作不可撤销。`)) {
    clearBookmarks()
    refresh()
  }
}

onMounted(() => {
  refresh()
  off = onBookmarksChanged(refresh)
})

onBeforeUnmount(() => off?.())
</script>

<template>
  <section class="bm-page-view">
    <div class="bm-bar">
      <p class="bm-sum">
        <strong>{{ items.length }}</strong> 条书签
        <span class="bm-sum-hint">· 只存在这台浏览器里，换设备或清缓存会丢</span>
      </p>
      <button v-if="items.length" class="bm-clear" type="button" @click="clearAll">清空全部</button>
    </div>

    <p v-if="!items.length" class="bm-empty">
      还没有书签。<br />
      任意正文页里，把鼠标移到小节标题上，点右侧的书签图标就能收藏这一节；手机上图标常驻显示。
    </p>

    <div v-for="group in groups" :key="group.path" class="bm-group">
      <div class="bm-group-head">
        <a class="bm-group-title" :href="group.path">{{ group.page || group.path }}</a>
        <span class="bm-group-label">{{ group.label }}</span>
        <span class="bm-group-count">{{ group.rows.length }}</span>
      </div>
      <ul class="bm-rows">
        <li v-for="row in group.rows" :key="`${row.path}#${row.hash}`" class="bm-row">
          <a class="bm-row-link" :href="href(row)">
            <span class="bm-row-mark" aria-hidden="true"></span>{{ row.section }}
          </a>
          <time class="bm-row-time" :datetime="new Date(row.at).toISOString()">{{ when(row.at) }}</time>
          <button
            class="bm-row-drop"
            type="button"
            :aria-label="`删除书签：${row.section}`"
            title="删除这条书签"
            @click="drop(row)"
          >
            ×
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>
