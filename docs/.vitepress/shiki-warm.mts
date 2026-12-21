/**
 * 代码高亮的暖色主题（浅色象牙纸 / 暗色炭灰陶土）。
 *
 * 为什么不用现成主题：shiki 把颜色以行内样式（--shiki-light / --shiki-dark）
 * 写在 <span> 上，CSS 变量管不到；站点默认用的 github-light / github-dark 里
 * 关键字是 #005CC5（蓝）、字符串是 #032F62（藏青）、类型是 #6F42C1（紫），
 * 正是要清掉的冷色，所以这里自己声明一套，只保留暖侧色相。
 *
 * 接法见 config.mts：
 *   import { warmDark, warmLight } from './shiki-warm.mts'
 *   markdown: { theme: { light: warmLight, dark: warmDark } }
 */
import type { ThemeRegistration } from 'shiki'

/** 浅色：象牙纸底，朱砂关键字、橄榄字符串、赭石数字、酒红函数名 */
export const warmLight: ThemeRegistration = {
  name: 'rysta-warm-light',
  type: 'light',
  colors: {
    'editor.background': '#ece5d8',
    'editor.foreground': '#2c251f'
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#877b6d', fontStyle: 'italic' }
    },
    {
      scope: ['string', 'string.regexp', 'punctuation.definition.string'],
      settings: { foreground: '#6d6238' }
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'variable.other.constant',
        'support.constant'
      ],
      settings: { foreground: '#8a5a2a' }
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
      settings: { foreground: '#9e3b2b' }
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
      settings: { foreground: '#7b4a52' }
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
      settings: { foreground: '#7a5540' }
    },
    {
      scope: ['entity.other.attribute-name', 'variable.parameter', 'meta.annotation'],
      settings: { foreground: '#8a5a2a' }
    },
    {
      scope: ['variable', 'variable.other', 'meta.object-literal.key'],
      settings: { foreground: '#3d352c' }
    },
    {
      scope: [
        'punctuation',
        'meta.brace',
        'meta.delimiter',
        'keyword.operator.assignment',
        'keyword.operator.comparison'
      ],
      settings: { foreground: '#6b6055' }
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: '#93423f' }
    },
    {
      scope: ['markup.heading', 'markup.heading entity.name'],
      settings: { foreground: '#241f1a', fontStyle: 'bold' }
    },
    {
      scope: ['markup.bold'],
      settings: { foreground: '#241f1a', fontStyle: 'bold' }
    },
    {
      scope: ['markup.italic'],
      settings: { foreground: '#5c5247', fontStyle: 'italic' }
    },
    {
      scope: ['markup.inserted'],
      settings: { foreground: '#3f6b4a' }
    },
    {
      scope: ['markup.deleted'],
      settings: { foreground: '#93423f' }
    }
  ]
}

/** 暗色：炭灰底，陶土橙关键字、暖沙字符串、蜜色数字、藕粉函数名 */
export const warmDark: ThemeRegistration = {
  name: 'rysta-warm-dark',
  type: 'dark',
  colors: {
    'editor.background': '#2e2c27',
    'editor.foreground': '#ded8cd'
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#857f75', fontStyle: 'italic' }
    },
    {
      scope: ['string', 'string.regexp', 'punctuation.definition.string'],
      settings: { foreground: '#c2b28a' }
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'variable.other.constant',
        'support.constant'
      ],
      settings: { foreground: '#dfa273' }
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
      settings: { foreground: '#d97757' }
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
      settings: { foreground: '#d3a1a6' }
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
      settings: { foreground: '#cfb08a' }
    },
    {
      scope: ['entity.other.attribute-name', 'variable.parameter', 'meta.annotation'],
      settings: { foreground: '#dfa273' }
    },
    {
      scope: ['variable', 'variable.other', 'meta.object-literal.key'],
      settings: { foreground: '#cfc8bb' }
    },
    {
      scope: [
        'punctuation',
        'meta.brace',
        'meta.delimiter',
        'keyword.operator.assignment',
        'keyword.operator.comparison'
      ],
      settings: { foreground: '#9a938a' }
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: '#d9948f' }
    },
    {
      scope: ['markup.heading', 'markup.heading entity.name'],
      settings: { foreground: '#e8e4dc', fontStyle: 'bold' }
    },
    {
      scope: ['markup.bold'],
      settings: { foreground: '#e8e4dc', fontStyle: 'bold' }
    },
    {
      scope: ['markup.italic'],
      settings: { foreground: '#b3ada2', fontStyle: 'italic' }
    },
    {
      scope: ['markup.inserted'],
      settings: { foreground: '#8fbf94' }
    },
    {
      scope: ['markup.deleted'],
      settings: { foreground: '#d9948f' }
    }
  ]
}
