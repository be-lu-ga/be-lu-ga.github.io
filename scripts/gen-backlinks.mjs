#!/usr/bin/env node
// @ts-check
/**
 * 生成反链数据：docs/.vitepress/data/backlinks.json。
 *
 * 用法：
 *   node scripts/gen-backlinks.mjs            # 写入默认路径
 *   node scripts/gen-backlinks.mjs --out x.json
 *   node scripts/gen-backlinks.mjs --quiet
 *
 * 退出码：0 成功；1 校验失败。
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  computeBacklinks,
  serializeBacklinks,
  validateBacklinks,
  findAbsolutePaths
} from './backlinks.mjs'
import { REPO_ROOT } from '../docs/.vitepress/data/metadata.mjs'

const args = process.argv.slice(2)
const quiet = args.includes('--quiet')
const outIndex = args.indexOf('--out')
const OUT_REL = outIndex >= 0 && args[outIndex + 1] ? args[outIndex + 1] : 'docs/.vitepress/data/backlinks.json'
const outAbs = path.resolve(REPO_ROOT, OUT_REL)

const data = await computeBacklinks()
const errors = validateBacklinks(data)
if (errors.length) {
  console.error('[backlinks] 数据结构校验失败：')
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

const text = serializeBacklinks(data)
const leaked = findAbsolutePaths(text)
if (leaked.length) {
  console.error('[backlinks] 输出包含机器路径，拒绝写入：')
  for (const line of leaked.slice(0, 5)) console.error(`  ${line.trim().slice(0, 120)}`)
  process.exit(1)
}

fs.mkdirSync(path.dirname(outAbs), { recursive: true })
fs.writeFileSync(outAbs, text, 'utf8')

if (!quiet) {
  const { stats } = data
  console.log(`[backlinks] 已写入 ${OUT_REL}`)
  console.log(`  页面 ${stats.pages} · 正文边 ${stats.contentEdges} · related 边 ${stats.relatedEdges} · 被引用目标 ${stats.targets} · 未解析 ${stats.unresolved}`)
  if (data.unresolved.length) {
    console.log('  未解析链接（详见报告）：')
    for (const item of data.unresolved.slice(0, 10)) console.log(`    ${item.source} → ${item.target}（${item.reason}）`)
  }
}
