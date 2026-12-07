// STM32 教程正文带来的 Markdown 扩展。来源：github.com/zhuguang-ZFG/STM32 的
// docs/.vitepress/plugins/book-markdown.mts（CC BY 4.0），已做两处改动：
//   1) 全部规则加 isStm32(env) 守卫——只作用在 docs/stm32/ 下的页面，
//      不影响本站 C 语言课程自己的表格与图片排版；
//   2) 导出名改为 stm32Markdown，避免与将来的上游同步混淆。
//
// 四件事：
//   ① `<!-- stick-scene: id -->` → <StickScene scene="id" />
//   ② 只含一张图的段落 → 带图注的 <figure>（图注取 alt）
//   ③ 表格外面套 .table-scroll，宽表在窄屏内横向滚动而不是撑破版面
//   ④ 图片按原图补 width/height 并加 loading="lazy"，避免加载时跳版
import fs from 'node:fs'
import path from 'node:path'

const SCENE_RE = /^\s*<!--\s*stick-scene:\s*([a-z0-9-]+)\s*-->\s*$/
const IMG_TAG_RE = /<img\b([^>]*)>/i

/** 只对导入的 STM32 正文生效；env.relativePath 形如 stm32/v1-drivers/09-gpio.md */
function isStm32(env: any): boolean {
  const rel = String(env?.relativePath ?? '')
  return rel === 'stm32' || rel.startsWith('stm32/')
}

/** 原上游主题给 <figure> 分 s/m/l 三档宽度，正文里没写就按 l（整栏）。 */
function addLazyAttrs(tag: string, attrs: string): string {
  if (/loading=/.test(attrs)) return tag
  const plus = `${/decoding=/.test(attrs) ? '' : ' decoding="async"'}`
  return `<img loading="lazy"${plus}${attrs}>`
}

function attrValue(attrs: string, name: string): string | null {
  const match = attrs.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))
  return match ? match[1] : null
}

function normalizeRawImg(tag: string, attrs: string, docsRoot: string): string {
  let width = attrValue(attrs, 'width')
  let height = attrValue(attrs, 'height')
  const src = attrValue(attrs, 'src')
  if ((!width || !height) && src) {
    const size = imageSize(src, docsRoot)
    if (size) {
      if (!width && !height) {
        width = String(size[0])
        height = String(size[1])
      } else if (width) {
        height = String(Math.round((size[1] * Number.parseFloat(width)) / size[0]))
      } else {
        width = String(Math.round((size[0] * Number.parseFloat(height as string)) / size[1]))
      }
    }
  }
  if (width && height) {
    const rest = attrs.replace(/\s(?:width|height)="[^"]*"/g, '')
    tag = `<img width="${width}" height="${height}"${rest}>`
  }
  return addLazyAttrs(tag, tag.replace(/^<img\b/i, '').replace(/>$/, ''))
}

export interface Stm32MarkdownOptions {
  base: string
  docsRoot: string
  scenes: Record<string, { label: string; caption: string; fallback: string }>
}

function basePath(base: string, url: string): string {
  if (!url.startsWith('/') || url.startsWith('//')) return url
  return `${base.replace(/\/$/, '')}${url}`
}

function svgSize(text: string): [number, number] | null {
  const root = text.match(/<svg\b([^>]*)>/i)
  if (!root) return null
  const attrs = root[1]
  const width = attrs.match(/\bwidth="([0-9.]+)(?:px)?"/i)
  const height = attrs.match(/\bheight="([0-9.]+)(?:px)?"/i)
  if (width && height) return [Math.round(Number(width[1])), Math.round(Number(height[1]))]
  const viewBox = attrs.match(/\bviewBox="([^"]+)"/i)
  if (!viewBox) return null
  const parts = viewBox[1].trim().split(/[\s,]+/).map(Number)
  if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
    return [Math.round(parts[2]), Math.round(parts[3])]
  }
  return null
}

function pngSize(data: Buffer): [number, number] | null {
  if (data.length < 24 || data.readUInt32BE(0) !== 0x89504e47) return null
  return [data.readUInt32BE(16), data.readUInt32BE(20)]
}

function jpegSize(data: Buffer): [number, number] | null {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return null
  let offset = 2
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) {
      offset += 1
      continue
    }
    const marker = data[offset + 1]
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2
      continue
    }
    const length = data.readUInt16BE(offset + 2)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return [data.readUInt16BE(offset + 7), data.readUInt16BE(offset + 5)]
    }
    offset += 2 + length
  }
  return null
}

function imageSize(src: string, docsRoot: string): [number, number] | null {
  if (!src.startsWith('/') || src.startsWith('//')) return null
  const file = path.join(docsRoot, 'public', src)
  try {
    const stat = fs.statSync(file)
    if (!stat.isFile() || stat.size > 64 * 1024 * 1024) return null
    const ext = path.extname(file).toLowerCase()
    if (ext === '.svg') return svgSize(fs.readFileSync(file, 'utf8'))
    const head = Buffer.alloc(Math.min(stat.size, 256 * 1024))
    const fd = fs.openSync(file, 'r')
    try {
      fs.readSync(fd, head, 0, head.length, 0)
    } finally {
      fs.closeSync(fd)
    }
    if (ext === '.png') return pngSize(head)
    if (ext === '.jpg' || ext === '.jpeg') return jpegSize(head)
  } catch {
    return null
  }
  return null
}

export function stm32Markdown(md: any, options: Stm32MarkdownOptions): void {
  const { base, docsRoot, scenes } = options
  const sceneIds = new Set(Object.keys(scenes))

  // ① `<!-- stick-scene: id -->` → <StickScene scene="id" />
  md.core.ruler.push('stm32_stick_scenes', (state: any) => {
    if (!isStm32(state.env)) return
    for (const token of state.tokens) {
      if (token.type !== 'html_block') continue
      const match = token.content.match(SCENE_RE)
      if (!match) continue
      if (!sceneIds.has(match[1])) {
        throw new Error(`unknown stick-scene id: ${match[1]} (${state.env?.relativePath ?? '?'})`)
      }
      token.content = `<StickScene scene="${match[1]}" />`
    }
  })

  // ② 只含一张图的段落 → <figure>（图注 = alt）
  md.core.ruler.push('stm32_figures', (state: any) => {
    if (!isStm32(state.env)) return
    const tokens = state.tokens
    for (let i = 0; i + 2 < tokens.length; i += 1) {
      if (tokens[i].type !== 'paragraph_open') continue
      if (tokens[i + 1].type !== 'inline' || tokens[i + 2].type !== 'paragraph_close') continue
      const children = tokens[i + 1].children ?? []
      if (children.length !== 1 || children[0].type !== 'image') continue
      const alt = String(children[0].content ?? '').trim()
      const src = children[0].attrGet('src') ?? ''
      if (!alt || !src || src.startsWith('data:')) continue
      const meta = { stm32Figure: true, alt, src }
      tokens[i].meta = meta
      tokens[i + 2].meta = meta
    }
  })

  const paragraphOpen = md.renderer.rules.paragraph_open
  md.renderer.rules.paragraph_open = (tokens: any[], idx: number, opts: any, env: any, self: any) => {
    const meta = tokens[idx].meta
    if (meta?.stm32Figure) {
      const href = md.utils.escapeHtml(basePath(base, meta.src))
      return `<figure class="book-figure"><a class="figure-zoom" href="${href}" target="_blank" rel="noopener">`
    }
    return paragraphOpen ? paragraphOpen(tokens, idx, opts, env, self) : '<p>'
  }

  const paragraphClose = md.renderer.rules.paragraph_close
  md.renderer.rules.paragraph_close = (tokens: any[], idx: number, opts: any, env: any, self: any) => {
    const meta = tokens[idx].meta
    if (meta?.stm32Figure) {
      return `</a><figcaption>${md.utils.escapeHtml(meta.alt)}</figcaption></figure>`
    }
    return paragraphClose ? paragraphClose(tokens, idx, opts, env, self) : '</p>'
  }

  // ③ 宽表横向滚动（只包 STM32 页面）
  const tableOpen = md.renderer.rules.table_open
  md.renderer.rules.table_open = (tokens: any[], idx: number, opts: any, env: any, self: any) => {
    const open = tableOpen ? tableOpen(tokens, idx, opts, env, self) : '<table>'
    return isStm32(env) ? `<div class="table-scroll">${open}` : open
  }
  const tableClose = md.renderer.rules.table_close
  md.renderer.rules.table_close = (tokens: any[], idx: number, opts: any, env: any, self: any) => {
    const close = tableClose ? tableClose(tokens, idx, opts, env, self) : '</table>'
    return isStm32(env) ? `${close}</div>` : close
  }

  // ④ 图片补尺寸 + 懒加载
  const image = md.renderer.rules.image
  if (image) {
    md.renderer.rules.image = (tokens: any[], idx: number, opts: any, env: any, self: any) => {
      const token = tokens[idx]
      let out: string = image(tokens, idx, opts, env, self)
      if (!isStm32(env)) return out
      let width = token.attrGet('width')
      let height = token.attrGet('height')
      if (!width || !height) {
        const size = imageSize(token.attrGet('src') ?? '', docsRoot)
        if (size) {
          if (!width && !height) {
            width = String(size[0])
            height = String(size[1])
          } else if (width) {
            height = String(Math.round((size[1] * Number.parseFloat(width)) / size[0]))
          } else {
            width = String(Math.round((size[0] * Number.parseFloat(height)) / size[1]))
          }
        }
      }
      if (width && height) {
        out = out.replace(IMG_TAG_RE, (tag: string, attrs: string) =>
          `<img width="${width}" height="${height}"${attrs.replace(/\s(?:width|height)="[^"]*"/g, '')}>`
        )
      }
      return out.replace(IMG_TAG_RE, (tag: string, attrs: string) => addLazyAttrs(tag, attrs))
    }
  }

  // ④b 裸 HTML 的 <img>（附录里手写的图）也要补尺寸
  for (const type of ['html_block', 'html_inline']) {
    const inner = md.renderer.rules[type]
    md.renderer.rules[type] = (tokens: any[], idx: number, opts: any, env: any, self: any) => {
      const content: string = inner ? inner(tokens, idx, opts, env, self) : tokens[idx].content
      if (!isStm32(env)) return content
      return content.replace(new RegExp(`<img\\b([^>]*)>`, 'gi'), (tag: string, attrs: string) =>
        normalizeRawImg(tag, attrs, docsRoot)
      )
    }
  }
}
