// React calls this ref once per mounted element. Content is visible by default,
// including during server rendering and when the browser has no observer.
let observer

function enter(entries) {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue
    observer.unobserve(target)
    target.dataset.reveal = 'entered'
  }
}

export function reveal(node) {
  if (!node || !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      node.getBoundingClientRect().top < window.innerHeight) return

  observer ??= new IntersectionObserver(enter)
  node.dataset.reveal = 'waiting'
  observer.observe(node)
  return () => {
    observer.unobserve(node)
    delete node.dataset.reveal
  }
}
