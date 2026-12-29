import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pages, render } from '../.render/render.js'
import { crawlerFiles, pageMetadata, scriptData, searchSettings } from './seo.mjs'

const site = searchSettings(process.env)
const template = await readFile('dist/index.html', 'utf8')
const trainers = JSON.parse(await readFile('dist/content/trainers.json', 'utf8'))
const ids = new Set()
for (const { id } of trainers) {
  if (!/^[a-z]+(-[a-z]+)*$/.test(id) || ids.has(id)) throw new Error('Invalid trainer slug')
  ids.add(id)
}
const directory = trainers.map(({ id, name, focus }) => ({ id, name, focus }))
const sitemap = []

async function page(route, trainer) {
  const slug = trainer ? 'trainers/' + trainer.id : route
  const path = route === '404' ? 'dist/404.html' : 'dist/' + (slug ? slug + '/' : '') + 'index.html'
  const { head, sitemapUrl } = pageMetadata(site, route, trainer, directory)
  if (sitemapUrl) sitemap.push(sitemapUrl)
  const initialRows = trainer ? [trainer] : route === 'trainers' ? directory : null
  if (initialRows) {
    head.push('<script type="application/json" id="trainer-data">' + scriptData(initialRows) + '</script>')
  }
  const generated = template
    .replace('<meta name="robots" content="noindex,nofollow" />', '')
    .replace('<title>OneFitfinity</title>', () => head.join('\n    '))
    .replace('<div id="root"></div>', () => '<div id="root" data-route="' + route + '">' + render(route, initialRows) + '</div>')
  if (!generated.includes('<main') || !generated.includes(head[0]) ||
      generated.match(/<meta name="robots"/g)?.length !== 1) throw new Error('Invalid page ' + path)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, generated)
}

for (const route of Object.keys(pages)) {
  if (route !== 'trainer') await page(route)
}
for (const trainer of trainers) await page('trainer', trainer)
for (const [file, content] of Object.entries(crawlerFiles(site, sitemap))) {
  await writeFile('dist/' + file, content)
}
await mkdir('dist/credits', { recursive: true })
for (const face of ['@fontsource/barlow-condensed', '@fontsource-variable/manrope', '@fontsource-variable/outfit']) {
  await copyFile('node_modules/' + face + '/LICENSE', 'dist/credits/' + face.split('/')[1] + '.txt')
}
await writeFile('dist/.nojekyll', '')
console.log('Pre-rendered ' + (Object.keys(pages).length - 1 + trainers.length) + ' pages, ' + sitemap.length + ' eligible for indexing')
