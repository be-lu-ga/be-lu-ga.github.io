// 先运行 npm run preview，再运行 npm run test:reading（需要 Playwright + Chromium）。
import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { chromium } from 'playwright'

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173'
const chapter = '/c/notes/ch04'
const marks = 'rysta:bookmarks:v1'
const history = 'rysta:resume:v1'
const desktop = { width: 1440, height: 900 }
const mobile = { width: 390, height: 844 }
let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser?.close() })

async function open(t, viewport = desktop, path = chapter) {
  const page = await browser.newPage({ viewport, isMobile: viewport === mobile, hasTouch: viewport === mobile })
  t.after(() => page.close())
  page.setDefaultTimeout(10000)
  await page.goto(base + path)
  await page.waitForFunction(() => window.__RST_SEARCH_READY__)
  return page
}

const stored = (page, key) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]'), key)
async function saveAt(page, y) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForFunction(({ history, y }) => JSON.parse(localStorage.getItem(history))[0].scrollY === y,
    { history, y })
  return (await stored(page, history))[0]
}

async function home(page) {
  await page.locator('.VPNavBarTitle a').first().click()
  await page.locator('.r-resume-link').first().waitFor()
}

async function resume(page, y) {
  await page.locator(`.r-resume-link[href="${chapter}"]`).click()
  await page.locator('.bm-toggle').first().waitFor()
  await page.waitForFunction((y) => Math.abs(scrollY - y) <= 1, y)
  assert.equal(await page.evaluate(() => sessionStorage.getItem('rysta:resume-target')), null)
}

describe('首页首屏', { concurrency: true }, () => {
  test('站内切换明暗主题后，字标、导航图标和标签页图标跨页保持一致', async (t) => {
    const page = await open(t, desktop, '/')
    const checkBrand = async (dark) => {
      const suffix = dark ? '-dark' : ''
      const logo = page.locator('.VPNavBarTitle .logo:visible')
      await logo.waitFor()
      assert.equal(await logo.getAttribute('src'), `/brand/rysta-mark${suffix}.svg`)
      await logo.evaluate((img) => img.decode())
      assert.equal(await page.locator('#rysta-icon').getAttribute('href'), `/brand/favicon${suffix}.svg`)
      assert.equal(await page.locator('meta[name="theme-color"]').getAttribute('content'),
        await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--r-bg-page').trim()))
      if (await page.locator('.r-home').count()) {
        assert.equal(await page.locator('.r-display').textContent(), 'Rysta')
        const initial = await page.locator('.r-initial').evaluate((el) => getComputedStyle(el).backgroundImage)
        assert.ok(initial.includes(`/brand/rysta-mark${suffix}.svg`))
      }
    }
    await checkBrand(false)
    await page.locator('.VPSwitchAppearance:visible').click()
    await checkBrand(true)
    await page.locator('.r-lab').click()
    await page.locator('.vp-doc h1').waitFor()
    await page.waitForFunction(() => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      return target && target.getBoundingClientRect().top < innerHeight
    })
    await checkBrand(true)
    await page.reload()
    await page.waitForFunction(() => window.__RST_SEARCH_READY__)
    await checkBrand(true)
    await home(page)
    await checkBrand(true)
    await page.locator('.VPSwitchAppearance:visible').click()
    await checkBrand(false)
  })

  for (const viewport of [desktop, mobile]) {
    test(`${viewport.width}px：首访直达、回访续读与阅读工具`, async (t) => {
      const page = await open(t, viewport, '/')
      const inView = async (selector) => {
        const rect = await page.locator(selector).first().boundingBox()
        assert.ok(rect && rect.y >= 0 && rect.y + rect.height <= viewport.height, `${selector} 不在首屏`)
      }
      assert.equal(await page.locator('.r-resume').count(), 0)
      assert.equal(await page.locator('.r-reading-progress').count(), 0)
      assert.equal(await page.locator('.r-selected a').count(), 3)
      assert.equal(await page.locator('.r-course').count(), 8)
      await inView('.r-hero-actions')
      await inView('.r-course')
      const course = await page.locator('.r-course').first().boundingBox()
      assert.ok(course.y <= 700, `第一门课从 ${course.y}px 开始`)
      const shortcuts = await page.locator('.r-hero-actions a').evaluateAll(links =>
        links.map(link => ({ y: link.getBoundingClientRect().top, h: link.getBoundingClientRect().height })))
      assert.equal(shortcuts.length, 3)
      assert.ok(shortcuts.every(link => link.y === shortcuts[0].y && link.h >= 44))
      await page.locator('.r-hero-actions a').first().click()
      await page.waitForURL('**/c/pta/')
      await page.locator('.pta-search input').waitFor()
      await inView('.pta-set')
      assert.equal(await page.locator('.pta-set').count(), 5)

      await page.evaluate((key) => {
        const rows = ['04', '05', '06'].map((id, i) => ({
          path: `/c/notes/ch${id}`, title: `第 ${id} 章 ${'长标题'.repeat(30)}`, label: 'C',
          percent: 0.3, scrollY: 4200, updatedAt: Date.now() - i * 1000,
          section: { index: 3, title: '4.3 循环结构' }
        }))
        localStorage.setItem(key, JSON.stringify(rows))
      }, history)
      await home(page)
      await inView('.r-resume-link')
      await inView('.r-tools')
      await inView('.r-recent a')
      assert.equal(await page.locator('.r-resume-section:visible').innerText(), '4.3 循环结构')
      assert.equal(await page.locator('.r-resume-pct:visible').innerText(), '30%')
      assert.equal(await page.locator('.r-resume-link:visible').count(), 1)
      assert.equal(await page.locator('.r-resume-link:visible').getAttribute('href'), chapter)
      const dates = await page.locator('.r-recent time').allTextContents()
      assert.equal(dates.length, 3)
      assert.deepEqual(dates, [...dates].sort().reverse())
      await page.locator('.r-resume-head button').click()
      assert.equal(await page.locator('.r-resume-link:visible').count(), 3)
      assert.ok(await page.evaluate(() => [document.documentElement, document.body].every(
        (el) => el.scrollWidth <= el.clientWidth
      )), '展开续读记录后页面不能横向溢出')
      await page.locator('.r-tools button').click()
      await page.locator('#localsearch-input').waitFor()
      await page.keyboard.press('Escape')
      await page.locator('.r-tools a').click()
      await page.waitForURL('**/bookmarks/')
      await page.getByRole('heading', { name: '我的书签', level: 1 }).waitFor()
      assert.equal((await stored(page, history)).length, 3)
    })
  }

  test('快捷入口直达课程与专题，手机菜单用 Escape 关闭并返回焦点', async (t) => {
    const page = await open(t, mobile, '/')
    const menu = page.locator('.VPNavBarHamburger')
    await menu.click()
    await page.locator('.VPNavScreen a').first().focus()
    await page.keyboard.press('Escape')
    await page.locator('.VPNavScreen').waitFor({ state: 'detached' })
    assert.ok(await menu.evaluate(el => document.activeElement === el))
    for (const path of ['/c/notes/appendix-a', '/knowledge/topics/communication-and-buffers']) {
      await page.locator(`.r-hero-actions a[href="${path}"]`).click()
      await page.locator('.vp-doc h1').waitFor()
      assert.equal(new URL(page.url()).pathname.replace(/\.html$/, ''), path)
      await page.goBack()
      await page.locator('.r-hero-actions').waitFor()
    }
  })

  test('明暗切换后刷新保持主题', async (t) => {
    const page = await open(t, desktop, '/')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const backgrounds = new Set()
    for (const dark of [false, true]) {
      await page.setViewportSize(desktop)
      if (dark) {
        await page.locator('.VPSwitchAppearance:visible').click()
        await page.reload()
        await page.waitForFunction(() => window.__RST_SEARCH_READY__)
      }
      assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark')), dark)
      backgrounds.add(await page.evaluate(() => getComputedStyle(document.body).backgroundColor))
    }
    assert.equal(backgrounds.size, 2)
  })
})

describe('C 课程导航', () => {
  test('首页全站搜索按完整题号命中，显示题集但不改正文标题', async (t) => {
    const page = await open(t, desktop, '/')
    assert.ok(!await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('localSearchIndex'))))
    await page.locator('.r-tools button').click()
    const input = page.locator('#localsearch-input')
    await input.fill('7-1')
    const first = page.locator('.VPLocalSearchBox .result').first()
    // 全站搜索索引约 10 MB，预览服务较慢时需要超过 Playwright 默认的 10 秒。
    await first.waitFor({ timeout: 45_000 })
    assert.match(await first.locator('.title.main').innerText(), /^7-1\s.*计算导论.*习题集/)
    await input.press('Enter')
    const title = page.locator('.vp-doc h1')
    await title.waitFor()
    assert.match(await title.innerText(), /^7-1\s/)
    assert.doesNotMatch(await title.innerText(), /习题集/)
    assert.equal(await page.locator('.r-doc-parent').last().getAttribute('href'), '/c/pta/')
  })

  test('章节切换重算字数，滚动进度跟随正文并在总览隐藏', async (t) => {
    const page = await open(t)
    const sidebar = page.locator('.VPSidebar')
    assert.ok(await sidebar.locator('a').count() <= 22)
    assert.equal(await sidebar.locator('a[href*="/c/pta/"]').count(), 1)
    const words = page.locator('.r-doc-words')
    const initial = await words.innerText()
    assert.equal(initial, '2.3 万字')
    const section = '43-循环结构'
    const bookmark = page.locator(`.bm-toggle[data-hash="${section}"]`)
    await bookmark.click()
    const y = await page.evaluate(id =>
      Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY - 80), section)
    assert.equal((await saveAt(page, y)).section.id, section)
    await home(page)
    await resume(page, y)
    assert.equal(await bookmark.getAttribute('aria-pressed'), 'true')
    assert.equal((await stored(page, marks)).length, 1)
    await page.keyboard.press('ArrowDown')
    await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2))
    await page.waitForFunction(() => {
      const line = document.querySelector('.r-reading-progress span')
      return Math.abs(line.getBoundingClientRect().width / innerWidth - 0.5) < 0.01
    })
    await sidebar.locator('a[href*="/c/notes/ch05"]').click()
    await page.waitForFunction(old => {
      const next = document.querySelector('.r-doc-words')?.innerText
      return next && next !== old && document.querySelector('.r-reading-progress span').getBoundingClientRect().width < 1
    }, initial)
    const changed = await words.innerText()
    assert.equal(changed, '1.6 万字')
    await page.reload()
    assert.equal(await words.innerText(), changed)
    assert.equal(await page.locator('.r-doc-parent').getAttribute('href'), '/c/')
    await sidebar.locator('a[href="/c/pta/"]').click()
    await page.locator('.pta-search').waitFor()
    assert.equal(await words.count(), 0)
    assert.equal(await page.locator('.r-reading-progress').count(), 0)
    assert.equal((await stored(page, marks)).length, 1)
    await page.locator('.r-doc-parent').click()
    await page.waitForURL('**/c/')
  })

  for (const viewport of [desktop, mobile]) {
    test(`${viewport.width}px：题号检索、前后题、抽屉和浏览器后退`, async (t) => {
      const page = await open(t, viewport, '/c/pta/')
      const input = page.getByRole('searchbox', { name: '搜索 PTA 题解' })
      await input.fill('不存在的题目')
      assert.equal(await page.locator('.pta-count').innerText(), '找到 0 道题')
      await input.fill('7-1')
      const first = page.locator('.pta-result').first()
      assert.match(await first.innerText(), /^7-1\s/)
      assert.match(await first.locator('.pta-source').innerText(), /计算导论.*习题集.*编程题/)
      assert.ok(await page.locator('.pta-result strong').filter({ hasText: /^7-10\s/ }).count())
      await input.press('Enter')
      await page.locator('.vp-doc h1').filter({ hasText: /^7-1\s/ }).waitFor()
      const sidebar = page.locator('.VPSidebar')
      const menu = page.locator('.VPLocalNav .menu')
      const bookmark = page.locator('.bm-toggle').first()
      await bookmark.click()
      assert.equal(await bookmark.getAttribute('aria-pressed'), 'true')
      if (viewport === mobile) {
        await menu.click()
        await page.locator('.VPSidebar.open').waitFor()
        await page.keyboard.press('Escape')
        await page.locator('.VPSidebar.open').waitFor({ state: 'detached' })
        assert.ok(await menu.evaluate(el => el === document.activeElement))
        await menu.click()
      }
      const active = sidebar.locator('.is-active > .item a')
      await active.waitFor()
      assert.match(await active.innerText(), /^7-1\s/)
      assert.equal(await sidebar.locator('a').count(), 5)
      const next = sidebar.locator('a').filter({ hasText: /^7-2\s/ })
      await page.keyboard.press('Tab')
      await next.focus()
      assert.ok(await next.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) >= 2))
      await page.keyboard.press('Enter')
      await page.locator('.vp-doc h1').filter({ hasText: /^7-2\s/ }).waitFor()
      assert.equal(await sidebar.locator('a').count(), 6)
      assert.equal(await page.locator('.VPSidebar.open').count(), 0)
      assert.match(await page.locator('.pager-link.prev .title').innerText(), /^7-1\s/)
      assert.match(await page.locator('.pager-link.next .title').innerText(), /^7-3\s/)
      assert.equal((await stored(page, history))[0].label, 'PTA 题解')
      await page.goBack()
      await page.locator('.vp-doc h1').filter({ hasText: /^7-1\s/ }).waitFor()
      assert.equal(await bookmark.getAttribute('aria-pressed'), 'true')
      assert.equal((await stored(page, marks)).length, 1)
      await page.goBack()
      await input.waitFor()
      assert.equal(await input.inputValue(), '7-1')
      await input.fill('')
      await page.locator('.pta-set').nth(1).locator('.pta-groups a').nth(1).click()
      await page.waitForFunction(() => {
        const title = document.getElementById(decodeURIComponent(location.hash.slice(1)))
        return title?.innerText.includes('编程题') && title.getBoundingClientRect().top < innerHeight
      })
      assert.equal(await sidebar.locator('a').count(), 5)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    })
  }
})

describe('阅读回归', { concurrency: true }, () => {
  test('加入今日携带文章和小节，切页后更新链接且不混入标题或书签', async (t) => {
    const page = await open(t, desktop, `${chapter}.html?from=test#41-顺序结构`)
    const heading = page.locator('h2[id="43-循环结构"]')
    const link = heading.getByRole('link', { name: /加入今日/ })
    assert.equal(await link.count(), 1)
    const target = new URL(await link.getAttribute('href'))
    assert.equal(target.origin, 'https://rysta-terminal.pages.dev')
    assert.equal(target.search, '')
    assert.match(target.hash, /^#study\?/)
    const params = new URLSearchParams(target.hash.slice(7))
    assert.equal(params.get('source'), encodeURI(`https://rysta.pages.dev${chapter}#43-循环结构`))
    assert.equal(params.get('title'), '第四章 运行控制与数组 · 4.3 循环结构')
    assert.doesNotMatch(await heading.textContent(), /加入今日/)
    assert.equal(await heading.locator('.header-anchor').getAttribute('href'), '#43-循环结构')
    await heading.locator('.bm-toggle').click()
    assert.equal((await stored(page, marks))[0].section, '4.3 循环结构')
    await page.context().route('https://rysta-terminal.pages.dev/**', route => route.fulfill({ body: '终端' }))
    const [popup] = await Promise.all([page.waitForEvent('popup'), link.press('Enter')])
    assert.equal(popup.url(), target.href)
    assert.equal(await popup.evaluate(() => window.opener === null && !document.referrer), true)
    await popup.close()
    await page.locator('.VPSidebar a[href*="/c/notes/ch05"]').first().click()
    const section = page.locator('.vp-doc h3[id="511-为什么要用函数"] .r-study-link')
    await section.waitFor()
    assert.equal(new URLSearchParams(new URL(await section.getAttribute('href')).hash.slice(7)).get('source'),
      encodeURI('https://rysta.pages.dev/c/notes/ch05#511-为什么要用函数'))
    await page.locator('.VPSidebar a[href="/c/pta/"]').click()
    await page.locator('.pta-search').waitFor()
    assert.equal(await page.locator('.r-study-link').count(), 0)
  })

  for (const viewport of [desktop, mobile]) {
    test(`${viewport.width}px：直达、同页续读、书签往返、刷新、主动滚动`, async (t) => {
      const page = await open(t, viewport)
      const button = page.locator('.bm-toggle[data-hash="43-循环结构"]')
      await page.evaluate(() => { window.sameTabVisit = true })
      await button.click()
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      await saveAt(page, 5800)
      await home(page)
      await resume(page, 5800)
      await page.waitForTimeout(2200)
      assert.equal(await page.evaluate(() => scrollY), 5800)
      assert.equal(await page.evaluate(() => window.sameTabVisit), true)
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      assert.equal((await stored(page, marks)).length, 1)
      assert.equal((await stored(page, history))[0].scrollY, 5800)

      if (viewport === mobile) await page.locator('.VPNavBarHamburger').click()
      await page.locator('.VPNav a[href="/bookmarks/"]:visible').first().click()
      await page.locator('.bm-row-link').click()
      await button.waitFor()
      assert.equal(decodeURIComponent(new URL(page.url()).hash), '#43-循环结构')
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      await page.reload()
      await button.waitFor()
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      await button.click()
      assert.deepEqual(await stored(page, marks), [])
      assert.deepEqual((await stored(page, history)).map((entry) => entry.path), [chapter])

      await saveAt(page, 6500)
      await home(page)
      await page.reload()
      await resume(page, 6500)
      assert.equal(await button.getAttribute('aria-pressed'), 'false')
      await page.mouse.move(viewport.width / 2, 360)
      await page.mouse.wheel(0, 480)
      await page.waitForFunction(() => scrollY > 6600)
      // 等最后一次补定位的时间过去，确认读者没有被拉回 6500。
      await page.waitForTimeout(2200)
      const y = await page.evaluate(() => scrollY)
      assert.ok(y > 6600)
      assert.equal((await stored(page, history))[0].scrollY, y)
    })
  }

  test('换宽度按小节恢复，快速切换章节时旧任务不再滚动', async (t) => {
    const page = await open(t)
    const y = await page.evaluate(() => Math.round(document.getElementById('43-循环结构').getBoundingClientRect().top - 60))
    const { section } = await saveAt(page, y)
    assert.equal(section.id, '43-循环结构')
    await home(page)
    await page.setViewportSize(mobile)
    await page.locator('.r-resume-link').click()
    await page.waitForFunction(({ id, offset }) => {
      const h = document.getElementById(id)
      return h && Math.abs(120 - h.getBoundingClientRect().top - offset) <= 1
    }, section)
    assert.notEqual(await page.evaluate(() => scrollY), y)
    // 用站内路由切页，不触发指针事件，专门测试路由清理。
    await page.locator('a[href*="/c/notes/ch05"]').first().evaluate((link) => link.click())
    await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))[0].path === '/c/notes/ch05', history)
    await saveAt(page, 3200)
    await page.waitForTimeout(2200)
    assert.equal(await page.evaluate(() => scrollY), 3200)
    assert.deepEqual((await stored(page, history)).map((e) => e.scrollY), [3200, y])
  })

  test('旧记录先按路径和锚点去重再限量；无小节信息的进度按像素恢复', async (t) => {
    const page = await open(t, desktop, '/')
    const dir = '/c/pta/数据结构实验指导C语言版/'
    await page.evaluate(({ marks, history, dir, chapter }) => {
      const row = { page: '题集', section: '函数题', label: 'C', hash: '函数题' }
      localStorage.setItem(marks, JSON.stringify([
        { ...row, path: dir, at: 1 },
        { ...row, path: encodeURI(dir + 'index.html'), hash: encodeURIComponent(row.hash), at: 3 },
        { ...row, path: dir.slice(0, -1), at: 2 }
      ]))
      const old = { title: '第四章', label: 'C', percent: 0.1, scrollY: 4200 }
      localStorage.setItem(history, JSON.stringify([
        { ...old, path: '/assets/code.js', updatedAt: 9 },
        { ...old, path: '/learn/notes.pdf?version=2#page=3', updatedAt: 8 },
        { ...old, path: '/bookmarks/index.html', updatedAt: 7 },
        { ...old, path: '/learn/', updatedAt: 6 },
        { ...old, path: chapter, updatedAt: 1, scrollY: 0 },
        { ...old, path: chapter + '.html', updatedAt: 5 }
      ]))
    }, { marks, history, dir, chapter })
    await page.goto(base + '/bookmarks/')
    await page.locator('.bm-row-link').waitFor()
    assert.deepEqual((await stored(page, marks)).map((e) => [e.path, e.hash, e.at]), [[dir, '函数题', 3]])
    await page.locator('.bm-row-drop').click()
    assert.deepEqual(await stored(page, marks), [])
    await home(page)
    assert.equal((await stored(page, history)).length, 1)
    await resume(page, 4200)
  })
})
