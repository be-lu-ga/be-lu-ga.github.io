<script setup lang="ts">
/**
 * 正文眉标（T4）：面包屑 + 类型/学科 + 字数。
 *
 * 数据来自构建期注入的 docMeta（page-context.mts），不额外打包任何索引；
 * 正文切换后重新量 `.vp-doc` 的文本长度，短文清空旧值。
 */
import { computed, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'

const { page } = useData()

interface DocMeta {
  section: { en: string; zh: string; sub: string; href?: string; subHref?: string } | null
  type: string
  domain: string
  status: string
}

const meta = computed<DocMeta | null>(() => (page.value as { docMeta?: DocMeta }).docMeta ?? null)

const words = ref('')

function measureWords() {
  const body = document.querySelector('main .vp-doc')
  const chars = (body?.textContent ?? '').replace(/\s+/g, '').length
  words.value = chars < 1200 ? '' : chars >= 10000 ? `${(chars / 10000).toFixed(1)} 万字` : `${chars} 字`
}
onMounted(measureWords)
watch(() => page.value.relativePath, measureWords, { flush: 'post' })
</script>

<template>
  <nav v-if="meta?.section" class="r-doc-head" aria-label="面包屑">
    <span class="r-doc-path">
      <a v-if="meta.section.href" class="r-doc-parent" :href="withBase(meta.section.href)">
        <span class="r-doc-en">{{ meta.section.en }}</span>
        <span class="r-doc-zh">{{ meta.section.zh }}</span>
      </a>
      <template v-else>
        <span class="r-doc-en">{{ meta.section.en }}</span>
        <span class="r-doc-zh">{{ meta.section.zh }}</span>
      </template>
      <span class="r-doc-sep" aria-hidden="true">/</span>
      <a v-if="meta.section.subHref" class="r-doc-parent" :href="withBase(meta.section.subHref)">
        {{ meta.section.sub }}
      </a>
      <span v-else class="r-doc-sub">{{ meta.section.sub }}</span>
    </span>
    <span class="r-doc-facts">
      <span v-if="meta.type" class="r-doc-type">{{ meta.type }}</span>
      <span v-if="meta.domain" class="r-doc-domain">{{ meta.domain }}</span>
      <span v-if="words" class="r-doc-words">{{ words }}</span>
    </span>
  </nav>
</template>
