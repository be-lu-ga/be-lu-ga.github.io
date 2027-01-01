import { ExpressiveCodeEngine, ExpressiveCodeTheme } from '@expressive-code/core'
import { toHtml } from '@expressive-code/core/hast'
import { pluginCollapsibleSections, pluginCollapsibleSectionsTexts } from '@expressive-code/plugin-collapsible-sections'
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers'
import { pluginShiki } from '@expressive-code/plugin-shiki'
import { warmDark, warmLight } from '../shiki-warm.mts'

pluginCollapsibleSectionsTexts.addLocale('zh', { collapsedLines: '折叠了 {lineCount} 行' })
const engine = new ExpressiveCodeEngine({
  themes: [warmLight, warmDark].map(theme => new ExpressiveCodeTheme(theme)),
  plugins: [pluginLineNumbers(), pluginCollapsibleSections(), pluginShiki({ engine: 'javascript' })],
  defaultLocale: 'zh',
  defaultProps: { collapseStyle: 'collapsible-start' },
  useDarkModeMediaQuery: false,
  themeCssSelector: theme => `.${theme.type}`
})
const styles = Promise.all([engine.getBaseStyles(), engine.getThemeStyles()]).then(css => {
  const style = document.createElement('style')
  style.textContent = css.join('\n')
  document.head.append(style)
})

export async function renderCode(block) {
  const code = block.querySelector('pre code').textContent.replace(/\n$/, '')
  const language = block.dataset.articleCode || 'text'
  const meta = block.dataset.collapse || ''
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = '复制代码'
  button.setAttribute('aria-live', 'polite')
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code)
      button.textContent = '已复制'
    } catch {
      button.textContent = '复制失败'
    }
    setTimeout(() => { button.textContent = '复制代码' }, 1800)
  }
  const frame = document.createElement('div')
  frame.className = 'article-code'
  const bar = document.createElement('div')
  bar.className = 'code-bar'
  const badge = document.createElement('span')
  badge.textContent = language
  bar.append(badge, button)
  frame.append(bar)
  try {
    await styles
    const result = await engine.render({ code, language, meta })
    frame.insertAdjacentHTML('beforeend', toHtml(result.renderedGroupAst))
    block.replaceWith(frame)
  } catch {
    // 未知语言或离线加载失败时保留可阅读的原始代码。
    frame.append(block.querySelector('pre'))
    block.replaceWith(frame)
  }
}
