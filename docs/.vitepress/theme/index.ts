import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import './tokens.css'
import './style.css'
import './stm32.css'
import './foundation.css'
import './learn.css'
import './reading.css'
import './home.css'
// 皮肤层：必须在所有基础样式之后引入，才压得住 VitePress 自带的 --vp-c-* 色阶
import './custom.css'
import 'katex/dist/katex.min.css'
import './article.css'
import { enhanceArticle } from './article.js'
import Layout from './Layout.vue'
import QuizBank from './components/QuizBank.vue'
import StickScene from './components/StickScene.vue'
import ResumeCard from './components/ResumeCard.vue'
import {
  isResumeCandidate,
  rememberPage,
  resumeLabel,
  saveScroll,
  takeResumeTarget,
  type ResumeEntry
} from './resume'
import { documentPath } from './page-path'
import { onBookmarksChanged } from './bookmarks'
import { mountBookmarkButtons, mountStudyLinks, syncBookmarkButtons } from './bookmark-buttons'
import { renderMermaid } from './mermaid'
import { installMathCopy } from './math-copy'

// VitePress 切页会重新合并 head，重新读取当前标签以免更新到已移除的节点。
function syncBrandTheme() {
  const root = document.documentElement
  const icon = root.classList.contains('dark') ? '/brand/favicon-dark.svg' : '/brand/favicon.svg'
  const link = document.getElementById('rysta-icon')
  if (link && link.getAttribute('href') !== icon) link.setAttribute('href', icon)
  const background = getComputedStyle(root).getPropertyValue('--r-bg-page').trim()
  if (background) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
}

// 在默认主题上叠加样式与全局页脚（Layout.vue）
export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    // STM32 教程正文里的两个自定义组件（来自上游仓库，CC BY 4.0）
    app.component('QuizBank', QuizBank)
    app.component('StickScene', StickScene)
    app.component('ResumeCard', ResumeCard)

    if (typeof window === 'undefined') return

    // 点击公式复制 LaTeX 源码（跨页导航后继续生效）
    installMathCopy()

    // 主题切换过渡：只切主题的那一小段时间给 html 挂 .is-theme-switching，
    // 让颜色变化平滑过渡（custom.css 第 7 节）。平时不常驻全局 transition，
    // 免得覆盖组件自己的 hover/展开动画、也省掉持续的合成开销。
    let themeTimer: number | undefined
    let lastDark = document.documentElement.classList.contains('dark')
    const themeObserver = new MutationObserver(() => {
      const dark = document.documentElement.classList.contains('dark')
      if (dark === lastDark) return
      lastDark = dark
      syncBrandTheme()
      document.documentElement.classList.add('is-theme-switching')
      if (themeTimer !== undefined) window.clearTimeout(themeTimer)
      themeTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('is-theme-switching')
      }, 320)
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    // docs/public 里的静态页（原版 HTML、专题页、PDF）不在 SPA 路由表里，但侧栏 / 导航 / 正文里都有它们的链接。
    // VitePress 路由会拦截站内 <a> 做软跳转，结果落到 404；它的 click 处理器会放过带 target 属性的链接
    // （vitepress/dist/client/app/router.js: link.hasAttribute('target')）。
    // 这里在捕获阶段先给没有显式 target 的这类链接打上 target="_self"，交给浏览器整页跳转；
    // 已声明 target（如 PDF 资料卡的 _blank）的链接保持作者意图，由浏览器在新标签页打开。
    window.addEventListener('click', (e) => {
      const a = e.target instanceof Element ? e.target.closest('a') : null
      if (a && !a.hasAttribute('target') && /^\/.*\.(html|pdf)(#|$)/.test(a.getAttribute('href') ?? '')) a.setAttribute('target', '_self')
    }, true)
  },
  setup() {
    const route = useRoute()
    if (typeof window === 'undefined') return

    // 宽参考表做成可聚焦区域：键盘读者的滚动能力与触屏读者一致。
    const enhanceStm32Tables = () => {
      document.querySelectorAll<HTMLElement>('.stm32 .reference-index .table-scroll').forEach((table) => {
        table.tabIndex = 0
        table.setAttribute('role', 'region')
        if (!table.getAttribute('aria-label')) {
          const heading = table.previousElementSibling
          const label = heading?.matches('h2,h3,h4,h5,h6') ? heading.textContent?.replace(/#$/, '').trim() : ''
          table.setAttribute('aria-label', `${label ? `${label}：` : ''}参考表，可横向滚动`)
        }
      })
    }

    const readingLine = 120
    let activePath = ''
    let scrollTimer: number | undefined
    let cancelRestore: (() => void) | undefined

    // 路由先回顶，随后字体、图片还可能改变排版。每次按新布局重新定位，
    // 用户接管滚动或离开本页时，一并取消剩余重试和监听器。
    const restoreResumePosition = (entry: ResumeEntry) => {
      if (entry.scrollY <= 0) return
      const { section } = entry
      const apply = () => {
        const heading = section?.id && document.getElementById(section.id)
        const top = heading && typeof section?.offset === 'number'
          ? window.scrollY + heading.getBoundingClientRect().top + section.offset - readingLine
          : entry.scrollY
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        window.scrollTo({ top: Math.max(0, Math.min(top, max)), behavior: 'instant' })
      }
      const listeners = new AbortController()
      const frame = requestAnimationFrame(apply)
      const timers = [200, 420, 760, 1200].map((delay) => window.setTimeout(apply, delay))
      const cancel = () => {
        cancelAnimationFrame(frame)
        timers.forEach((timer) => window.clearTimeout(timer))
        listeners.abort()
        cancelRestore = undefined
      }
      cancelRestore = cancel
      timers.push(window.setTimeout(() => {
        apply()
        cancel()
      }, 2000))
      for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        window.addEventListener(event, cancel, { signal: listeners.signal, passive: true })
      }
    }

    const recordCurrentPage = () => {
      const path = documentPath(route.path)
      const target = takeResumeTarget()
      if (!isResumeCandidate(path) || route.data.isNotFound || route.data.frontmatter.type === 'index') return
      activePath = path
      const heading = document.querySelector<HTMLHeadingElement>('.vp-doc h1')
      // 标题里可能带零宽空格（VitePress 的 h1 尾部就有），清掉省得卡片里出现透明字符
      const title =
        heading?.textContent?.replace(/[\u200b-\u200d\ufeff]/g, '').replace(/#$/, '').trim() ||
        document.title.split(' | ')[0] ||
        ''
      const entry = rememberPage(path, title, resumeLabel(path))
      mountStudyLinks(path, title)
      if (target === path) restoreResumePosition(entry)
    }

    // 小节定位用稳定的 id，序号和标题只供卡片显示。
    const readSection = (): ResumeEntry['section'] => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('.vp-doc h2, .vp-doc h3')
      )
      if (nodes.length === 0) return undefined
      let index = -1
      let offset = 0
      for (let i = 0; i < nodes.length; i += 1) {
        const top = nodes[i].getBoundingClientRect().top
        if (top > readingLine) break
        index = i
        offset = readingLine - top
      }
      if (index < 0) return undefined
      const title = (nodes[index].textContent || '')
        .replace(/[\u200b-\u200d\ufeff]/g, '')
        .replace(/#$/, '')
        .trim()
      if (!title) return undefined
      return { index: index + 1, title, id: nodes[index].id, offset }
    }

    const saveCurrentScroll = () => {
      if (!activePath || cancelRestore) return
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const y = window.scrollY
      // 手机站名不固定。点击它时地址已变、正文还没换，导航引起的回顶不属于旧文章。
      if (y === 0 && documentPath(location.pathname) !== activePath) return
      saveScroll(activePath, max > 0 ? Math.min(1, y / max) : 0, y, readSection())
    }
    // 同步监听在旧正文被替换之前执行；即使下一站是首页也必须结束本次访问。
    watch(() => route.path, () => {
      if (scrollTimer !== undefined) {
        window.clearTimeout(scrollTimer)
        scrollTimer = undefined
        saveCurrentScroll()
      }
      cancelRestore?.()
      activePath = ''
    }, { flush: 'sync' })
    window.addEventListener(
      'scroll',
      () => {
        if (!activePath || cancelRestore || scrollTimer !== undefined) return
        scrollTimer = window.setTimeout(() => {
          scrollTimer = undefined
          saveCurrentScroll()
        }, 250)
      },
      { passive: true }
    )
    // 手机上切走 app 不会再触发 scroll，切后台时补存一次。
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveCurrentScroll()
    })

    onMounted(() => {
      syncBrandTheme()
      enhanceArticle(document)
      enhanceStm32Tables()
      mountBookmarkButtons()
      // 收藏状态只存本地：按钮改动、其它标签页改动后统一重画
      onBookmarksChanged(syncBookmarkButtons)
      recordCurrentPage()
      // ```mermaid 代码块 → SVG（按需动态加载 mermaid；没有图解的页面不会加载）
      void renderMermaid()
      // 水合完成后补发一次搜索点击，接住 transformHead 里提前记下的 Ctrl+K /
      // 搜索按钮点击；正常水合后的操作仍由 VitePress 自己的监听处理。
      ;(window as any).__RST_SEARCH_READY__ = true
      if ((window as any).__RST_SEARCH_PENDING__) {
        ;(window as any).__RST_SEARCH_PENDING__ = false
        document.querySelector<HTMLButtonElement>('#local-search button')?.click()
      }
    })
    watch(
      () => route.path,
      () =>
        nextTick(() => {
          syncBrandTheme()
          enhanceArticle(document)
          enhanceStm32Tables()
          mountBookmarkButtons()
          recordCurrentPage()
          void renderMermaid()
        }),
      { flush: 'post' }
    )

    // 打印时展开所有折叠块；PDF/EPUB 管线同样这么做，读者不会拿到被截断的答案。
    let printDetailsState: Map<HTMLDetailsElement, boolean> | null = null
    window.addEventListener('beforeprint', () => {
      if (printDetailsState) return
      printDetailsState = new Map()
      document.querySelectorAll<HTMLDetailsElement>('details').forEach((item) => {
        printDetailsState?.set(item, item.open)
        item.open = true
      })
    })
    window.addEventListener('afterprint', () => {
      if (!printDetailsState) return
      printDetailsState.forEach((open, item) => {
        item.open = open
      })
      printDetailsState = null
    })
  }
} satisfies Theme
