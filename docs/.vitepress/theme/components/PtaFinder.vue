<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'

type Question = { text: string; link: string }
type Group = { name: string; anchor: string; questions: Question[] }
type QuestionSet = { label: string; route: string; groups: Group[] }

const { page } = useData()
const router = useRouter()
const sets = (page.value as { ptaCatalog?: QuestionSet[] }).ptaCatalog ?? []
const questions = sets.flatMap(set => set.groups.flatMap(group =>
  group.questions.map(q => ({ ...q, set: set.label, group: group.name }))
))
const query = ref('')
const limit = ref(12)
const terms = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean))
const matches = computed(() => {
  const words = terms.value
  if (!words.length) return []
  const rank = (q: Question) => {
    const title = q.text.toLowerCase()
    if (words.includes(title.split(/\s/)[0])) return 0
    return title.startsWith(words[0]) ? 1 : 2
  }
  return questions.filter(q => {
    const text = `${q.text} ${q.set} ${q.group}`.toLowerCase()
    return words.every(word => text.includes(word))
  }).sort((a, b) => rank(a) - rank(b))
})

// 从题解后退时恢复检索，输入每个字符不产生新的历史条目。
onMounted(() => { query.value = new URL(location.href).searchParams.get('q') ?? '' })
watch(query, value => {
  limit.value = 12
  const url = new URL(location.href)
  if (value.trim()) url.searchParams.set('q', value.trim())
  else url.searchParams.delete('q')
  history.replaceState(history.state, '', url)
})

function openFirst(event: KeyboardEvent) {
  if (!event.isComposing && matches.value.length) router.go(withBase(matches.value[0].link))
}
</script>

<template>
  <div class="pta-finder" role="search" aria-label="PTA 题解">
    <label class="pta-search">
      <span class="vpi-search" aria-hidden="true"></span>
      <input v-model="query" type="search" aria-label="搜索 PTA 题解" aria-describedby="pta-count"
        placeholder="题号、标题或题集" @keydown.enter="openFirst" />
    </label>
    <div id="pta-count" class="pta-count" role="status">
      {{ terms.length ? `找到 ${matches.length} 道题` : `${sets.length} 个题集 · ${questions.length} 道题` }}
    </div>
    <template v-if="terms.length">
      <a v-for="q in matches.slice(0, limit)" :key="q.link" class="pta-result" :href="withBase(q.link)">
        <strong>{{ q.text }}</strong>
        <span class="pta-source">{{ q.set }} · {{ q.group }}</span>
        <span class="vpi-arrow-right" aria-hidden="true"></span>
      </a>
      <button v-if="matches.length > limit" type="button" @click="limit += 12">显示更多题目</button>
    </template>
    <nav v-else aria-label="PTA 题集">
      <div v-for="set in sets" :key="set.route" class="pta-set">
        <a class="pta-title" :href="withBase(set.route)">
          {{ set.label }} <span class="vpi-arrow-right" aria-hidden="true"></span>
        </a>
        <div class="pta-groups">
          <a v-for="group in set.groups" :key="group.name" :href="withBase(`${set.route}#${group.anchor}`)">
            {{ group.name }} <span>{{ group.questions.length }}</span>
          </a>
        </div>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.pta-finder {
  margin-top: var(--r-space-6);
  font-family: var(--r-font-sans);
}
.pta-search {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 14px;
  border: 1px solid var(--r-control-border);
  border-radius: var(--r-radius-md);
  color: var(--r-text-2);
  background: var(--r-bg-surface);
}
.pta-search:focus-within {
  outline: 2px solid var(--r-focus-ring);
  outline-offset: 2px;
}
.pta-search input {
  width: 100%;
  min-width: 0;
  height: 46px;
  font-size: 16px;
  color: var(--r-text-1);
  outline: none;
}
.pta-count, .pta-source, .pta-groups {
  font-size: var(--r-fs-caption);
  color: var(--r-text-2);
  font-variant-numeric: tabular-nums;
}
.pta-count { margin: var(--r-space-4) 0 var(--r-space-2); }
.pta-set, .pta-finder .pta-result {
  display: grid;
  padding-block: var(--r-space-2);
  border-top: 1px solid var(--r-border);
}
.pta-finder .pta-result {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: var(--r-space-4);
  padding: var(--r-space-4) var(--r-space-2);
}
.pta-result .vpi-arrow-right {
  grid-area: 1 / 2 / 3;
  color: var(--r-link);
}
.pta-result:is(:hover, :focus-visible) { background: var(--r-brand-soft); }
.pta-result:is(:hover, :focus-visible) strong { color: var(--r-link); }
.pta-finder a {
  text-decoration: none;
  color: inherit;
  overflow-wrap: anywhere;
}
.pta-title, .pta-groups, .pta-groups a {
  display: flex;
  align-items: center;
}
.pta-title {
  min-height: var(--r-touch);
  justify-content: space-between;
  gap: 12px;
  font-weight: 600;
}
.pta-title span {
  flex: none;
  color: var(--r-link);
}
.pta-groups {
  flex-wrap: wrap;
  column-gap: 20px;
}
.pta-groups a {
  min-height: var(--r-touch);
  gap: 6px;
}
.pta-groups span {
  font-family: var(--r-font-mono);
}
.pta-finder :is(.pta-title, .pta-groups a):is(:hover, :focus-visible), .pta-finder button {
  color: var(--r-link);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.pta-finder button {
  min-height: var(--r-touch);
  font-size: var(--r-fs-small);
}
</style>
