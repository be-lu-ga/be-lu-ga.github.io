/**
 * 代码高亮的暖色主题（浅色象牙纸 / 暗色炭灰陶土）。
 *
 * 为什么不用现成主题：shiki 把颜色以行内样式（--shiki-light / --shiki-dark）
 * 写在 <span> 上，CSS 变量管不到；站点默认用的 github-light / github-dark 里
 * 关键字是 #005CC5（蓝）、字符串是 #032F62（藏青）、类型是 #6F42C1（紫），
 * 正是要清掉的冷色，所以这里自己声明一套，只保留暖侧色相。
 *
 * 2026-12-22 第二轮（用户：暗色够清晰、浅色仍然太弱；两个都要再提一档）：
 * 思路不变——只留陶土橙（关键字）与琥珀（数字）两个色相，其余走中性灰阶，
 * 层级靠明度。这一轮把每一档都再往下压一档，浅色尤其明显：
 *   暗底 #2e2e2c：注释 5.3 / 标点 5.8 / 关键字 7.0+ / 数字 8.0+ / 字符串 9.6 / 正文 11.4
 *   纸底 #ece5d8：注释 6.5 / 标点 7.3 / 关键字 7.5 / 数字 8.0 / 字符串 9.3 / 正文 12.8
 * 全部 ≥ 5.3:1，正文与字符串都过 AAA。
 *
 * 接法见 config.mts：
 *   import { warmDark, warmLight } from './shiki-warm.mts'
 *   markdown: { theme: { light: warmLight, dark: warmDark } }
 */
import type { ThemeRegistration } from 'shiki'

/** 浅色：象牙纸底，赭红关键字、深琥珀数字，其余走近墨中性灰阶 */
export const warmLight: ThemeRegistration = {
  name: 'rysta-warm-light',
  type: 'light',
  colors: {
    'editor.background': '#ece5d8',
    'editor.foreground': '#1f1a15'
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#564f43', fontStyle: 'italic' }
    },
    {
      scope: ['string', 'string.regexp', 'punctuation.definition.string'],
      settings: { foreground: '#40372c' }
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'variable.other.constant',
        'support.constant'
      ],
      settings: { foreground: '#5f3a0c' }
    },
    {
      scope: [
        'keyword',
        'keyword.control',
        'keyword.operator',
        'storage',
        'storage.type',
        'storage.modifier',
        'punctuation.definition.keyword'
      ],
      settings: { foreground: '#7f2a11' }
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'meta.function-call',
        'variable.function',
        'entity.name.tag',
        'meta.tag'
      ],
      settings: { foreground: '#1f1a15' }
    },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.name.struct',
        'entity.name.namespace',
        'support.class',
        'support.type',
        'storage.type.class'
      ],
      settings: { foreground: '#5a4026' }
    },
    {
      scope: ['entity.other.attribute-name', 'variable.parameter', 'meta.annotation'],
      settings: { foreground: '#3d352b' }
    },
    {
      scope: ['variable', 'variable.other', 'meta.object-literal-key'],
      settings: { foreground: '#2a241d' }
    },
    {
      scope: [
        'punctuation',
        'meta.brace',
        'meta.delimiter',
        'keyword.operator.assignment',
        'keyword.operator.comparison'
      ],
      settings: { foreground: '#4f473a' }
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: '#8c2f28', fontStyle: 'underline' }
    },
    {
      scope: ['markup.heading', 'markup.heading entity.name'],
      settings: { foreground: '#1b1712', fontStyle: 'bold' }
    },
    {
      scope: ['markup.bold'],
      settings: { foreground: '#1b1712', fontStyle: 'bold' }
    },
    {
      scope: ['markup.italic'],
      settings: { foreground: '#4a4238', fontStyle: 'italic' }
    },
    {
      scope: ['markup.inserted'],
      settings: { foreground: '#5f3a0c' }
    },
    {
      scope: ['markup.deleted'],
      settings: { foreground: '#8c2f28' }
    }
  ]
}

/** 暗色：炭灰底，陶土橙关键字、琥珀数字、亮牙白字符串，其余中性灰阶 */
export const warmDark: ThemeRegistration = {
  name: 'rysta-warm-dark',
  type: 'dark',
  colors: {
    'editor.background': '#2e2e2c',
    'editor.foreground': '#ede8dd'
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#a8a296', fontStyle: 'italic' }
    },
    {
      scope: ['string', 'string.regexp', 'punctuation.definition.string'],
      settings: { foreground: '#dfd8c8' }
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'variable.other.constant',
        'support.constant'
      ],
      settings: { foreground: '#edc08f' }
    },
    {
      scope: [
        'keyword',
        'keyword.control',
        'keyword.operator',
        'storage',
        'storage.type',
        'storage.modifier',
        'punctuation.definition.keyword'
      ],
      settings: { foreground: '#f5ac8a' }
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'meta.function-call',
        'variable.function',
        'entity.name.tag',
        'meta.tag'
      ],
      settings: { foreground: '#ede8dd' }
    },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.name.struct',
        'entity.name.namespace',
        'support.class',
        'support.type',
        'storage.type.class'
      ],
      settings: { foreground: '#e3cfb8' }
    },
    {
      scope: ['entity.other.attribute-name', 'variable.parameter', 'meta.annotation'],
      settings: { foreground: '#c9c2b5' }
    },
    {
      scope: ['variable', 'variable.other', 'meta.object-literal-key'],
      settings: { foreground: '#e4dfd3' }
    },
    {
      scope: [
        'punctuation',
        'meta.brace',
        'meta.delimiter',
        'keyword.operator.assignment',
        'keyword.operator.comparison'
      ],
      settings: { foreground: '#b0aaa0' }
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: '#e39a93', fontStyle: 'underline' }
    },
    {
      scope: ['markup.heading', 'markup.heading entity.name'],
      settings: { foreground: '#e9e9e4', fontStyle: 'bold' }
    },
    {
      scope: ['markup.bold'],
      settings: { foreground: '#e9e9e4', fontStyle: 'bold' }
    },
    {
      scope: ['markup.italic'],
      settings: { foreground: '#b3ada2', fontStyle: 'italic' }
    },
    {
      scope: ['markup.inserted'],
      settings: { foreground: '#edc08f' }
    },
    {
      scope: ['markup.deleted'],
      settings: { foreground: '#e39a93' }
    }
  ]
}
