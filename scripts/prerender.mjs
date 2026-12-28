import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pages, titleFor, render, url } from '../.render/render.js'

const template = await readFile('dist/index.html', 'utf8')
const trainers = JSON.parse(await readFile('dist/content/trainers.json', 'utf8'))
const origin = new URL(process.env.SITE_ORIGIN || 'https://limyousheng.github.io').origin
const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

async function page(route, trainer) {
  const slug = trainer ? 'trainers/' + trainer.id : route
  const path = route === '404' ? 'dist/404.html' : 'dist/' + (slug ? slug + '/' : '') + 'index.html'
  const title = trainer ? trainer.name + ' – Personal trainer in Clementi | OneFitfinity' : titleFor(route)
  const description = trainer ? trainer.bio : pages[route][1]
  const head = [
    '<title>' + escapeHtml(title) + '</title>',
    '<meta name="description" content="' + escapeHtml(description) + '" />',
  ]
  if (route !== '404') {
    const canonical = new URL(url(slug), origin).href
    head.push('<link rel="canonical" href="' + canonical + '" />')
    head.push('<meta property="og:url" content="' + canonical + '" />')
    head.push('<meta property="og:title" content="' + escapeHtml(title) + '" />')
    head.push('<meta property="og:description" content="' + escapeHtml(description) + '" />')
    const photo = trainer ? trainer.id + '-840.webp' : 'gym-interior-1520.webp'
    head.push('<meta property="og:image" content="' + origin + url() + 'images/' + photo + '" />')
  }
  if (trainer) {
    const data = JSON.stringify(trainer).replaceAll('<', '\\u003c')
    head.push('<script type="application/json" id="trainer-data">' + data + '</script>')
  }
  const generated = template
    .replace('<title>OneFitfinity</title>', () => head.join('\n    '))
    .replace('<div id="root"></div>', () => '<div id="root" data-route="' + route + '">' + render(route, trainer) + '</div>')
  if (!generated.includes('<main') || !generated.includes(head[0])) throw new Error('Invalid page ' + path)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, generated)
}

for (const route of Object.keys(pages)) {
  if (route !== 'trainer') await page(route)
}
const ids = new Set()
for (const trainer of trainers) {
  if (!/^[a-z]+(-[a-z]+)*$/.test(trainer.id) || ids.has(trainer.id)) throw new Error('Invalid trainer slug')
  ids.add(trainer.id)
  await page('trainer', trainer)
}
await mkdir('dist/credits', { recursive: true })
for (const face of ['@fontsource/barlow-condensed', '@fontsource-variable/manrope', '@fontsource-variable/outfit']) {
  await copyFile('node_modules/' + face + '/LICENSE', 'dist/credits/' + face.split('/')[1] + '.txt')
}
await writeFile('dist/.nojekyll', '')
console.log('Pre-rendered ' + (Object.keys(pages).length - 1 + trainers.length) + ' pages')
