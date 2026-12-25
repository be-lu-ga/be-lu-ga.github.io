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
import Layout from './Layout.vue'
import QuizBank from './components/QuizBank.vue'
import StickScene from './components/StickScene.vue'
import ResumeCard from './components/ResumeCard.vue'
import {
  isResumeCandidate,
  readResume,
  rememberPage,
  resumeLabel,
  saveScroll,
  takeResumeTarget
} from './resume'
import { onBookmarksChanged } from './bookmarks'
import { mountBookmarkButtons, syncBookmarkButtons } from './bookmark-buttons'
import { renderMermaid } from './mermaid'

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

    // 主题切换过渡：只切主题的那一小段时间给 html 挂 .is-theme-switching，
    // 让颜色变化平滑过渡（custom.css 第 7 节）。平时不常驻全局 transition，
    // 免得覆盖组件自己的 hover/展开动画、也省掉持续的合成开销。
    let themeTimer: number | undefined
    let lastDark = document.documentElement.classList.contains('dark')
    const themeObserver = new MutationObserver(() => {
      const dark = document.documentElement.classList.contains('dark')
      if (dark === lastDark) return
      lastDark = dark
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

    // 「接着上次读」：每个正文页登记一次（标题 + 栏目），滚动时更新进度。
    // 点首页卡片进来时，按 sessionStorage 里的目标把页面滚回上次位置；
    // 布局会被图片/字体撑高，所以重试几次直到能滚到目标高度。
    // 路由切完 VitePress 会把滚动重置回顶部，图片和字体又把页高撑开，
    // 所以按递增延迟补落几次（每次都按当时页高重算）。用户一自己滚就停手，
    // 恢复期间也不记账，免得把中间位置写回存储。
    let restoring = false
    const restoreResumePosition = (path: string) => {
      if (takeResumeTarget() !== path) return
      const entry = readResume().find((item) => item.path === path)
      if (!entry || entry.scrollY <= 0) return
      restoring = true
      let cancelled = false
      const cancel = () => {
        cancelled = true
        restoring = false
      }
      const apply = () => {
        if (cancelled) return
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        window.scrollTo({ top: Math.min(entry.scrollY, max), behavior: 'auto' })
      }
      const delays = [80, 200, 420, 760, 1200, 1800]
      delays.forEach((delay) => window.setTimeout(apply, delay))
      window.setTimeout(() => {
        apply()
        restoring = false
      }, 2000)
      window.addEventListener('wheel', cancel, { once: true, passive: true })
      window.addEventListener('touchstart', cancel, { once: true, passive: true })
      window.addEventListener('keydown', cancel, { once: true })
    }

    const recordCurrentPage = () => {
      const path = route.path
      if (!isResumeCandidate(path)) return
      const heading = document.querySelector<HTMLHeadingElement>('.vp-doc h1')
      // 标题里可能带零宽空格（VitePress 的 h1 尾部就有），清掉省得卡片里出现透明字符
      const title =
        heading?.textContent?.replace(/[\u200b-\u200d\ufeff]/g, '').replace(/#$/, '').trim() ||
        document.title.split(' | ')[0] ||
        ''
      rememberPage(path, title, resumeLabel(path))
      restoreResumePosition(path)
    }

    // 硬加载时 SSR 先出内容，router 要等水合完成才把 route.path 落到真实路径；
    // 在那之前它是 '/'（会被当成首页跳过）。导航数据很大时这一步可能要几秒，
    // 所以首屏用「每页只登记一次 + 最多等 15 秒」的轮询兜底，之后的切页由 watch 接住。
    let recordedFor = ''
    const recordOnce = (): boolean => {
      const path = route.path
      if (!isResumeCandidate(path)) return false
      if (recordedFor === path) return true
      recordedFor = path
      recordCurrentPage()
      return true
    }
    const recordWhenRouted = () => {
      let tries = 0
      const tick = () => {
        if (recordOnce()) return
        tries += 1
        if (tries < 300) window.setTimeout(tick, 50)
      }
      tick()
    }

    // 「上次停在第几节」：取视口上方 120px 处最近的一级小标题（h2/h3），
    // 序号按该页标题的先后顺序数，正文没有小标题时就不写这个字段。
    const readSection = (): { index: number; title: string } | undefined => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('.vp-doc h2, .vp-doc h3')
      )
      if (nodes.length === 0) return undefined
      const line = window.scrollY + 120
      let index = -1
      for (let i = 0; i < nodes.length; i += 1) {
        const top = nodes[i].getBoundingClientRect().top + window.scrollY
        if (top <= line) index = i
      }
      if (index < 0) return undefined
      const title = (nodes[index].textContent || '')
        .replace(/[\u200b-\u200d\ufeff]/g, '')
        .replace(/#$/, '')
        .trim()
      if (!title) return undefined
      return { index: index + 1, title }
    }

    const saveCurrentScroll = () => {
      if (restoring) return
      const path = route.path
      if (!isResumeCandidate(path)) return
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const y = window.scrollY
      saveScroll(path, max > 0 ? Math.min(1, y / max) : 0, y, readSection())
    }
    let scrollTimer: number | undefined
    window.addEventListener(
      'scroll',
      () => {
        if (scrollTimer !== undefined) return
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
      enhanceStm32Tables()
      mountBookmarkButtons()
      // 收藏状态只存本地：按钮改动、其它标签页改动后统一重画
      onBookmarksChanged(syncBookmarkButtons)
      recordWhenRouted()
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
          enhanceStm32Tables()
          mountBookmarkButtons()
          recordOnce()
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
