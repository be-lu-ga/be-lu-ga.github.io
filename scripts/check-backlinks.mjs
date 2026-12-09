#!/usr/bin/env node
// @ts-check
/**
 * 反链过期检查：重新计算并与 docs/.vitepress/data/backlinks.json 逐字节比较。
 * 只读，不修改文件。
 *
 * 用法：
 *   node scripts/check-backlinks.mjs            # 人类可读
 *   node scripts/check-backlinks.mjs --json     # 额外输出机器可读摘要
 *
 * 退出码：0 一致且无致命未解析；1 过期/结构错误/失效目标。
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  computeBacklinks,
  serializeBacklinks,
  validateBacklinks
} from './backlinks.mjs'
import { REPO_ROOT } from '../docs/.vitepress/data/metadata.mjs'

const args = process.argv.slice(2)
const asJson = args.includes('--json')
const fileIndex = args.indexOf('--file')
const FILE_REL = fileIndex >= 0 && args[fileIndex + 1] ? args[fileIndex + 1] : 'docs/.vitepress/data/backlinks.json'
const fileAbs = path.resolve(REPO_ROOT, FILE_REL)
/** @type {string[]} */
const errors = []
/** @type {string[]} */
const notes = []

if (!fs.existsSync(fileAbs)) {
  errors.push(`缺少 ${FILE_REL}（先运行 node scripts/gen-backlinks.mjs）`)
} else {
  const actualText = fs.readFileSync(fileAbs, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  /** @type {unknown} */
  let actual
  try {
    actual = JSON.parse(actualText)
  } catch (error) {
    errors.push(`${FILE_REL} 不是合法 JSON：${String(error).slice(0, 160)}`)
  }

  const fresh = await computeBacklinks()
  if (actual !== undefined) {
    const schemaErrors = validateBacklinks(actual)
    errors.push(...schemaErrors.map((message) => `schema：${message}`))

    const expected = serializeBacklinks(fresh)
    const actualStable = serializeBacklinks(/** @type {any} */ (actual))
    if (actualStable !== expected) {
      errors.push(`${FILE_REL} 已过期：与重新计算的结果不一致（重新运行 node scripts/gen-backlinks.mjs）`)
      const a = expected.split('\n')
      const b = actualStable.split('\n')
      const firstDiff = a.findIndex((line, index) => line !== b[index])
      if (firstDiff >= 0) notes.push(`首个差异在第 ${firstDiff + 1} 行：期望 \`${(a[firstDiff] ?? '').trim().slice(0, 100)}\`，实际 \`${(b[firstDiff] ?? '').trim().slice(0, 100)}\``)
    }
    const actualStats = /** @type {any} */ (actual).stats ?? {}
    for (const key of ['pages', 'contentEdges', 'relatedEdges', 'targets', 'unresolved']) {
      if (actualStats[key] !== fresh.stats[key]) errors.push(`stats.${key} 不一致：文件 ${actualStats[key]} ≠ 计算 ${fresh.stats[key]}`)
    }
    for (const item of fresh.unresolved) {
      if (item.reason === 'missing-target' || item.reason === 'related-missing' || item.reason === 'bad-percent') {
        errors.push(`失效目标：${item.source} → ${item.target}（${item.reason}）`)
      } else {
        notes.push(`未解析（非致命）：${item.source} → ${item.target}（${item.reason}）`)
      }
    }
  }
}

const uniqueErrors = [...new Set(errors)]
const summary = {
  file: FILE_REL,
  ok: uniqueErrors.length === 0,
  errors: uniqueErrors,
  notes,
  stats: (await computeBacklinks()).stats
}

if (asJson) console.log(JSON.stringify(summary, null, 2))
else {
  console.log(`[backlinks] ${FILE_REL}`)
  console.log(`  页面 ${summary.stats.pages} · 正文边 ${summary.stats.contentEdges} · related 边 ${summary.stats.relatedEdges} · 目标 ${summary.stats.targets} · 未解析 ${summary.stats.unresolved}`)
  if (uniqueErrors.length) {
    console.error('  检查失败：')
    for (const error of uniqueErrors) console.error(`    - ${error}`)
  } else {
    console.log('  反链数据与当前 Markdown 一致，无失效目标。')
  }
  for (const note of notes) console.log(`  备注：${note}`)
}
process.exit(uniqueErrors.length ? 1 : 0)
