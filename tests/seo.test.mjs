import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { searchSettings, scriptData } from '../scripts/seo.mjs'

const read = path => readFile('dist/' + path, 'utf8')
const origin = new URL(process.env.SITE_ORIGIN || 'https://limyousheng.github.io').origin
const base = process.env.BASE_PATH || '/'
const home = origin + base
const launch = process.env.SITE_MODE === 'production'
const people = JSON.parse(await read('content/trainers.json'))
const profiles = people.map(t => 'trainers/' + t.id + '/')
const publicPaths = ['', 'about/', 'membership/', 'trainers/', ...profiles]
const utilities = ['member/', 'enquiry/', 'privacy/']
const htmlFor = path => read(path + 'index.html')

test('only explicit production builds for the final origin can enable indexing', () => {
  const config = { SITE_MODE: 'production', SITE_ORIGIN: 'https://onefitfinity.example' }
  assert.equal(searchSettings({}, '/').production, false)
  assert.equal(searchSettings(config, '/').production, true)
  assert.throws(() => searchSettings(config, '/preview/'))
  assert.throws(() => searchSettings({ SITE_MODE: 'prod' }, '/'))
  for (const SITE_ORIGIN of [undefined, 'http://onefitfinity.example', 'https://onefitfinity.example/preview/',
    'https://limyousheng.github.io', 'https://example.org?preview']) {
    assert.throws(() => searchSettings({ ...config, SITE_ORIGIN }, '/'))
  }
})

test('robots, canonical links and the sitemap agree on every emitted URL', async () => {
  const desired = launch ? publicPaths.map(p => home + p) : []
  const indexable = []
  for (const path of [...publicPaths, ...utilities, '404.html']) {
    const missing = path === '404.html'
    const html = missing ? await read(path) : await htmlFor(path)
    const directives = [...html.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(m => m[1])
    const listed = launch && publicPaths.includes(path)
    assert.deepEqual(directives, [listed ? 'index,follow,max-image-preview:large' : 'noindex,nofollow'], path)
    if (listed) indexable.push(html.match(/rel="canonical" href="([^"]+)"/)[1])
    if (missing || utilities.includes(path)) assert.doesNotMatch(html, /application\/ld\+json/)
    if (launch) assert.doesNotMatch(html, /limyousheng\.github\.io|\/OneFitfinityWeb\//)
  }
  assert.deepEqual(indexable, desired)
  const robots = await read('robots.txt')
  assert.match(robots, /^User-agent: \*\nAllow: \/\n/)
  if (!launch) {
    assert.doesNotMatch(robots, /Sitemap:/)
    assert.ok(!(await readdir('dist')).includes('sitemap.xml'))
    return
  }
  assert.ok(robots.includes('Sitemap: ' + home + 'sitemap.xml'))
  const xml = await read('sitemap.xml')
  assert.match(xml, /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/)
  assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]).sort(), desired.sort())
})

test('public pages have distinct descriptions, local business data, breadcrumbs and share cards', async () => {
  const descriptions = new Set()
  for (const path of publicPaths) {
    const html = await htmlFor(path)
    const title = html.match(/<title>([^<]+)<\/title>/)[1]
    const description = html.match(/name="description" content="([^"]+)"/)[1]
    assert.match(html, /<html lang="en-SG"/)
    assert.equal(html.match(/<h1\b/g)?.length, 1, path)
    assert.ok(description.length <= 160 && description.includes('Clementi'), path)
    descriptions.add(description)
    const meta = Object.fromEntries([...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)]
      .map(([, key, value]) => [key, value]))
    assert.equal(meta['og:locale'], 'en_SG')
    assert.equal(meta['og:site_name'], 'OneFitfinity')
    assert.equal(meta['og:url'], home + path)
    for (const prefix of ['og:', 'twitter:']) {
      assert.equal(meta[prefix + 'title'], title)
      assert.equal(meta[prefix + 'description'], description)
      assert.equal(meta[prefix + 'image'], meta['og:image'])
      assert.ok(meta[prefix + 'image:alt'].includes('OneFitfinity'))
    }
    const person = people.find(t => path === 'trainers/' + t.id + '/')
    const image = person ? 'trainer-' + person.id : path === 'about/' ? 'entrance' : 'gym'
    assert.equal(meta['og:image'], home + 'share/' + image + '.jpg')
    assert.equal(meta['twitter:card'], person ? 'summary' : 'summary_large_image')
    assert.ok(!html.includes('src="' + base + 'share/'))
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
    const gym = graph.find(item => item['@type'] === 'ExerciseGym')
    assert.equal(gym.telephone, '+6597723345')
    assert.equal(gym.address.streetAddress, '105 Clementi Street 12, #01-26')
    assert.equal(gym.address.postalCode, '120105')
    assert.equal(gym.address.addressCountry, 'SG')
    assert.equal(gym.url, home)
    const page = graph.find(item => item['@id'] === home + path + '#page')
    assert.equal(page.url, home + path)
    assert.equal(page.name, title)
    if (path) {
      const trail = page.breadcrumb.itemListElement
      assert.equal(trail[0].item, home)
      assert.equal(trail.at(-1).item, page.url)
      if (person) assert.equal(trail[1].item, home + 'trainers/')
    }
    if (person) {
      assert.equal(page['@type'], 'ProfilePage')
      assert.equal(page.mainEntity.name, person.name)
      assert.equal(page.mainEntity.description, person.bio)
      assert.equal(page.mainEntity.affiliation['@id'], gym['@id'])
    }
    if (path === 'trainers/') {
      assert.deepEqual(page.mainEntity.itemListElement.map(t => t.url), profiles.map(slug => home + slug))
    }
  }
  assert.equal(descriptions.size, publicPaths.length)
})

test('trainer copy survives embedding in a JSON script element', () => {
  const value = { bio: 'A < B & "C" </script> D' }
  const encoded = scriptData(value)
  assert.ok(!encoded.includes('<'))
  assert.deepEqual(JSON.parse(encoded), value)
})
