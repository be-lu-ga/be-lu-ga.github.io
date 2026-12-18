#!/usr/bin/env node
/**
 * 版式重叠回归（2026-12-18 新增，需要本机 playwright + 已起的 preview）。
 *
 * T4 §8.5 收尾时踩到的两类真实缺陷：右侧「本页目录」列被页脚索引列压住、
 * 回到顶部按钮压住目录最后两条。都是"只在某些断点才出现"的定宽算术问题，
 * 人工点一遍很难覆盖全，所以固化成脚本。
 *
 * 检查项（每页 × 每档宽度）：
 *  1. 页面无横向溢出（scrollWidth - clientWidth <= 1）
 *  2. 页脚文字与目录文字无矩形相交
 *  3. 回到顶部按钮与目录文字无矩形相交（允许压在目录列的空白内边距上）
 *  4. 页脚右缘与目录列左缘至少留 GAP_MIN（默认 16px）
 *  5. 按钮完全在视口内
 *  6. <=640px 时表格单元格不被压到逐字竖排（宽度 >= CELL_MIN、可横滑）
 *
 * 用法：
 *   npm run preview                    # 另一个终端先跑起来（读 dist）
 *   npm run check:layout               # 默认 http://localhost:4173
 *   node scripts/check-layout.mjs --base http://localhost:4173 \
 *        --widths 390,1024,1280,1366,1440,1600,1920 --json _tmp/layout.json
 *   node scripts/check-layout.mjs --break   # 故意注入旧样式，验证脚本确实能抓到
 *
 * 退出码：全部通过 0；有失败 1；环境不对（playwright 缺失 / 服务没起）2。
 */

import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

const argv = process.argv.slice(2)
const argOf = (name, fallback) => {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback
}
const BASE = argOf('base', 'http://localhost:4173').replace(/\/$/, '')
const WIDTHS = argOf('widths', '390,1024,1280,1366,1440,1600,1920')
  .split(',')
  .map((n) => Number.parseInt(n.trim(), 10))
  .filter((n) => Number.isFinite(n) && n > 0)
const JSON_OUT = argOf('json', null)
/** 注入 T4 修复前的样式，用来确认脚本不是"永远绿" */
const BREAK = argv.includes('--break')
const GAP_MIN = 16
const CELL_MIN = 60

/** 默认测这些页：有目录列的正文页（C / STM32 / 讲义）、带表格的移动端页、无目录列的首页 */
const PAGES = [
  { url: '/c/notes/ch04.html', note: 'C 正文：目录列 + 页脚 + 表格' },
  { url: '/stm32/v1-drivers/09-gpio.html', note: 'STM32 正文：目录列 + 代码块' },
  { url: '/learn/circuit-programming/', note: '讲义页：目录列 + 公式' },
  { url: '/', note: '首页：无目录列（只查溢出）' },
]

const OLD_STYLE = `
  .r-to-top { right: 24px !important; }
  body .r-sitemap-inner { padding-right: 48px !important; }
`

let chromium
try {
  ({ chromium } = await import('playwright'))
} catch {
  console.error('[环境] 找不到 playwright。本机跑过 playwright 的地方才能用这个脚本；')
  console.error('       先装一份（npm i -g playwright 或全局已有），CI 不跑它。')
  process.exit(2)
}

const results = []

function measureInPage() {
  const rect = (el) => {
    if (!el) return null
    const b = el.getBoundingClientRect()
    if (!b.width && !b.height) return null
    return {
      left: b.left,
      right: b.right,
      top: b.top,
      bottom: b.bottom,
      width: b.width,
      height: b.height,
    }
  }
  const overlap = (a, b) => {
    if (!a || !b) return null
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left)
    const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
    return ox > 0 && oy > 0 ? { ox: Math.round(ox), oy: Math.round(oy) } : null
  }
  const textOf = (el) => (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24)

  const doc = document.documentElement
  const aside = document.querySelector('.VPDocAside')
  const asideBox = rect(aside)
  const footerInner = document.querySelector('.r-sitemap-inner')
  const btn = document.querySelector('.r-to-top')

  // 只比"有文字"的元素：页脚链接/品牌/说明，目录链接
  const footerNodes = [
    ...document.querySelectorAll(
      '.r-sitemap-brand a, .r-sitemap-brand p, .r-sitemap-word, .r-sitemap-desc, .r-sitemap-label, .r-sitemap-list a, .r-sitemap-note',
    ),
  ]
    .map((el) => ({ text: textOf(el), box: rect(el) }))
    .filter((n) => n.box)

  const tocNodes = [...document.querySelectorAll('.VPDocAside a')]
    .map((el) => ({ text: textOf(el), box: rect(el) }))
    .filter((n) => n.box)

  const footerTocHits = []
  for (const f of footerNodes) {
    for (const t of tocNodes) {
      const o = overlap(f.box, t.box)
      if (o) footerTocHits.push({ footer: f.text, toc: t.text, ...o })
    }
  }

  const btnBox = rect(btn)
  const btnTocHits = btnBox
    ? tocNodes.filter((t) => overlap(btnBox, t.box)).map((t) => t.text)
    : []

  const footerLastRight = footerNodes.length
    ? Math.max(...footerNodes.map((n) => n.box.right))
    : null

  // 移动端表格：单元格宽度是否被压到逐字竖排。
  // 只统计"看得见"的单元格：<details> 收起、.table-scroll 隐藏的那些 rect 全为 0，
  // 不加过滤会把一堆 0px 当成压字报出来。
  const tables = [...document.querySelectorAll('.vp-doc table')]
    .map((t, index) => {
      const cells = [...t.querySelectorAll('td, th')]
        .map((c) => c.getBoundingClientRect().width)
        .filter((w) => w > 0)
      const visible = t.getBoundingClientRect().width > 0
      return {
        index,
        visible,
        clientWidth: Math.round(t.clientWidth),
        scrollWidth: Math.round(t.scrollWidth),
        minCell: cells.length ? Math.round(Math.min(...cells)) : null,
        cellCount: cells.length,
      }
    })
    .filter((t) => t.visible && t.cellCount > 0)

  return {
    viewportWidth: innerWidth,
    layoutWidth: doc.clientWidth,
    overflowX: Math.round(doc.scrollWidth - doc.clientWidth),
    hasAside: !!asideBox && asideBox.width > 0,
    asideLeft: asideBox ? Math.round(asideBox.left) : null,
    footerLastRight: footerLastRight === null ? null : Math.round(footerLastRight),
    footerTocHits: footerTocHits.slice(0, 6),
    footerTocHitCount: footerTocHits.length,
    btnBox: btnBox
      ? { left: Math.round(btnBox.left), right: Math.round(btnBox.right), width: Math.round(btnBox.width) }
      : null,
    btnTocHits,
    tables: tables.filter((t) => t.clientWidth > 0),
  }
}

const browser = await chromium.launch()
const page = await browser.newPage()

for (const target of PAGES) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 })
    let status
    try {
      const resp = await page.goto(BASE + target.url, { waitUntil: 'networkidle', timeout: 30000 })
      status = resp ? resp.status() : null
    } catch (err) {
      results.push({ url: target.url, width, page: target.note, failures: [`打不开页面：${err.message}`] })
      continue
    }
    if (status && status >= 400) {
      results.push({ url: target.url, width, page: target.note, failures: [`HTTP ${status}`] })
      continue
    }
    if (BREAK) await page.addStyleTag({ content: OLD_STYLE })

    // 滚到底：页脚与固定按钮真正同屏才会互相压
    await page.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight))
    await page.waitForTimeout(450)

    const m = await page.evaluate(measureInPage)
    const failures = []

    if (m.overflowX > 1) failures.push(`页面横向溢出 ${m.overflowX}px`)

    if (m.hasAside) {
      if (m.footerTocHitCount > 0) {
        const sample = m.footerTocHits
          .slice(0, 3)
          .map((h) => `「${h.footer}」×「${h.toc}」${h.ox}×${h.oy}px`)
          .join('；')
        failures.push(`页脚文字压目录文字 ${m.footerTocHitCount} 处（${sample}）`)
      }
      if (m.footerLastRight !== null && m.asideLeft !== null) {
        const gap = m.asideLeft - m.footerLastRight
        if (gap < GAP_MIN) failures.push(`页脚右缘离目录列只有 ${gap}px（要求 ≥${GAP_MIN}px）`)
      }
      if (m.btnTocHits.length) failures.push(`回到顶部按钮压目录文字：${m.btnTocHits.join(' / ')}`)
    }

    if (m.btnBox) {
      if (m.btnBox.right > m.layoutWidth) failures.push(`按钮右缘 ${m.btnBox.right} 超出布局宽 ${m.layoutWidth}`)
      if (m.btnBox.left < 0) failures.push(`按钮左缘 ${m.btnBox.left} 越出屏幕`)
    }

    if (width <= 640) {
      const squashed = m.tables.filter((t) => t.minCell !== null && t.minCell < CELL_MIN)
      if (squashed.length) {
        failures.push(
          `${squashed.length} 张表的单元格被压到逐字竖排（最小 ${Math.min(
            ...squashed.map((t) => t.minCell),
          )}px，要求 ≥${CELL_MIN}px；表 #${squashed.slice(0, 5).map((t) => t.index).join(',')}）`,
        )
      }
    }

    results.push({ url: target.url, width, page: target.note, ...m, failures })
  }
}

await browser.close()

const failed = results.filter((r) => r.failures.length)

for (const r of results) {
  const flag = r.failures.length ? 'FAIL' : ' ok '
  const aside = r.hasAside ? `目录@${r.asideLeft}` : '无目录'
  const btn = r.btnBox ? `按钮 ${r.btnBox.left}-${r.btnBox.right}` : '无按钮'
  console.log(
    `[${flag}] ${String(r.width).padStart(4)}px  ${r.url}  (${aside}，${btn})` +
      (r.failures.length ? `\n         ↳ ${r.failures.join('\n         ↳ ')}` : ''),
  )
}

if (JSON_OUT) {
  const out = join(ROOT, JSON_OUT)
  writeFileSync(out, JSON.stringify(results, null, 2))
  console.log(`\n明细写入 ${out}`)
}

console.log(
  `\n${results.length - failed.length}/${results.length} 组合通过` +
    (BREAK ? '（--break 模式：注入修复前样式，应当出现 FAIL）' : ''),
)

if (BREAK) {
  // break 模式的通过标准反过来：抓不到问题才说明脚本失效
  process.exit(failed.length > 0 ? 0 : 1)
}
process.exit(failed.length ? 1 : 0)
