import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { load } from 'cheerio'
import { createMarkdownRenderer } from 'vitepress'
import config from '../docs/.vitepress/config.mts'

const md = await createMarkdownRenderer(path.resolve('docs'), config.markdown, '/')
function render(text) {
  return load(md.render(text, { path: path.resolve('docs/index.md'), relativePath: 'index.md', cleanUrls: true }))
}

test('在 VitePress 解析属性前保留单段和多段折叠范围，不影响源码', () => {
  for (const range of ['2-3', '1-2,4-5']) {
    const code = 'a\nb\nc\nd\ne   \n'
    const $ = render('```js collapse={' + range + '}\n' + code + '\n```')
    assert.equal($('[data-article-code="js"]').attr('data-collapse'), `collapse={${range}}`)
    assert.equal($('pre code').text().replace(/\n$/, ''), code)
    assert.equal($('.highlighted').length, 0)
  }
  assert.equal(render('```js collapse={bad}\nx\n```')('[data-article-code]').attr('data-collapse'), '')
})

test('GitHub 五种提示、仓库、悬停文字和可复制公式', () => {
  const kinds = ['NOTE', 'TIP', 'WARNING', 'IMPORTANT', 'CAUTION', 'NOTE', 'TIP']
  const $ = render([
    ...kinds.map(kind => `> [!${kind}]\n> 正文`),
    '::github{repo="octocat/Hello-World"}', '答案:spoiler[42]', '$x^2$', '$$\ny=1\n$$'
  ].join('\n\n'))
  assert.equal($('.github-alert').length, 7)
  assert.equal($('.github-card').attr('data-repo'), 'octocat/Hello-World')
  assert.equal($('.spoiler').text(), '42')
  assert.equal($('.katex').length, 2)
  assert.deepEqual($('[data-tex]').map((_, el) => $(el).attr('data-tex')).get(), ['x^2', 'y=1'])
})

test('代码、无效输入不触发指令，保留 Mermaid 和原生代码组', () => {
  const $ = render([
    '```text\n::github{repo="a/b"}\n:spoiler[原文]\n$x$\n```',
    '`::github{repo="a/b"}` `:spoiler[原文]`', '::github{repo="owner/.."}', ':spoiler[未结束',
    '```mermaid\nflowchart LR\nA --> B\n```', '::: code-group\n\n```js [a.js]\nx\n```\n\n:::'
  ].join('\n\n'))
  assert.equal($('.github-card, .spoiler, .katex').length, 0)
  assert.equal($('.language-mermaid').length, 1)
  assert.equal($('.vp-code-group .blocks > .language-js').length, 1)
  assert.equal($('[data-article-code]').length, 1)
})
