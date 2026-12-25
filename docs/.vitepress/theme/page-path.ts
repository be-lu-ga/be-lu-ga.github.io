declare const __RYSTA_INDEX_ROUTES__: string[]
declare const __RYSTA_PUBLIC_HTML__: string[]

const directories = new Set(__RYSTA_INDEX_ROUTES__)
const staticHtml = new Set(__RYSTA_PUBLIC_HTML__)

/** 只用于本地阅读记录。非文档返回 null，不改站点路由或附件链接。 */
export function documentRoute(raw: string): string | null {
  let path = raw.split(/[?#]/, 1)[0]
  try {
    path = decodeURI(path)
  } catch {
    return null
  }
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/assets/')) return null
  // 题号也会含点，例如「2025-4.3 三角形类型判断」。
  if (path.endsWith('.html') ? staticHtml.has(path) : /\.[a-z][a-z0-9]*$/i.test(path)) return null
  const stem = path.replace(/\/+$/, '').replace(/\.html$/, '').replace(/\/index$/, '')
  return directories.has(stem + '/') ? stem + '/' : stem || '/'
}

export function documentPath(raw: string): string {
  return documentRoute(raw) ?? raw
}

export function sectionId(hash: string): string {
  const id = hash.replace(/^#/, '')
  try {
    return decodeURIComponent(id)
  } catch {
    return id
  }
}
