// Lightweight pathname + hash route resolver for '/', '/download', and '/stats'.

/**
 * Resolve the active top-level route (`'home' | 'download' | 'stats'`) from pathname and hash.
 * Example: `resolvePageRoute('/download', '')` -> `'download'`.
 */
export function resolvePageRoute(pathname = '/', hash = '') {
  const cleanPath = String(pathname || '/').replace(/\/+$/, '') || '/'
  const cleanHash = String(hash || '').replace(/^#/, '')
  if (cleanPath === '/download' || cleanPath === '/downloads' || cleanHash.startsWith('/download')) {
    return 'download'
  }
  if (cleanPath === '/stats' || cleanHash.startsWith('/stats')) {
    return 'stats'
  }
  return 'home'
}

/**
 * Navigate inside the SPA using `history.pushState` and notify active route listeners.
 * Example: `navigateTo('/download?os=linux')`.
 */
export function navigateTo(href) {
  if (typeof window === 'undefined') return
  window.history.pushState({}, '', href)
  window.dispatchEvent(new PopStateEvent('popstate'))
  if (!href.includes('#')) {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

/**
 * Intercept plain left-clicks on internal SPA links (`/download`, `/stats`, `/`) for zero-reload transitions.
 */
export function handleSpaLinkClick(event, href) {
  if (!isPlainLeftClick(event) || !href) return
  if (href.startsWith('/download') || href.startsWith('/stats')) {
    event.preventDefault()
    navigateTo(href)
    return
  }
  if (href.startsWith('/#') && window.location.pathname !== '/') {
    event.preventDefault()
    navigateTo(href)
    scrollToHashAnchor(href.slice(1))
  }
}

function isPlainLeftClick(event) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

function scrollToHashAnchor(hash) {
  window.requestAnimationFrame(() => {
    const id = hash.replace(/^#/, '')
    if (!id || id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  })
}
