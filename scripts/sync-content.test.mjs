import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'
import { createMarkdownRenderer } from 'vitepress'

const root = fileURLToPath(new URL('..', import.meta.url))

test('PTA 同步区分普通文本、TeX、行内代码和围栏', async (t) => {
  const temp = mkdtempSync(join(realpathSync(tmpdir()), 'rysta-sync-'))
  t.after(() => {
    assert.equal(realpathSync(temp), temp)
    rmSync(temp, { recursive: true })
  })
  const pta = join(temp, 'pta')
  const docs = join(temp, 'docs')
  mkdirSync(join(pta, 'sample'), { recursive: true })
  const code = [
    '`i<n && $a&lt;b$` 和 ``x<name ` {{y}}``',
    '',
    '````c',
    '#include <stdio.h>',
    'if (i<n) printf("$x&lt;y$");',
    '```',
    'int a[1][1] = {{0}};',
    '````',
    '~~~c',
    'if (i<n) ++i;',
    '~~~'
  ].join('\n')
  const input = [
    'i<n &lt; <br> {{x}}',
    String.raw`$i<n$，$i&lt;j&lt;k$，$0\le i\lt n$，$\frac{{a}}{{b}}$`,
    '',
    '$$',
    'x&lt;n',
    '$$',
    '',
    code
  ].join('\n')
  const overview = '# PTA 题解\n\n<PtaFinder />\n'
  writeFileSync(join(pta, 'index.md'), overview)
  writeFileSync(join(pta, 'sample/index.md'), input)
  execFileSync('pwsh', ['-NoProfile', '-File', 'sync-content.ps1', '-NotesDir', temp,
    '-PtaDir', pta, '-Docs', docs, '-SkipVueCheck'], { cwd: root })
  assert.equal(readFileSync(join(docs, 'c/pta/index.md'), 'utf8'), overview)
  const result = readFileSync(join(docs, 'c/pta/sample/index.md'), 'utf8')
  assert.equal(result, input.replace('i<n &lt; <br> {{x}}', 'i&lt;n &lt; <br> &#123;&#123;x}}')
    .replace('i&lt;j&lt;k', 'i\\lt j\\lt k').replace('x&lt;n', 'x\\lt n') + '\n')
  const md = await createMarkdownRenderer(root, { math: true })
  const $ = load(md.render(result))
  assert.equal($('mjx-container').length, 5)
  assert.equal($('mjx-container:has([data-mjx-error])').length, 0)
})
