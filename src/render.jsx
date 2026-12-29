import { renderToString } from 'react-dom/server'
import App from './App'
export { address, gymTel, instagram, mapLink, pages, profileTitle, titleFor, url } from './site'
export function render(route, initialRows) {
  return renderToString(<App route={route} initialRows={initialRows} />)
}
