import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './style.css'

// 只在默认主题上叠加少量样式（见 style.css）；要改布局/组件时在这里 extends
export default {
  extends: DefaultTheme,
  enhanceApp() {
    if (typeof window === 'undefined') return
    // docs/public 里的静态页（原版 HTML、专题页、PDF）不在 SPA 路由表里，但侧栏 / 导航 / 正文里都有它们的链接。
    // VitePress 路由会拦截站内 <a> 做软跳转，结果落到 404；它的 click 处理器会放过带 target 属性的链接
    // （vitepress/dist/client/app/router.js: link.hasAttribute('target')）。
    // 这里在捕获阶段先给这类链接打上 target="_self"，交给浏览器整页跳转。
    window.addEventListener('click', (e) => {
      const a = e.target instanceof Element ? e.target.closest('a') : null
      if (a && /^\/.*\.(html|pdf)(#|$)/.test(a.getAttribute('href') ?? '')) a.setAttribute('target', '_self')
    }, true)
  }
} satisfies Theme
