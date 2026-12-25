// 编辑 rysta-mark.svg 和像素对齐的 rysta-mark-16.svg 后运行本脚本，需要 Playwright + Chromium。
import { readFileSync, writeFileSync } from 'node:fs'
import { load } from 'cheerio'
import { chromium } from 'playwright'

const root = new URL('../docs/public/brand/', import.meta.url)
const read = (name) => readFileSync(new URL(name, root), 'utf8')
const save = (name, data) => writeFileSync(new URL(name, root), data)
const mark = read('rysta-mark.svg')
const small = read('rysta-mark-16.svg')
const browser = await chromium.launch()

try {
  const page = await browser.newPage()
  await page.addStyleTag({ content: read('../../.vitepress/theme/tokens.css') })
  const colors = (dark) => page.evaluate((dark) => {
    const html = document.documentElement
    html.classList.toggle('dark', dark)
    const token = (key) => getComputedStyle(html).getPropertyValue(`--r-${key}`).trim()
    return { ink: token('text-1'), accent: token('accent'), paper: token('bg-page') }
  }, dark)
  const light = await colors(false)
  const dark = await colors(true)

  function variant(source, palette, tile = false) {
    const $ = load(source, { xmlMode: true })
    $('path').eq(0).attr('fill', palette.ink)
    $('path').eq(1).attr('fill', palette.accent)
    if (tile) $('svg').prepend(`<rect width="16" height="16" rx="3" fill="${palette.paper}"/>`)
    return $.xml().trim() + '\n'
  }

  for (const [suffix, palette] of [['', light], ['-reverse', dark]]) {
    const $ = load(variant(mark, palette), { xmlMode: true })
    const svg = (width, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 40" role="img" aria-label="Rysta">${body}</svg>\n`
    const text = (x) => `<text x="${x}" y="29" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="26" fill="${palette.ink}">RYSTA</text>`
    save(`rysta-wordmark${suffix}.svg`, svg(100, text(0)))
    save(`rysta-lockup${suffix}.svg`, svg(144, `<g transform="translate(0 2) scale(.56)">${$('svg').html()}</g>${text(43)}`))
  }
  save('rysta-mark-dark.svg', variant(mark, dark))
  save('rysta-mark-mono.svg', variant(mark, { ink: 'currentColor', accent: 'currentColor' }))
  save('rysta-mark-reverse.svg', variant(mark, { ink: '#fff', accent: '#fff' }))
  for (const size of ['24', '32', 'lg']) save(`rysta-mark-${size}.svg`, variant(mark, light))

  const favicon = variant(small, light, true)
  save('favicon.svg', favicon)
  save('favicon-dark.svg', variant(small, dark, true))
  const touch = load(mark, { xmlMode: true })
  touch('svg').attr('viewBox', '-10 -10 84 84')
  touch('svg').prepend(`<rect x="-10" y="-10" width="84" height="84" fill="${light.paper}"/>`)
  save('favicon-bg.svg', touch.xml())

  async function png(svg, size) {
    const data = await page.evaluate(async ({ svg, size }) => {
      const image = new Image()
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      canvas.getContext('2d').drawImage(image, 0, 0, size, size)
      return canvas.toDataURL().split(',')[1]
    }, { svg, size })
    return Buffer.from(data, 'base64')
  }
  save('rysta-logo.png', await png(mark, 360))
  save('apple-touch-icon.png', await png(touch.xml(), 180))

  // ICO 的每个目录项指向一张独立渲染的 PNG，避免小尺寸从大图反复缩放。
  const sizes = [16, 32, 48]
  const header = Buffer.alloc(6 + 16 * sizes.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(sizes.length, 4)
  const parts = [header]
  let offset = header.length
  for (const [index, size] of sizes.entries()) {
    const image = await png(favicon, size)
    if (size !== 48) save(`favicon-${size}x${size}.png`, image)
    const entry = 6 + index * 16
    header[entry] = header[entry + 1] = size
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(image.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    parts.push(image)
    offset += image.length
  }
  save('../favicon.ico', Buffer.concat(parts))
} finally {
  await browser.close()
}
