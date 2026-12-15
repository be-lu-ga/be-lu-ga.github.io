import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import './tokens.css'
import './style.css'
import './stm32.css'
import './foundation.css'
import './learn.css'
import Layout from './Layout.vue'
import QuizBank from './components/QuizBank.vue'
import StickScene from './components/StickScene.vue'

// 在默认主题上叠加样式与全局页脚（Layout.vue）
export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    // STM32 教程正文里的两个自定义组件（来自上游仓库，CC BY 4.0）
    app.component('QuizBank', QuizBank)
    app.component('StickScene', StickScene)

    if (typeof window === 'undefined') return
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
    onMounted(() => {
      enhanceStm32Tables()
      // 水合完成后补发一次搜索点击，接住 transformHead 里提前记下的 Ctrl+K /
      // 搜索按钮点击；正常水合后的操作仍由 VitePress 自己的监听处理。
      ;(window as any).__RST_SEARCH_READY__ = true
      if ((window as any).__RST_SEARCH_PENDING__) {
        ;(window as any).__RST_SEARCH_PENDING__ = false
        document.querySelector<HTMLButtonElement>('#local-search button')?.click()
      }
    })
    watch(() => route.path, () => nextTick(enhanceStm32Tables), { flush: 'post' })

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
