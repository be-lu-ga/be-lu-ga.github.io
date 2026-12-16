#!/usr/bin/env node
/**
 * 构建产物链接检查（T3.4 新增，静态、零依赖）。
 *
 * 校验 VitePress 构建产物里的站内链接与锚点：
 *  - 目录链接（/c/）解析到 index.html；
 *  - 页面链接（.html）检查文件存在；
 *  - #锚点检查目标页是否存在对应 id（含中文 URL 编码锚点）；
 *  - 站外链接（http/https/mailto/tel）不在检查范围；
 *  - 非页面资源（/assets/*.js、/favicon.ico 等）只检查文件存在。
 *
 * 用法：
 *   node scripts/check-links.mjs                # 检查 docs/.vitepress/dist
 *   node scripts/check-links.mjs --json out.json
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'docs/.vitepress/dist')
const BASE = '/'
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i

function collectHtml(dir, prefix = '') {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) out.push(...collectHtml(join(dir, entry.name), rel))
    else if (entry.name.endsWith('.html')) out.push(rel)
  }
  return out
}

function decodeHtml(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

function decodeAnchor(anchor) {
  try {
    return decodeURIComponent(anchor)
  } catch {
    return anchor
  }
}

function routeToFile(urlPath) {
  return candidateFiles(urlPath).find((file) => existsSync(file)) ?? null
}

function candidateFiles(urlPath) {
  const path = urlPath.startsWith(BASE) ? urlPath.slice(BASE.length) : urlPath
  const decoded = decodePath(path)
  if (decoded === '' || decoded.endsWith('/')) return [join(DIST, decoded, 'index.html')]
  const candidates = [join(DIST, decoded)]
  const last = decoded.slice(decoded.lastIndexOf('/') + 1)
  // 判断「是不是页面路由」不能只看文件名里有没有点：题集文件名形如
  // 2025-4.3 三角形类型判断，那个点属于题目编号，不是扩展名。改成按真实
  // 静态资源扩展名白名单判断，其余一律按 SPA 路由兼容 .html / index.html，
  // 免得把这类有效链接误报成断链。
  const ASSET_EXT = [
    '.html', '.htm', '.md', '.pdf', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif', '.ico',
    '.css', '.js', '.mjs', '.json', '.csv', '.txt', '.zip', '.tar', '.gz', '.mp4', '.webm', '.mp3',
    '.wav', '.woff', '.woff2', '.ttf', '.otf'
  ]
  if (!ASSET_EXT.some((ext) => last.toLowerCase().endsWith(ext))) {
    candidates.push(join(DIST, `${decoded}.html`), join(DIST, decoded, 'index.html'))
  }
  return candidates
}

function decodePath(path) {
  return path
    .split('/')
    .map((segment) => {
      try {
        return decodeURIComponent(segment)
      } catch {
        return segment
      }
    })
    .join('/')
}

const idCache = new Map()
function idsOf(file) {
  if (idCache.has(file)) return idCache.get(file)
  const html = readFileSync(file, 'utf8')
  const ids = new Set()
  for (const match of html.matchAll(/\bid="([^"]+)"/g)) ids.add(match[1])
  for (const match of html.matchAll(/<a\b[^>]*\bname="([^"]+)"/g)) ids.add(match[1])
  idCache.set(file, ids)
  return ids
}

function main() {
  const jsonIndex = process.argv.indexOf('--json')
  const failures = []
  const pages = collectHtml(DIST)
  let linkCount = 0
  let anchorCount = 0

  for (const page of pages) {
    const html = readFileSync(join(DIST, page), 'utf8')
    const pageDir = posix.dirname(`/${page}`)
    for (const match of html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)) {
      const raw = decodeHtml(match[1].trim())
      if (!raw || raw === '#' || EXTERNAL.test(raw)) continue
      linkCount += 1

      const hashAt = raw.indexOf('#')
      const href = hashAt === -1 ? raw : raw.slice(0, hashAt)
      const anchor = hashAt === -1 ? '' : decodeAnchor(raw.slice(hashAt + 1))
      const cleanHref = href.split('?')[0]

      const resolved = cleanHref
        ? cleanHref.startsWith('/')
          ? cleanHref
          : posix.resolve(pageDir, cleanHref)
        : page
      const file = routeToFile(resolved)
      if (!file) {
        failures.push({ page: `/${page}`, href: raw, reason: '目标文件不存在' })
        continue
      }

      if (!anchor) continue
      anchorCount += 1
      if (!file.endsWith('.html')) continue
      const ids = idsOf(file)
      if (!ids.has(anchor) && !ids.has(decodeURIComponent(anchor))) {
        failures.push({ page: `/${page}`, href: raw, reason: `锚点 #${anchor} 不存在` })
      }
    }
  }

  const unique = [...new Map(failures.map((item) => [`${item.page}|${item.href}`, item])).values()]
  console.log(`[links] 页面 ${pages.length} · 站内链接 ${linkCount} · 锚点 ${anchorCount} · 问题 ${unique.length}`)
  for (const item of unique.slice(0, 40)) {
    console.log(`  ${item.page} → ${item.href}（${item.reason}）`)
  }
  if (unique.length > 40) console.log(`  ... 其余 ${unique.length - 40} 条省略`)
  if (jsonIndex !== -1) {
    const out = process.argv[jsonIndex + 1]
    if (out) writeFileSync(out, `${JSON.stringify({ pages: pages.length, linkCount, anchorCount, failures: unique }, null, 2)}\n`)
  }
  if (unique.length) {
    console.error('[links] 检查未通过。')
    process.exitCode = 1
    return
  }
  console.log('[links] 构建产物链接与锚点全部可解析。')
}

main()