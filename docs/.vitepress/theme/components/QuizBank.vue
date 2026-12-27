<script setup lang="ts">
/**
 * 章节自测：可作答、可判分、可重做。
 *
 * 题目来自 docs/.vitepress/data/quizzes/<chapter>.json：{ title, chapter?, questions: [{ q, options, answer, a }] }
 * answer 是正确选项下标（0 起）。判分与解析都在本组件内完成，不需要后端。
 *
 * 设计取舍：
 * - 提交前不显示对错与解析（SSR 首屏也不含解析文本，避免"先看答案再选"）。
 * - 提交后逐题标出「你的选择 / 正确答案」，并给总分与等级，能看出差在哪题。
 * - 成绩按 chapter 存在 localStorage，刷新还看得见历史最好分；存储失败静默降级（无痕模式、Safari 隐私模式）。
 */

import { computed, onMounted, ref, watch } from 'vue'

interface QuizQuestion {
  q: string
  options: string[]
  answer: number
  a: string
}

interface QuizData {
  title: string
  chapter?: string
  questions: QuizQuestion[]
}

const props = defineProps<{ chapter: string }>()

const quizzes = import.meta.glob('../../data/quizzes/*.json', { eager: true }) as Record<
  string,
  { default?: unknown }
>

const data = computed<QuizData>(() => {
  const entry = Object.entries(quizzes).find(([file]) => file.endsWith(`/${props.chapter}.json`))
  if (!entry) throw new Error(`unknown quiz: ${props.chapter}`)
  const value = entry[1] as { default?: QuizData }
  return (value.default ?? (value as unknown as QuizData))
})

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const STORAGE_PREFIX = 'kb-quiz:'

/** 每题当前选择，null = 未选 */
const picks = ref<(number | null)[]>([])
const submitted = ref(false)
const best = ref<{ right: number; total: number } | null>(null)

function reset() {
  picks.value = data.value.questions.map(() => null)
  submitted.value = false
}

reset()
watch(() => props.chapter, reset)

const total = computed(() => data.value.questions.length)
const rightCount = computed(() =>
  data.value.questions.reduce(
    (sum, question, index) => (picks.value[index] === question.answer ? sum + 1 : sum),
    0
  )
)
const score = computed(() => (total.value ? Math.round((rightCount.value / total.value) * 100) : 0))
const answeredCount = computed(() => picks.value.filter((pick) => pick !== null).length)
const canSubmit = computed(() => !submitted.value && answeredCount.value > 0)

/** 只对已作答的题判分，未作答的题提交后记为「未作答」而不是「错」 */
function pick(questionIndex: number, optionIndex: number) {
  if (submitted.value) return
  const next = picks.value.slice()
  next[questionIndex] = optionIndex
  picks.value = next
}

function verdict(questionIndex: number): 'right' | 'wrong' | 'blank' {
  const picked = picks.value[questionIndex]
  if (picked === null || picked === undefined) return 'blank'
  return picked === data.value.questions[questionIndex].answer ? 'right' : 'wrong'
}

function gradeLabel(): string {
  if (score.value === 100) return '全对，这章可以过了'
  if (score.value >= 80) return '基本掌握，把错的题回看一遍'
  if (score.value >= 60) return '刚及格，错题对应的段落要重读'
  return '还没懂，建议先从正文的例题走一遍'
}

function submit() {
  if (!canSubmit.value) return
  submitted.value = true
  if (!best.value || rightCount.value > best.value.right) {
    best.value = { right: rightCount.value, total: total.value }
    try {
      localStorage.setItem(
        `${STORAGE_PREFIX}${props.chapter}`,
        JSON.stringify({ right: rightCount.value, total: total.value })
      )
    } catch {
      /* 存不进去就算了，不阻断作答 */
    }
  }
}

onMounted(() => {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${props.chapter}`)
    if (!raw) return
    const parsed = JSON.parse(raw) as { right?: number; total?: number }
    if (typeof parsed.right === 'number' && typeof parsed.total === 'number') {
      best.value = { right: parsed.right, total: parsed.total }
    }
  } catch {
    /* 存档坏了就当没有 */
  }
})
</script>

<template>
  <section class="quiz" data-quiz>
    <header class="quiz-head">
      <h3>{{ data.title }}</h3>
      <p class="quiz-meta">
        共 {{ total }} 题 · 单选
        <span v-if="best"> · 历史最好 {{ best.right }}/{{ best.total }}</span>
      </p>
    </header>

    <article
      v-for="(item, index) in data.questions"
      :key="index"
      class="quiz-item"
      :class="submitted ? `is-${verdict(index)}` : ''"
    >
      <p class="quiz-q"><strong>Q{{ index + 1 }}.</strong> {{ item.q }}</p>
      <ul class="quiz-options">
        <li
          v-for="(option, optionIndex) in item.options"
          :key="optionIndex"
          class="quiz-option"
          :class="{
            'is-picked': picks[index] === optionIndex,
            'is-answer': submitted && optionIndex === item.answer,
            'is-miss': submitted && picks[index] === optionIndex && optionIndex !== item.answer
          }"
          :role="submitted ? undefined : 'button'"
          :tabindex="submitted ? undefined : 0"
          @click="pick(index, optionIndex)"
          @keydown.enter.prevent="pick(index, optionIndex)"
          @keydown.space.prevent="pick(index, optionIndex)"
        >
          <span class="quiz-letter">{{ LETTERS[optionIndex] ?? optionIndex + 1 }}</span>
          <span class="quiz-text">{{ option.replace(/^[A-F][.、]\s*/, '') }}</span>
          <span v-if="submitted && optionIndex === item.answer" class="quiz-tag">正确答案</span>
          <span
            v-else-if="submitted && picks[index] === optionIndex"
            class="quiz-tag quiz-tag-wrong"
          >你的选择</span>
        </li>
      </ul>

      <p v-if="submitted && verdict(index) === 'blank'" class="quiz-note">这题没作答，正确答案是
        {{ LETTERS[item.answer] ?? item.answer + 1 }}。</p>
      <details v-if="submitted" class="quiz-answer" open>
        <summary>解析</summary>
        <p>{{ item.a }}</p>
      </details>
    </article>

    <footer class="quiz-actions">
      <template v-if="!submitted">
        <button class="quiz-btn" type="button" :disabled="!canSubmit" @click="submit">
          提交判分
        </button>
        <span class="quiz-hint">已答 {{ answeredCount }}/{{ total }}</span>
        <button class="quiz-btn quiz-btn-ghost" type="button" @click="reset">清空</button>
      </template>
      <template v-else>
        <p class="quiz-result" :class="score >= 80 ? 'is-good' : score >= 60 ? 'is-ok' : 'is-bad'">
          {{ rightCount }}/{{ total }} 题正确 · {{ score }} 分 · {{ gradeLabel() }}
        </p>
        <button class="quiz-btn" type="button" @click="reset">再做一遍</button>
      </template>
    </footer>
  </section>
</template>

<style scoped>
.quiz {
  border: 1px solid var(--r-border);
  border-radius: var(--r-radius-sm);
  padding: 14px 16px;
  margin: 24px 0;
  background: var(--r-quote-bg);
}

.quiz-head h3 {
  margin: 0 0 4px;
  font-size: var(--r-fs-h4);
  font-weight: 600;
}

.quiz-meta {
  margin: 0 0 12px;
  font-size: var(--r-fs-caption);
  color: var(--r-text-2);
}

.quiz-item {
  border-top: 1px solid var(--r-border);
  padding: 14px 0 10px;
}

.quiz-item:first-of-type {
  border-top: 0;
}

.quiz-q {
  margin: 0 0 10px;
  line-height: 1.7;
}

.quiz-options {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.quiz-option {
  display: flex;
  gap: 10px;
  align-items: baseline;
  padding: 8px 12px;
  border: 1px solid var(--r-control-border);
  border-radius: var(--r-radius-sm);
  background: var(--r-bg-surface);
  line-height: 1.6;
  cursor: pointer;
  transition: border-color var(--r-dur) var(--r-ease), background-color var(--r-dur) var(--r-ease);
}

.quiz-option:hover {
  border-color: var(--r-accent-strong);
}

.quiz-option:focus-visible {
  outline: 2px solid var(--r-focus-ring);
  outline-offset: 2px;
}

.quiz-letter {
  flex: none;
  font-weight: 700;
  color: var(--r-text-2);
  width: 1.1em;
}

.quiz-text {
  flex: 1;
}

.quiz-tag {
  flex: none;
  font-size: var(--r-fs-micro);
  font-weight: 600;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--r-accent-subtle);
  color: var(--r-accent-strong);
}

.quiz-tag-wrong {
  background: var(--r-danger-soft);
  color: var(--r-danger);
}

.quiz-option.is-picked {
  border-color: var(--r-accent-strong);
  background: var(--r-accent-subtle);
}

.quiz-option.is-answer {
  border-color: var(--r-success);
  background: var(--r-success-soft);
}

.quiz-option.is-miss {
  border-color: var(--r-danger);
  background: var(--r-danger-soft);
}

.quiz-option.is-miss.is-picked {
  background: var(--r-danger-soft);
}

.quiz-note {
  margin: 8px 0 0;
  font-size: var(--r-fs-caption);
  color: var(--r-warning);
}

.quiz-answer {
  margin-top: 8px;
  font-size: var(--r-fs-caption);
}

.quiz-answer summary {
  cursor: pointer;
  color: var(--r-link);
}

.quiz-answer p {
  margin: 6px 0 0;
  line-height: 1.75;
}

.quiz-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  border-top: 1px solid var(--r-border);
  padding-top: 14px;
}

.quiz-btn {
  padding: 10px 18px;
  border-radius: var(--r-radius-sm);
  border: 1px solid transparent;
  background: var(--r-accent-strong);
  color: var(--r-on-accent);
  font-size: var(--r-fs-caption);
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--r-dur) var(--r-ease), border-color var(--r-dur) var(--r-ease);
}

.quiz-btn:hover {
  background: var(--r-accent-hover);
}

.quiz-btn:active {
  background: var(--r-accent-active);
}

.quiz-btn:focus-visible {
  outline: 2px solid var(--r-focus-ring);
  outline-offset: 2px;
}

.quiz-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quiz-btn-ghost {
  background: var(--r-bg-surface);
  color: var(--r-text-2);
  border-color: var(--r-border-strong);
}

.quiz-btn-ghost:hover {
  background: var(--r-bg-surface);
  color: var(--r-accent-strong);
  border-color: var(--r-accent-strong);
}

.quiz-btn-ghost:active {
  background: var(--r-bg-muted);
  color: var(--r-text-1);
}

.quiz-hint {
  font-size: var(--r-fs-caption);
  color: var(--r-text-2);
}

.quiz-result {
  margin: 0;
  font-weight: 600;
}

.quiz-result.is-good {
  color: var(--r-success);
}

.quiz-result.is-ok {
  color: var(--r-warning);
}

.quiz-result.is-bad {
  color: var(--r-danger);
}
</style>
