import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'

const base = process.env.BASE_PATH || '/'
const origin = new URL(process.env.SITE_ORIGIN || 'https://limyousheng.github.io').origin
const read = path => readFile('dist/' + path, 'utf8')
const trainers = JSON.parse(await read('content/trainers.json'))
const files = await readdir('dist', { recursive: true })
const regularPages = files.filter(p => p.endsWith('index.html'))
const expected = ['alan','alson','chau','huang-min','sebastian','synn','vickee','yingni']

test('one distinct title and absolute canonical per route, including the eight profiles', async () => {
  const slugs = ['', 'membership/', 'trainers/', 'about/', 'privacy/', 'member/', 'enquiry/',
    ...expected.map(slug => 'trainers/' + slug + '/')]
  assert.deepEqual(regularPages.sort(), slugs.map(slug => slug + 'index.html').sort())
  const titles = new Set()
  for (const slug of slugs) {
    const html = await read(slug + 'index.html')
    const canonical = origin + base + slug
    const links = Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)"/g), match => match[1])
    assert.deepEqual(links, [canonical])
    assert.ok(html.includes('property="og:url" content="' + canonical + '"'))
    assert.match(html, /<meta name="description" content="[^"]+"/)
    assert.match(html, /<meta name="robots" content="noindex,nofollow"/)
    titles.add(html.match(/<title>([^<]+) \| OneFitfinity<\/title>/)[1])
  }
  assert.equal(titles.size, slugs.length)
  assert.doesNotMatch(await read('404.html'), /rel="canonical"/)
})

test('every local link, image, script and stylesheet resolves under the Pages base', async () => {
  for (const path of [...regularPages, '404.html']) {
    const html = await read(path)
    for (const [, raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(#|https:\/\/)/.test(raw)) continue
      assert.ok(raw.startsWith(base), path + ' links outside its base at ' + raw)
      const url = new URL(raw, origin)
      let resource = url.pathname.slice(base.length)
      if (!resource || resource.endsWith('/')) resource += 'index.html'
      assert.ok((await stat('dist/' + resource)).isFile(), resource)
    }
  }
})

test('public copy and photos only, pre-rendered profile pages work without JavaScript', async () => {
  assert.deepEqual(trainers.map(t => t.id).sort(), expected)
  assert.ok(!files.some(path => /\.(pdf|zip|jpe?g|tiff|psd|env)$/i.test(path)))
  for (const t of trainers) {
    assert.deepEqual(Object.keys(t).sort(), ['bio','focus','id','name','qualifications'])
    const body = (await read('trainers/' + t.id + '/index.html')).split('<body>')[1]
    assert.ok(body.replaceAll('&#x27;', "'").replaceAll('&amp;', '&').includes(t.bio))
    assert.ok(body.includes('enquiry/?trainer=' + t.id))
    for (const width of [440,840]) {
      const path = 'images/' + t.id + '-' + width + '.webp'
      assert.ok(body.includes(base + path) && files.includes(path), path)
    }
  }
  assert.match(await read('membership/index.html'), /Inside the gym/)
  assert.match(await read('trainers/index.html'), /aria-busy="true"/)
})

test('the header uses the mark, the footer keeps the full logo and the homepage presents the mission once', async () => {
  const mark = await read('images/mark.svg')
  assert.match(mark, /<g id="symbol">/)
  assert.doesNotMatch(mark, /<rect/)
  for (const path of [...regularPages, '404.html']) {
    const html = await read(path)
    const header = html.match(/<header\b.*?<\/header>/s)[0]
    assert.ok(html.includes('rel="icon" type="image/svg+xml" href="' + base + 'images/mark.svg?v=2"'), path)
    assert.ok(header.includes(base + 'images/mark.svg?header#symbol'), path)
    assert.ok(!header.includes(base + 'images/logo.svg'), path)
    assert.ok(html.match(/<footer\b.*?<\/footer>/s)[0].includes(base + 'images/logo.svg'), path)
    assert.ok(html.includes('© 2027 OneFitfinity. All rights reserved.'), path)
  }
  const home = await read('index.html')
  assert.match(home, /<h1><img [^>]*src="[^"]*\/images\/logo\.svg"[^>]*alt="OneFitfinity\. Our mission is to get you moving\."/)
  assert.equal([...home.matchAll(/our mission is to/gi)].length, 1)
  assert.doesNotMatch(home, /class="hero-frame"/)
})

test('About tells Chau’s story and only Home has the opening pair of photos', async () => {
  const about = await read('about/index.html')
  assert.match(about, /Chau’s journey/)
  assert.match(about, /2014.*2016.*2018.*2020.*Today/s)
  assert.ok(about.includes('href="' + base + 'trainers/chau/"'))
  const home = await read('index.html')
  for (const page of [about, home]) {
    const nav = page.match(/<nav .*?<\/nav>/s)[0]
    assert.match(nav, /About.*Gym Membership.*Personal Training/s)
  }
  const choices = [...home.matchAll(/<a class="choice[^"]*" href="([^"]+)"/g)]
  assert.deepEqual(choices.map(match => match[1]), [base + 'membership/', base + 'trainers/'])
  assert.doesNotMatch(about, /class="choices /)
})

test('every page includes both training paths and the gym address without scripts', async () => {
  for (const path of [...regularPages, '404.html']) {
    const html = await read(path)
    const banners = [...html.matchAll(/<section class="paths"[^>]*>(.*?)<\/section>/gs)]
    assert.equal(banners.length, 1, path)
    const banner = banners[0][1]
    assert.ok(html.includes(banners[0][0] + '</main><footer>'), path)
    assert.match(banner, /Gym membership.*Personal training/s)
    const targets = [...banner.matchAll(/<a href="([^"]+)"/g)].map(match => match[1])
    assert.deepEqual(targets, [
      path === 'membership/index.html' ? '#plans' : base + 'membership/',
      path === 'trainers/index.html' ? '#roster-title' : base + 'trainers/',
    ], path)
    for (const hash of targets.filter(target => target.startsWith('#'))) {
      assert.ok(html.includes('id="' + hash.slice(1) + '"'), path)
    }
    const footer = html.match(/<footer>.*?<\/footer>/s)[0]
    const [sections, lowerRow] = footer.split('<div class="legal">')
    const explore = sections.split('<h2>Explore</h2>')[1].split('</div>')[0]
    assert.ok(explore.includes('href="' + base + 'privacy/">Privacy</a>'), path)
    assert.match(lowerRow, /© 2027 OneFitfinity.*<address>.*images\/logo\.svg/s, path)
    assert.doesNotMatch(lowerRow, />Privacy</, path)
    const address = lowerRow.match(/<address>(.*?)<\/address>/s)[1].replace(/<br\s*\/?>/, ' ').replace(/<[^>]+>/g, '')
    assert.equal(address, '105 Clementi Street 12, #01-26 Singapore 120105', path)
  }
})

test('static pages never load the demo iframe and both entry points disclose sample prices', async () => {
  for (const path of [...regularPages, '404.html']) {
    const html = await read(path)
    assert.doesNotMatch(html, /<iframe\b|https:\/\/app\.glofox\.com/, path)
    if (path === 'member/index.html' || path === 'membership/index.html') {
      assert.match(html, /Glofox demo only\. Plans and prices are examples\./, path)
      assert.match(html, /Don’t sign in, register or pay\./, path)
    }
  }
})
