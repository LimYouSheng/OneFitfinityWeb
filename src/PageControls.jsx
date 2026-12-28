import { useEffect, useRef, useState } from 'react'

export function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 200)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('pageshow', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('pageshow', update)
    }
  }, [])

  function goUp() {
    document.getElementById('main').focus({ preventScroll: true })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }

  return <button className="back-top" aria-label="Back to top" hidden={!visible} onClick={goUp}>
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path d="m5 15 7-7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </button>
}

export function SitePointer() {
  const dot = useRef(null)
  useEffect(() => {
    const pointer = dot.current
    const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)')
    const hide = () => { pointer.hidden = true }
    // Move the circle directly, without a React render or a trailing animation.
    function move(event) {
      if (!fine.matches || event.pointerType !== 'mouse' || event.target === document.documentElement) {
        hide()
        return
      }
      pointer.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)'
      if (pointer.hidden) pointer.hidden = false
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('blur', hide)
    fine.addEventListener('change', hide)
    return () => {
      document.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('blur', hide)
      fine.removeEventListener('change', hide)
    }
  }, [])
  return <span ref={dot} className="site-pointer" hidden aria-hidden="true" />
}
