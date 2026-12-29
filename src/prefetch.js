// Only warm public reading pages. The browser decides whether to use the hint.
export function destination(href, current, base) {
  const target = new URL(href, current)
  if (target.origin !== current.origin || !target.pathname.startsWith(base) ||
      target.pathname === current.pathname || target.search || target.username || target.password) return
  const route = target.pathname.slice(base.length)
  if (!/^(?:about\/|membership\/|trainers\/(?:[a-z-]+\/)?)?$/.test(route)) return
  return target.pathname
}

export function enablePrefetch(base) {
  if (!document.createElement('link').relList.supports?.('prefetch')) return
  const warmed = new Set()
  let pending
  let timer

  function cancel() {
    clearTimeout(timer)
    pending = null
  }

  function intent(event) {
    if (event.type === 'pointerover' && (event.pointerType !== 'mouse' || event.buttons)) return
    const link = event.target.closest('a[href]')
    if (!link || pending === link || link.target || link.hasAttribute('download')) return
    if (event.type === 'focusin' && !link.matches(':focus-visible')) return
    cancel()
    const path = destination(link.href, location, base)
    if (!path || warmed.has(path) || warmed.size >= 3) return
    pending = link
    timer = setTimeout(() => {
      pending = null
      const connection = navigator.connection
      if (!link.isConnected || document.hidden || document.readyState !== 'complete' ||
          !navigator.onLine || connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType)) return
      const hint = document.createElement('link')
      hint.rel = 'prefetch'
      hint.href = path
      warmed.add(path)
      document.head.append(hint)
    }, 100)
  }

  function leave(event) {
    if (pending?.contains(event.target) && !pending.contains(event.relatedTarget)) cancel()
  }

  document.addEventListener('pointerover', intent)
  document.addEventListener('pointerout', leave)
  document.addEventListener('focusin', intent)
  document.addEventListener('focusout', leave)
  document.addEventListener('visibilitychange', cancel)
  window.addEventListener('pagehide', cancel)
}
