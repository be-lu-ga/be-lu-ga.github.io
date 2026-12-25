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
    await page.locator('.r-hero-actions a').nth(1).click()
    await page.locator('.vp-doc h1').waitFor()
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
      assert.equal(await page.locator('.r-selected a').count(), 3)
      assert.equal(await page.locator('.r-course').count(), 8)
      await inView('.r-hero-actions')
      await inView('.r-pick')
      await page.locator('.r-hero-actions a').first().click()
      await page.waitForFunction(() => {
        const heading = document.getElementById(decodeURIComponent(location.hash.slice(1)))
        return heading?.textContent.includes('PTA') && heading.getBoundingClientRect().top < innerHeight
      })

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
      assert.equal((await stored(page, history)).length, 3)
    })
  }
})

describe('阅读回归', { concurrency: true }, () => {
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
