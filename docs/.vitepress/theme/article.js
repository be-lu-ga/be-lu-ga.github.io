const repository = /^::github\{repo="([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/[\w.-]{1,100})"\}$/i

function collapseOption(info) {
  const match = /(?:^|\s)(collapse=\{(\d+-\d+(?:,\s*\d+-\d+)*)\})(?=\s|$)/.exec(info)
  if (!match) return ''
  for (const range of match[2].split(',')) {
    const [start, end] = range.split('-').map(Number)
    if (start < 1 || end < start || !Number.isSafeInteger(end)) return ''
  }
  return match[1]
}

export function articleSyntax(md) {
  // 在属性插件把 {2-3} 当作高亮行之前取出折叠参数，代码组沿用 VitePress 原生结构。
  md.core.ruler.after('block', 'article_fences', ({ tokens }) => {
    let inGroup = false
    for (const token of tokens) {
      if (token.type === 'container_code-group_open') inGroup = true
      if (token.type === 'container_code-group_close') inGroup = false
      if (token.type !== 'fence') continue
      const collapse = collapseOption(token.info)
      token.meta = { ...token.meta, inGroup, collapse }
      if (collapse) token.info = token.info.replace(collapse, '').trim()
    }
  })
  const fence = md.renderer.rules.fence
  md.renderer.rules.fence = (tokens, i, ...args) => {
    const info = tokens[i].info.trim()
    const language = /^[\w.+#-]+/.exec(info)?.[0] || 'text'
    const html = fence(tokens, i, ...args)
    const { inGroup, collapse = '' } = tokens[i].meta || {}
    if (inGroup || language === 'mermaid' || language.endsWith('-vue') || info.includes(':line-numbers')) return html
    // VitePress 高亮前会 trimEnd，补回空白以便复制完整源码。
    const code = tokens[i].content
    const source = html.replace('</code>', code.slice(code.trimEnd().length) + '</code>')
    return `<div data-article-code="${language}" data-collapse="${collapse}">${source}</div>\n`
  }

  md.block.ruler.before('paragraph', 'github_card', (state, line, end, silent) => {
    if (state.sCount[line] - state.blkIndent >= 4) return false
    const text = state.src.slice(state.bMarks[line] + state.tShift[line], state.eMarks[line]).trimEnd()
    const repo = repository.exec(text)?.[1]
    if (!repo || /\/\.{1,2}$/.test(repo)) return false
    if (silent) return true
    const token = state.push('github_card', '', 0)
    token.content = repo
    token.map = [line, line + 1]
    state.line = line + 1
    return true
  }, { alt: ['paragraph'] })
  md.renderer.rules.github_card = (tokens, i) => {
    const repo = tokens[i].content
    return `<a class="github-card" data-repo="${repo}" href="https://github.com/${repo}" target="_blank" rel="noopener noreferrer"><strong>${repo}</strong><small>在 GitHub 查看</small></a>\n`
  }

  md.inline.ruler.before('text', 'spoiler', (state, silent) => {
    if (!state.src.startsWith(':spoiler[', state.pos)) return false
    const end = state.src.indexOf(']', state.pos + 9)
    if (end <= state.pos + 9 || end >= state.posMax) return false
    const text = state.src.slice(state.pos + 9, end)
    if (text.includes('\n')) return false
    if (!silent) state.push('spoiler', '', 0).content = text
    state.pos = end + 1
    return true
  })
  md.renderer.rules.spoiler = (tokens, i) =>
    `<span v-pre class="spoiler" tabindex="0">${md.utils.escapeHtml(tokens[i].content)}</span>`
}

const repos = new Map()
async function metadata(repo) {
  const response = await fetch(`https://api.github.com/repos/${repo}`, {
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000)
  })
  if (!response.ok) throw new Error('GitHub unavailable')
  const { stargazers_count: stars, forks_count: forks, license } = await response.json()
  if (![stars, forks].every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error('Invalid counters')
  const id = license?.spdx_id
  return `Star ${stars.toLocaleString()} · Fork ${forks.toLocaleString()} · ${id && id !== 'NOASSERTION' ? id : license?.name || '未声明许可'}`
}

export function enhanceArticle(root) {
  for (const card of root.querySelectorAll('.github-card[data-repo]')) {
    const repo = card.dataset.repo
    if (!repos.has(repo)) repos.set(repo, metadata(repo).catch(() => {
      repos.delete(repo)
      return '统计暂不可用 · 在 GitHub 查看'
    }))
    repos.get(repo).then(text => { card.querySelector('small').textContent = text })
  }
  const blocks = root.querySelectorAll('[data-article-code]')
  if (blocks.length) import('./article-code.js').then(({ renderCode }) =>
    Promise.all([...blocks].filter(block => block.isConnected).map(renderCode))
  ).catch(() => { /* 离线时保留原始代码块。 */ })
}
