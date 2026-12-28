import { createRoot, hydrateRoot } from 'react-dom/client'
import { base, pages, titleFor } from './site'
import App from './App'
import './style.css'

const root = document.getElementById('root')
if (root.hasAttribute('data-route')) {
  const trainer = JSON.parse(document.getElementById('trainer-data')?.textContent ?? 'null')
  hydrateRoot(root, <App route={root.dataset.route} trainerId={trainer?.id} initialTrainer={trainer} />)
} else {
  const path = window.location.pathname.slice(base.length).replace(/\/$/, '')
  const trainerId = /^trainers\/([a-z-]+)$/.exec(path)?.[1]
  const route = trainerId ? 'trainer' : Object.hasOwn(pages, path) && path !== 'trainer' ? path : '404'
  document.title = titleFor(route)
  createRoot(root).render(<App route={route} trainerId={trainerId} />)
}
