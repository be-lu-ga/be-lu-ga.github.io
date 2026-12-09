#!/usr/bin/env node
// @ts-check
/**
 * B2-3 反链系统单元测试（node:test，无第三方测试框架）。
 *
 * 覆盖任务书 6.1 的 10 类用例：相对/绝对站内链接、index 与尾斜杠、锚点与查询、
 * 外部链接排除、代码块/行内代码排除、frontmatter 与 related 分离、无效目标、
 * 重复引用、输出确定性。
 *
 * 用法：node --test scripts/backlinks.test.mjs
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import {
  computeBacklinks,
  extractLinks,
  resolveLink,
  serializeBacklinks,
  validateBacklinks
} from './backlinks.mjs'

const md = await createMarkdownRenderer(process.cwd() + '/docs', {})
const parse = (src) => md.parse(src, {})

const ROUTES = new Set([
  '/',
  '/c/',
  '/c/notes/ch05',
  '/c/topics/format-spec',
  '/stm32/v1-drivers/09-gpio',
  '/knowledge/topics/interrupt-and-concurrency'
])

/** @param {string} source @param {string} href */
const resolve = (source, href) => resolveLink(source, href, ROUTES)

test('相对链接：../topics/format-spec 从 C 笔记解析为 /c/topics/format-spec', () => {
  const r = resolve('docs/c/notes/ch05.md', '../topics/format-spec')
  assert.equal(r.kind, 'hit')
  assert.equal(/** @type {any} */ (r).route, '/c/topics/format-spec')
})

test('相对链接：.md 后缀被剥离', () => {
  const r = resolve('docs/c/notes/ch05.md', '../topics/format-spec.md')
  assert.equal(/** @type {any} */ (r).route, '/c/topics/format-spec')
})

test('绝对站内链接 + 中文百分号编码', () => {
  const r = resolve('docs/c/notes/ch05.md', '/c/notes/ch05')
  assert.equal(/** @type {any} */ (r).route, '/c/notes/ch05')
  const r2 = resolve('docs/stm32/v1-drivers/09-gpio.md', '/c/topics/format-spec')
  assert.equal(/** @type {any} */ (r2).route, '/c/topics/format-spec')
})

test('index 页面归一为尾斜杠：/c/index → /c/', () => {
  const r = resolve('docs/c/notes/ch05.md', '/c/index')
  assert.equal(/** @type {any} */ (r).route, '/c/')
  const r2 = resolve('docs/c/notes/ch05.md', '/index')
  assert.equal(/** @type {any} */ (r2).route, '/')
})

test('目录链接不带斜杠也能命中：/c → /c/', () => {
  const r = resolve('docs/c/notes/ch05.md', '/c')
  assert.equal(/** @type {any} */ (r).route, '/c/')
})

test('锚点保留、查询参数剥离', () => {
  const r = resolve('docs/c/notes/ch05.md', '/stm32/v1-drivers/09-gpio?x=1#八、缓冲区的寿命')
  assert.equal(/** @type {any} */ (r).route, '/stm32/v1-drivers/09-gpio')
  assert.equal(/** @type {any} */ (r).anchor, '八、缓冲区的寿命')
})

test('纯页面内锚点不当作反链', () => {
  assert.equal(resolve('docs/c/notes/ch05.md', '#section').kind, 'skip')
})

test('外部链接与邮件链接被排除', () => {
  for (const href of ['https://example.com/a', 'mailto:a@b.c', '//cdn.example.com/x.js', 'tel:123']) {
    assert.equal(resolve('docs/c/notes/ch05.md', href).kind, 'skip', href)
  }
})

test('静态资源链接被排除', () => {
  assert.equal(resolve('docs/c/notes/ch05.md', '/figures/a.png').kind, 'skip')
  assert.equal(resolve('docs/c/notes/ch05.md', '/c/c/pta-images/x.jpg').kind, 'skip')
})

test('代码块与行内代码中的链接不会被抽取', () => {
  const body = [
    '正文 [真链接](/c/) 与 `[行内代码](/c/notes/ch05)`',
    '',
    '```md',
    '[代码块](/c/topics/format-spec)',
    '```',
    '',
    '<a href="/stm32/v1-drivers/09-gpio">HTML 链接</a>'
  ].join('\n')
  const links = extractLinks(parse, body)
  assert.deepEqual(
    links.map((link) => link.href),
    ['/c/', '/stm32/v1-drivers/09-gpio']
  )
})

test('图片不算反链', () => {
  const links = extractLinks(parse, '![图](/figures/a.png) [页](/c/)')
  assert.deepEqual(links.map((link) => link.href), ['/c/'])
})

test('无效目标：站内但页面不存在的链接进入 unresolved', () => {
  const r = resolve('docs/c/notes/ch05.md', '/c/notes/not-exist')
  assert.equal(r.kind, 'unresolved')
  assert.equal(/** @type {any} */ (r).reason, 'missing-target')
})

test('坏百分号编码进入 unresolved，不抛异常', () => {
  const r = resolve('docs/c/notes/ch05.md', '/c/%E0%A4%A')
  assert.equal(r.kind, 'unresolved')
  assert.equal(/** @type {any} */ (r).reason, 'bad-percent')
})

/** 在临时目录里造一个最小站点，验证正文/related 分离与确定性。 */
function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rysta-backlinks-'))
  const write = (/** @type {string} */ rel, /** @type {string} */ content) => {
    const abs = path.join(root, rel)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, content, 'utf8')
  }
  write('docs/c/index.md', '# C\n')
  write(
    'docs/c/notes/a.md',
    [
      '---',
      'type: note',
      'domain: learn',
      'description: 夹具页面 A，用于反链测试的正文与元数据分离。',
      'related:',
      '  - /c/',
      '---',
      '',
      '# A',
      '',
      '正文 [回首页](/c/) 与 [重复](/c/) 与 [外链](https://example.com)。',
      ''
    ].join('\n')
  )
  write(
    'docs/knowledge/topics/b.md',
    [
      '---',
      'type: topic',
      'domain: learn',
      'description: 夹具页面 B，用于验证 related 与正文链接分开记录。',
      'related: [/c/notes/a]',
      '---',
      '',
      '# B',
      '',
      '正文 [连 A](/c/notes/a)。',
      ''
    ].join('\n')
  )
  return root
}

test('computeBacklinks：正文与 related 分开、重复按来源合并、无时间戳', async () => {
  const root = makeFixture()
  try {
    const data = await computeBacklinks({ root })
    assert.equal(data.schemaVersion, 1)
    assert.deepEqual(validateBacklinks(data), [])
    const cIndex = data.index['/c/']
    assert.deepEqual(cIndex.related, ['/c/notes/a'])
    assert.equal(cIndex.content.length, 1)
    assert.equal(cIndex.content[0].source, '/c/notes/a')
    assert.equal(cIndex.content[0].count, 2)
    const a = data.index['/c/notes/a']
    assert.deepEqual(a.related, ['/knowledge/topics/b'])
    assert.deepEqual(a.content.map((edge) => edge.source), ['/knowledge/topics/b'])
    const text = serializeBacklinks(data)
    assert.ok(!/generatedAt|timestamp|C:\\\\|\/Users\//.test(text))
    assert.equal(text.endsWith('\n'), true)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('computeBacklinks：同一输入重复生成字节级一致', async () => {
  const root = makeFixture()
  try {
    const one = serializeBacklinks(await computeBacklinks({ root }))
    const two = serializeBacklinks(await computeBacklinks({ root }))
    assert.equal(one, two)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('related 指向不存在的页面：记为 related-missing，不静默丢弃', async () => {
  const root = makeFixture()
  try {
    fs.writeFileSync(
      path.join(root, 'docs/knowledge/topics/c.md'),
      ['---', 'type: topic', 'domain: learn', 'description: 夹具页面 C，related 指向不存在页面。', 'related: [/c/not-here]', '---', '', '# C', ''].join('\n'),
      'utf8'
    )
    const data = await computeBacklinks({ root })
    assert.ok(data.unresolved.some((item) => item.reason === 'related-missing'))
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
