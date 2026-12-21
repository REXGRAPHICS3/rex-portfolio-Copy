import { useEffect } from 'react'

const SITE_URL = typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : window.location.origin

function setMeta(selector, attr, key, content) {
  if (content === undefined || content === null) return
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/**
 * Updates <title> and social-sharing tags for the current page.
 * Note: WhatsApp/LinkedIn crawlers read the static tags in index.html (they do not run JavaScript),
 * so keep the main site title/description there in sync with your branding.
 */
export function useSeo({ title, description, image, path = '/', noindex = false } = {}) {
  useEffect(() => {
    if (title) document.title = title
    const url = `${SITE_URL}${path}`
    const img = image ? (image.startsWith('http') ? image : `${SITE_URL}${image}`) : undefined
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', url)
    setMeta('meta[property="og:image"]', 'property', 'og:image', img)
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', img)
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    const canonical = document.head.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', url)
  }, [title, description, image, path, noindex])
}
