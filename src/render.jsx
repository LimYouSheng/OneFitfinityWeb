import { renderToString } from 'react-dom/server'
import App from './App'
export { pages, titleFor, url } from './site'
export function render(route, trainer) {
  return renderToString(<App route={route} trainerId={trainer?.id} initialTrainer={trainer} />)
}
