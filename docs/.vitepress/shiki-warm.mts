/**
 * 代码高亮的暖色主题（浅色深咖卡片 / 暗色炭灰陶土）。
 *
 * 为什么不用现成主题：shiki 把颜色以行内样式（--shiki-light / --shiki-dark）
 * 写在 <span> 上，CSS 变量管不到；站点默认用的 github-light / github-dark 里
 * 关键字是 #005CC5（蓝）、字符串是 #032F62（藏青）、类型是 #6F42C1（紫），
 * 正是要清掉的冷色，所以这里自己声明一套，只保留暖侧色相。
 *
 * 2026-12-27 第三轮（配色对齐复习手册）：浅色模式的代码卡从浅米纸改为深咖
 * #221f1b，语法 token 换到在深底上 ≥ 6:1 的暖奶油 / 陶土橙 / 琥珀一组；
 * 暗色 warmDark 保持原值不动。两套的对比度现在以各自背景实测为准：
 *   浅色深咖底 #221f1b：正文 13.71 / 注释 6.09 / 标点 7.11 / 关键字 8.71 / 数字 9.80
 *   暗色炭灰底 #2e2e2c：沿用上一轮，全部 ≥ 5.3:1。
 *
 * 接法见 config.mts：
 *   import { warmDark, warmLight } from './shiki-warm.mts'
 *   markdown: { theme: { light: warmLight, dark: warmDark } }
 */
import type { ThemeRegistration } from 'shiki'

/** 浅色：深咖代码卡，暖奶油正文、桃陶关键字、琥珀数字，其余走中性暖灰 */
export const warmLight: ThemeRegistration = {
  name: 'rysta-warm-light',
  type: 'light',
  colors: {
    'editor.background': '#221f1b',
    'editor.foreground': '#f1eadc'
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#a89c8c', fontStyle: 'italic' }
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
      settings: { foreground: '#f1eadc' }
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
      settings: { foreground: '#f1eadc', fontStyle: 'bold' }
    },
    {
      scope: ['markup.bold'],
      settings: { foreground: '#f1eadc', fontStyle: 'bold' }
    },
    {
      scope: ['markup.italic'],
      settings: { foreground: '#c9c2b5', fontStyle: 'italic' }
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
