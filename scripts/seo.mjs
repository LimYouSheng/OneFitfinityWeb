import { openingHours } from '../src/openingHours.js'
import { address, gymTel, instagram, mapLink, pages, profileTitle, titleFor, url } from '../.render/render.js'

// A deployment must opt in explicitly. A Pages build can never opt in by mistake.
export function searchSettings({ SITE_MODE = 'preview', SITE_ORIGIN }, base = url()) {
  if (!['preview', 'production'].includes(SITE_MODE)) throw new Error('Unknown SITE_MODE')
  const production = SITE_MODE === 'production'
  if (production && !SITE_ORIGIN) throw new Error('Set SITE_ORIGIN before enabling search indexing')
  const site = new URL(SITE_ORIGIN || 'https://limyousheng.github.io')
  if (site.protocol !== 'https:' || site.href !== site.origin + '/') {
    throw new Error('SITE_ORIGIN must be an HTTPS origin without a path')
  }
  if (production && (base !== '/' || /(^|\.)github\.io\.?$/.test(site.hostname))) {
    throw new Error('Production requires the final domain and a root deployment')
  }
  return { production, origin: site.origin }
}

// Short search descriptions based on the published bios. Profiles keep the full text.
const introductions = {
  alan: 'Alan has coached clients since 1996. Meet the OneFitfinity trainer in Clementi who focuses on sustainable routines and is certified in self-defence.',
  alson: 'Meet Alson at OneFitfinity in Clementi. Explore a coaching approach focused on functional strength, mobility and making everyday movement more enjoyable.',
  chau: 'Meet Chau, founder of OneFitfinity in Clementi. Learn how she helps clients enjoy exercise, build healthy habits and gain confidence in the gym.',
  'huang-min': 'Meet Huang Min at OneFitfinity in Clementi. Learn how strength training can help you maintain muscle and support everyday movement as you age.',
  sebastian: 'Meet Sebastian at OneFitfinity in Clementi. Explore personal training for functional fitness, balance and staying independent as you get older.',
  synn: 'Meet Synn at OneFitfinity in Clementi. Discover how a personal trainer can help you make time for exercise around a busy schedule.',
  vickee: 'Meet Vickee at OneFitfinity in Clementi. Explore personal training for building strength, moving better and staying active at every stage of life.',
  yingni: 'Meet Yingni at OneFitfinity in Clementi. See how strength training can support everyday tasks, from carrying groceries to lifting your child.',
}

const sections = { '': 'Home', about: 'About', membership: 'Gym membership', trainers: 'Personal training' }
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
export const scriptData = value => JSON.stringify(value).replaceAll('<', '\\u003c')

function structuredData({ route, trainer, directory, absolute, canonical, title, description, photo }) {
  const home = absolute('')
  const gym = {
    '@type': 'ExerciseGym', '@id': home + '#gym', name: 'OneFitfinity', url: home,
    image: [home + 'share/gym.jpg', home + 'share/entrance.jpg'], logo: home + 'images/logo.svg',
    telephone: gymTel, hasMap: mapLink, sameAs: [instagram],
    ...(openingHours.length && { openingHoursSpecification: openingHours.map(group => group.specification) }),
    address: {
      '@type': 'PostalAddress', streetAddress: address.street + ', ' + address.unit,
      addressLocality: address.city, postalCode: address.postalCode, addressCountry: address.country,
    },
  }
  const business = { '@id': gym['@id'] }
  const site = {
    '@type': 'WebSite', '@id': home + '#website', name: gym.name, url: home,
    publisher: business, inLanguage: 'en-SG',
  }
  const page = {
    '@type': 'WebPage', '@id': canonical + '#page', url: canonical, name: title, description,
    inLanguage: site.inLanguage, isPartOf: { '@id': site['@id'] }, about: business, image: photo,
  }
  if (route === '') page.mainEntity = business
  if (route === 'about') page['@type'] = 'AboutPage'
  if (route === 'membership') {
    page.mainEntity = { '@type': 'Service', name: 'Gym membership', provider: business }
  }
  if (route === 'trainers') {
    page['@type'] = 'CollectionPage'
    page.mainEntity = {
      '@type': 'ItemList',
      itemListElement: directory.map(({ id, name }, i) => ({
        '@type': 'ListItem', position: i + 1, name, url: absolute('trainers/' + id),
      })),
    }
  }
  if (trainer) {
    page['@type'] = 'ProfilePage'
    page.mainEntity = {
      '@type': 'Person', '@id': canonical + '#trainer', name: trainer.name, url: canonical,
      image: photo, jobTitle: 'Personal trainer', affiliation: business, description: trainer.bio,
    }
  }
  if (route !== '') {
    const trail = [['Home', home]]
    if (trainer) trail.push([sections.trainers, absolute('trainers')])
    trail.push([trainer?.name ?? sections[route], canonical])
    page.breadcrumb = {
      '@type': 'BreadcrumbList', itemListElement: trail.map(([name, item], i) =>
        ({ '@type': 'ListItem', position: i + 1, name, item })),
    }
  }
  return { '@context': 'https://schema.org', '@graph': [site, gym, page] }
}

export function pageMetadata(site, route, trainer, directory) {
  const absolute = slug => new URL(url(slug), site.origin).href
  const title = trainer ? profileTitle(trainer.name) : titleFor(route)
  const description = trainer
    ? introductions[trainer.id] ?? `Meet ${trainer.name} at OneFitfinity in Clementi. Explore their coaching approach and personal training qualifications.`
    : pages[route][1]
  const searchable = Object.hasOwn(sections, route) || Boolean(trainer)
  const indexable = site.production && searchable
  const robots = indexable ? 'index,follow,max-image-preview:large' : 'noindex,nofollow'
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
  ]
  if (route === '404') return { head }

  const canonical = absolute(trainer ? 'trainers/' + trainer.id : route)
  const entrance = route === 'about'
  const file = trainer ? 'trainer-' + trainer.id : entrance ? 'entrance' : 'gym'
  const photo = absolute('') + 'share/' + file + '.jpg'
  const alt = trainer ? trainer.name + ', personal trainer at OneFitfinity Clementi'
    : entrance ? 'The entrance to OneFitfinity at Block 105, Clementi Street 12'
      : 'The training floor at OneFitfinity in Clementi, Singapore'
  head.push(`<link rel="canonical" href="${escape(canonical)}" />`)
  const tags = {
    'og:site_name': 'OneFitfinity', 'og:locale': 'en_SG', 'og:type': trainer ? 'profile' : 'website',
    'og:url': canonical, 'og:title': title, 'og:description': description, 'og:image': photo,
    'og:image:type': 'image/jpeg', 'og:image:width': trainer ? 840 : 1200,
    'og:image:height': trainer ? 840 : 630, 'og:image:alt': alt,
    'twitter:card': trainer ? 'summary' : 'summary_large_image',
    'twitter:title': title, 'twitter:description': description, 'twitter:image': photo, 'twitter:image:alt': alt,
  }
  for (const [key, value] of Object.entries(tags)) {
    const attr = key.startsWith('og:') ? 'property' : 'name'
    head.push(`<meta ${attr}="${key}" content="${escape(value)}" />`)
  }
  if (searchable) {
    const data = structuredData({ route, trainer, directory, absolute, canonical, title, description, photo })
    head.push(`<script type="application/ld+json">${scriptData(data)}</script>`)
  }
  return { head, sitemapUrl: indexable ? canonical : undefined }
}

export function crawlerFiles(site, urls) {
  // Crawlers need access to the page to see its noindex directive.
  const rules = 'User-agent: *\nAllow: /\n'
  if (!site.production) return { 'robots.txt': rules }
  return {
    'robots.txt': rules + 'Sitemap: ' + site.origin + '/sitemap.xml\n',
    'sitemap.xml': [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(loc => '  <url><loc>' + escape(loc) + '</loc></url>'),
      '</urlset>', '',
    ].join('\n'),
  }
}
