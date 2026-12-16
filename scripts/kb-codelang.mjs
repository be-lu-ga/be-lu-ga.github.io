#!/usr/bin/env node
/**
 * 给 docs/c/notes/*.md 的代码围栏补语言标记，并把 pandoc 留下的 "``` c" 这种
 * 「三个反引号 + 空格 + 语言」写法规范成 "```c"。
 *
 * 为什么需要：这些章节从教材/课件整理而来，围栏大多写成裸 ```，VitePress 于是既不标
 * 语言也不高亮，读者分不清「这段是 C 代码」还是「这段是运行结果」；"``` c" 虽然能渲染，
 * 但和其它文件里的 "```c" 不一致，属于 pandoc 迁移残留。
 *
 * 判定规则（按语句形态，不按有没有中文 —— 教材里的 C 代码普遍带中文注释）：
 *   c    —— 有强迹象（#include / int main / 类型定义行 / for·while·if 行）且至少一行语句，
 *           或有 3 行以上语句且出现花括号
 *   text —— 其余全部（运行结果、输入输出样例、示意图、表格片段）
 * 已有语言标记的只做间距规范化，不改语言。
 *
 * 用法：node scripts/kb-codelang.mjs [--write]
 *   不带 --write 只报告，不改文件。
 *   同一套判定也被 scripts/intake-verify.mjs 引成「代码围栏语言标记」一项，
 *   因此两个部署工作流自动继承这道门禁，CI 不必再单独跑一遍。
 */

import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const notesDir = join(root, 'docs', 'c', 'notes')

const STRONG_SIGNS = [
  /#\s*include\s*[<"]/,
  /\bint\s+main\s*\(/,
  /^\s*(int|char|float|double|void|struct|unsigned|long|short)\s+\w+\s*[;,[]/m,
  /^\s*(for|while|if|else|switch|case|return)\b/m
]

/** 以分号或花括号结尾的「像语句」的行数 */
function statementLines(body) {
  return body.filter((line) => {
    const bare = line.trim()
    if (!bare) return false
    return /;\s*$/.test(bare) || /^\}\s*$/.test(bare) || /\)\s*\{\s*$/.test(bare)
  }).length
}

function looksLikeC(body) {
  const text = body.join('\n')
  const strong = STRONG_SIGNS.filter((re) => re.test(text)).length
  const statements = statementLines(body)
  const braces = body.filter((line) => /[{}]/.test(line)).length
  if (strong >= 1 && statements >= 1) return true
  return statements >= 3 && braces >= 1
}

/** 围栏开启行：```、```c、``` c（pandoc 常在语言前留空格） */
const FENCE_OPEN = /^```(.*)$/
const FENCE_CLOSE = /^```\s*$/

function scan(file) {
  const path = join(notesDir, file)
  const lines = readFileSync(path, 'utf8').split('\n')
  const out = []
  const stats = { c: 0, text: 0, kept: 0, spacing: 0 }
  let inFence = false
  let body = []
  let openIndex = -1

  for (const line of lines) {
    const bare = line.replace(/\r$/, '')
    if (!inFence && FENCE_OPEN.test(bare) && !FENCE_CLOSE.test(bare)) {
      inFence = true
      openIndex = out.length
      body = []
      out.push(line)
      continue
    }
    if (inFence && FENCE_CLOSE.test(bare)) {
      inFence = false
      const hadCR = out[openIndex].endsWith('\r')
      const rawLang = out[openIndex].replace(/\r$/, '').slice(3)
      const lang = rawLang.trim()
      let nextLang = lang
      if (!lang) {
        nextLang = looksLikeC(body) ? 'c' : 'text'
        stats[nextLang]++
      } else {
        stats.kept++
      }
      if (nextLang !== rawLang) {
        if (lang && rawLang !== lang) stats.spacing++
        out[openIndex] = '```' + nextLang + (hadCR ? '\r' : '')
      }
      out.push(line)
      continue
    }
    if (inFence) body.push(bare)
    out.push(line)
  }

  return { path, stats, next: out.join('\n') }
}

/** 扫一遍 docs/c/notes/*.md：返回统计、改动清单与待修处数（write=true 时顺手写盘） */
export function checkCodeFences({ write = false } = {}) {
  const files = readdirSync(notesDir)
    .filter((file) => file.endsWith('.md'))
    .sort()

  const totals = { c: 0, text: 0, kept: 0, spacing: 0 }
  const changed = []

  for (const file of files) {
    const result = scan(file)
    for (const key of Object.keys(totals)) totals[key] += result.stats[key]
    if (result.stats.c + result.stats.text + result.stats.spacing === 0) continue
    changed.push({ file, ...result.stats })
    if (write) writeFileSync(result.path, result.next, 'utf8')
  }

  return { totals, changed, pending: totals.c + totals.text + totals.spacing }
}

// 只有直接 `node scripts/kb-codelang.mjs` 才走 CLI；被 intake-verify 引用时只导出函数
const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))

if (isMain) {
  const write = process.argv.includes('--write')
  const { totals, changed, pending } = checkCodeFences({ write })

  for (const item of changed) {
    console.log(
      `${item.file.padEnd(16)} 补 c=${item.c} text=${item.text} 原语言=${item.kept} 间距规范化=${item.spacing}`
    )
  }

  console.log(
    `\n合计：补 c ${totals.c} 个、补 text ${totals.text} 个；原有语言 ${totals.kept} 个（其中间距规范化 ${totals.spacing} 个）；涉及 ${changed.length} 个文件` +
      (write ? '（已写入）' : '（只报告，加 --write 才改）')
  )

  // 不带 --write 时当门禁用：还有待改的围栏就让调用方红，避免规范被新内容重新破坏
  if (!write && pending > 0) {
    console.error('发现不合规的代码围栏，请运行 node scripts/kb-codelang.mjs --write 修正')
    process.exitCode = 1
  }
}
