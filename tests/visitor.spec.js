import { test, expect } from '@playwright/test'

const headerSurface = 'rgb(50, 51, 61)'

test.beforeEach(async ({ page }) => {
  const errors = []
  // Verify our embedding and dismissal behaviour without calling the external gym in CI.
  page.demoRequests = []
  await page.route('https://app.glofox.com/**', route => {
    page.demoRequests.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<button>Login / Register</button>' })
  })
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (request.method() !== 'GET') errors.push('Unexpected write ' + request.method())
  })
  page.errorsDuringVisit = errors
})
test.afterEach(async ({ page }) => {
  expect(page.errorsDuringVisit).toEqual([])
})

test('the gym comes first and the labelled Glofox demo loads only on request', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.choice')).toHaveCount(2)
  await expect(page.locator('.choice').first()).toHaveAccessibleName(/Gym membership.*On my own/i)
  await expect(page.locator('.choice.training')).toHaveAccessibleName(/Personal training.*With a coach/i)
  await expect(page.locator('.landing .choices')).not.toHaveAttribute('data-reveal', 'waiting')
  const hero = await page.locator('.hero').boundingBox()
  const photo = await page.locator('.hero-photo').boundingBox()
  const divider = await page.getByText('How do you want to train?', { exact: true }).boundingBox()
  await expect(page.locator('.hero')).toHaveCSS('background-image', 'none')
  await expect(page.locator('.hero-photo')).toHaveCSS('box-shadow', 'none')
  expect(hero).toMatchObject({ x: 0, y: 0, width: page.viewportSize().width })
  expect(photo).toEqual(hero)
  const mission = page.getByRole('heading', { level: 1, name: 'OneFitfinity. Our mission is to get you moving.' })
  await expect(mission).toBeVisible()
  await expect.poll(() => mission.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  const heading = await mission.boundingBox()
  expect(Math.abs(heading.x + heading.width / 2 - (photo.x + photo.width / 2))).toBeLessThan(1)
  expect(Math.abs(divider.y - (photo.y + photo.height))).toBeLessThan(1)
  if (page.viewportSize().width < 768) {
    const description = await page.locator('.hero .short').boundingBox()
    const copyBottom = description.y + description.height
    expect(Math.abs((heading.y - hero.y) - (hero.y + hero.height - copyBottom))).toBeLessThan(1)
    for (const selector of ['.hero h1', '.hero .short']) {
      await expect(page.locator(selector)).toHaveCSS('text-align', 'center')
    }
  }
  for (const choice of await page.locator('.choice').all()) {
    expect((await choice.boundingBox()).y).toBeGreaterThanOrEqual(divider.y + divider.height)
    await expect(choice).toBeInViewport({ ratio: 0.99 })
  }
  await page.locator('.choice').first().click()
  await expect(page).toHaveURL(/\/membership\/$/)
  const member = page.locator('header .member')
  const plans = page.getByRole('button', { name: 'View plans on Glofox' })
  await expect(member).toHaveAccessibleName('Member sign-in via Glofox')
  const face = member.locator('.member-face')
  await expect(face).toHaveCSS('height', page.viewportSize().width < 768 ? '40px' : '44px')
  expect((await member.boundingBox()).height).toBeGreaterThanOrEqual(44)
  await expect(face).toHaveCSS('border-radius', '999px')
  await expect(face).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(face).not.toHaveCSS('box-shadow', /0px 0px 0px 1px/)
  const panel = member.locator('.member-provider')
  await expect.poll(() => panel.evaluate(el => getComputedStyle(el, '::before').backgroundColor)).toBe(headerSurface)
  await expect(face).toHaveCSS('overflow', 'hidden')
  await expect(plans).toHaveCSS('border-radius', '0px')
  const provider = member.getByRole('img', { name: 'Glofox' })
  await expect(provider).toBeVisible()
  await expect.poll(() => provider.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  await page.evaluate(() => document.fonts.ready)
  const buttonStyle = el => {
    const style = getComputedStyle(el)
    return [style.fontWeight, style.backgroundColor, style.color]
  }
  expect(await face.locator('span').first().evaluate(buttonStyle)).toEqual(await plans.evaluate(buttonStyle))
  async function checkDemo(button, previousRequests) {
    await expect(button).toHaveAccessibleDescription(/Glofox demo only/)
    await expect(page.locator('iframe')).toHaveCount(0)
    expect(page.demoRequests).toHaveLength(previousRequests)
    await button.click()
    const dialog = page.getByRole('dialog', { name: 'Glofox demo' })
    await expect(dialog).toHaveAccessibleDescription(/Don’t sign in, register or pay/)
    const frame = dialog.locator('iframe')
    await expect(frame).toHaveAttribute('src', 'https://app.glofox.com/portal/#/branch/605d8432e2ff824b934b5b6c/memberships?header=memberships')
    await expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin')
    await expect(frame).toHaveAttribute('allow', "payment 'none'")
    await expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer')
    await expect(frame.contentFrame().getByText('Login / Register')).toBeVisible()
    expect(page.demoRequests).toHaveLength(previousRequests + 1)
    await expect(dialog.locator('#demo-warning')).toBeInViewport({ ratio: 1 })
    const close = dialog.getByRole('button', { name: 'Close' })
    await expect(close).toBeInViewport({ ratio: 1 })
    await close.click()
    await expect(page.locator('iframe')).toHaveCount(0)
    await expect(dialog).toBeHidden()
  }
  await checkDemo(plans, 0)
  await provider.click()
  await expect(page.locator('h1')).toHaveText('Member sign-in')
  await expect(page.locator('input, form')).toHaveCount(0)
  await checkDemo(page.getByRole('button', { name: 'Open Glofox demo' }), 1)
})

test('all eight trainers have a direct profile, a portrait and a local enquiry preview', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.card')).toHaveCount(4)
  await page.locator('.choice.training').click()
  await expect(page.locator('.card')).toHaveCount(8)
  await page.getByRole('link', { name: /Yingni/ }).click()
  await expect(page).toHaveURL(/\/trainers\/yingni\/$/)
  await expect(page.locator('h1')).toHaveText('Yingni')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/trainers\/yingni\/$/)
  await expect.poll(() => page.locator('.portrait').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  await page.getByRole('link', { name: 'Enquire about training' }).click()
  await expect(page.locator('h1')).toContainText('Yingni')
  await page.getByLabel('Name').fill('Sample Visitor')
  await page.getByLabel('Email').fill('test@example.org')
  await page.getByRole('button', { name: 'Preview enquiry' }).click()
  await expect(page.locator('dd').first()).toHaveText('Sample Visitor')
  await expect(page.locator('main')).toContainText('Nothing is sent')
  await expect(page).toHaveURL(/\/enquiry\/\?trainer=yingni$/)
  await page.getByRole('button', { name: 'Edit preview' }).click()
  await expect(page.getByLabel('Name')).toHaveValue('Sample Visitor')
  await page.getByRole('link', { name: 'Back to Yingni' }).click()
  await expect(page.locator('h1')).toHaveText('Yingni')
})

test('a slow or failed roster request is confined to the trainer section and can recover', async ({ page }) => {
  let release
  const blocked = new Promise(resolve => { release = resolve })
  await page.route('**/content/trainers.json', async route => {
    await blocked
    await route.fulfill({ status: 503, body: '' })
  }, { times: 1 })
  await page.goto('./', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.shimmer')).toHaveCount(4)
  await expect(page.locator('.choice').first()).toBeVisible()
  release()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.card')).toHaveCount(4)
  await expect(page.locator('.shimmer')).toHaveCount(0)
})

test('direct routes start behind the floating header without sideways overflow and support keyboard navigation', async ({ page }) => {
  for (const path of ['./', 'membership/', 'trainers/', 'trainers/huang-min/', 'enquiry/?trainer=huang-min', 'about/', 'member/', '404.html', 'privacy/']) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('h1')).toBeVisible()
    const opening = page.locator('.hero, .plans, .directory-head, .story, .page-intro')
    expect(await opening.evaluate(el => el.getBoundingClientRect().top + scrollY), path).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
  }
  const toggle = page.getByRole('button', { name: 'Open menu' })
  if (page.viewportSize().width < 1024) {
    await toggle.click()
    await expect(page.locator('nav')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
    await toggle.click()
  }
  await expect(page.locator('nav a')).toHaveText(['About', 'Gym Membership', 'Personal Training'])
  await page.locator('nav').getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about\/$/)
  const header = await page.locator('.mast').boundingBox()
  const storyImage = page.locator('.story-photo img')
  const portrait = await storyImage.boundingBox()
  const storyLabel = await page.locator('.story .eyebrow').boundingBox()
  expect(portrait.y).toBe(0)
  if (page.viewportSize().width < 768) {
    // In the 3:4 portrait, Chau's hair to her hands spans 96% of the photo width.
    await expect(storyImage).toHaveCSS('object-position', '50% 100%')
    expect(portrait.height - header.height).toBeGreaterThanOrEqual(portrait.width * .96)
  }
  expect(storyLabel.y).toBeGreaterThanOrEqual(header.y + header.height)
  await expect(page.locator('.journey strong')).toHaveText(['2014', '2016', '2018', '2020', 'Today'])
  await page.getByRole('link', { name: 'Meet Chau' }).click()
  await expect(page.locator('h1')).toHaveText('Chau')
})

test('Chau’s timeline stays centred and highlighting a year keeps its description in place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('about/')
  await page.evaluate(() => document.fonts.ready)
  const journey = page.locator('.journey .wrap')
  await journey.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(journey).toHaveCSS('opacity', '1')
  await expect(journey.locator('h2')).toHaveCSS('text-align', 'center')
  const stops = journey.locator('li')
  const offsets = await stops.evaluateAll(items => items.map(item => {
    const rect = item.getBoundingClientRect()
    const dot = getComputedStyle(item, '::before')
    const x = rect.left + parseFloat(dot.left)
    const middle = node => node.getBoundingClientRect().left + node.getBoundingClientRect().width / 2
    return [x - middle(item.querySelector('strong')), x - middle(item.querySelector('p')), x - innerWidth / 2]
  }))
  for (const [year, description, screen] of offsets) {
    expect(Math.abs(year)).toBeLessThan(1)
    expect(Math.abs(description)).toBeLessThan(1)
    if (page.viewportSize().width < 768) expect(Math.abs(screen)).toBeLessThan(1)
  }
  expect(Math.abs(offsets[0][2] + offsets.at(-1)[2])).toBeLessThan(1)
  const entry = stops.nth(2)
  const detail = entry.locator('p')
  const position = await detail.boundingBox()
  if (await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)) {
    await entry.hover()
    await expect(entry.locator('strong')).toHaveCSS('translate', '0px -3px')
    await expect.poll(() => entry.evaluate(el => getComputedStyle(el, '::before').boxShadow)).not.toBe('none')
    await page.emulateMedia({ reducedMotion: 'reduce' })
  } else {
    await entry.tap()
  }
  await expect(entry.locator('strong')).toHaveCSS('translate', 'none')
  expect(await detail.boundingBox()).toEqual(position)
})

test('floating header keeps the photo visible and the gaps interactive', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  const header = page.locator('.mast')
  const logo = header.locator('.logo')
  await expect(header).toHaveCSS('position', 'sticky')
  await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  for (const control of await header.locator('.logo, .menu, nav a').all()) {
    await expect(control).toHaveCSS('background-color', headerSurface)
    await expect(control).toHaveCSS('color', 'rgb(255, 255, 255)')
  }
  for (const control of await header.locator('.logo, .member, .member-face, .menu, nav a').all()) {
    await expect(control).toHaveCSS('border-top-width', '0px')
    await expect(control).toHaveCSS('outline-style', 'none')
    await expect(control).not.toHaveCSS('box-shadow', /0px 0px 0px 1px/)
  }
  await expect(logo).toHaveCSS('border-radius', '50%')
  const symbol = logo.locator('svg use')
  await expect(symbol).toHaveAttribute('href', /mark\.svg\?header#symbol$/)
  await expect.poll(() => symbol.evaluate(el => el.getBBox().width)).toBeGreaterThan(0)
  const circle = await logo.boundingBox()
  expect(circle.width).toBe(circle.height)
  if (page.viewportSize().width < 1024) {
    const menu = await header.locator('.menu').boundingBox()
    expect(circle).toMatchObject({ y: menu.y, width: menu.width, height: menu.height })
    expect(circle.width).toBeGreaterThanOrEqual(44)
  } else {
    expect(circle.width).toBe(56)
  }
  const photo = await page.locator('.hero-photo').boundingBox()
  expect(circle.y).toBeGreaterThan(photo.y)
  expect(circle.x).toBeGreaterThan(photo.x)
  const firstLink = page.viewportSize().width < 1024 ? header.locator('.member') : header.locator('nav a').first()
  const next = await firstLink.boundingBox()
  expect(next.x).toBeGreaterThan(circle.x + circle.width)
  const gap = { x: (circle.x + circle.width + next.x) / 2, y: circle.y + circle.height / 2 }
  expect(await page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y).closest('.hero')), gap)).toBe(true)
  const mission = await page.locator('.hero h1').boundingBox()
  expect(circle.y + circle.height).toBeLessThan(mission.y)
  await page.evaluate(() => window.scrollTo(0, 280))
  await expect(page.locator('.back-top')).toBeVisible()
  expect((await logo.boundingBox()).y).toBe(circle.y)
})

test('the full logo and location stay still while only the gym photo responds to hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  const hero = page.locator('.hero-photo')
  const image = hero.locator(':scope > img')
  const copy = hero.locator('.hero-copy')
  const before = await copy.boundingBox()
  const shade = () => hero.evaluate(el => Number(getComputedStyle(el, '::after').opacity))
  await expect(hero.locator('button, a, [role=button]')).toHaveCount(0)
  if (await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)) {
    await hero.hover()
    await expect(image).not.toHaveCSS('transform', 'none')
    await expect.poll(shade).toBeLessThan(1)
  } else {
    await hero.tap()
    await expect(image).toHaveCSS('transform', 'none')
    expect(await shade()).toBe(1)
  }
  await expect(copy).toHaveCSS('opacity', '1')
  await expect(copy.locator('h1 img')).toBeVisible()
  await expect(copy.locator('p:visible')).toContainText('Clementi')
  expect(await copy.boundingBox()).toEqual(before)
  await page.locator('.mast .logo').hover()
  await expect(image).toHaveCSS('transform', 'none')
  await expect.poll(shade).toBe(1)
})

test('reduced motion keeps the homepage photo still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const hero = page.locator('.hero-photo')
  await hero.hover()
  const image = hero.locator(':scope > img')
  await expect(image).toHaveCSS('animation-name', 'none')
  await expect(image).toHaveCSS('transform', 'none')
  await expect(hero.locator('.hero-copy')).toHaveCSS('opacity', '1')
})

test('the entrance photo stays above First visit on phones and to its left on desktop', async ({ page }) => {
  await page.goto('./')
  const entrance = page.locator('.visit img')
  await entrance.scrollIntoViewIfNeeded()
  await expect.poll(() => entrance.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  const { src, width, height, textX, textY } = await page.locator('.visit').evaluate(section => {
    const img = section.querySelector('img')
    const text = section.querySelector('.visit-text')
    return {
      src: img.currentSrc, width: img.offsetWidth, height: img.offsetHeight,
      textX: text.offsetLeft - img.offsetLeft, textY: text.offsetTop - img.offsetTop,
    }
  })
  if (page.viewportSize().width <= 767) {
    expect(src).toContain('entrance-mobile-')
    expect(textX).toBe(0)
    expect(Math.abs(textY - height)).toBeLessThanOrEqual(1)
  } else {
    expect(src).toContain('storefront-angle-')
    expect(textY).toBe(0)
    expect(Math.abs(textX - width)).toBeLessThanOrEqual(1)
  }
})

test('membership shows the full training floor and four equipment photos', async ({ page }) => {
  await page.goto('membership/')
  const photo = page.locator('.plans .hero-photo')
  await expect(photo.getByRole('img', { name: /training floor/i })).toBeVisible()
  await expect(photo.locator('button, a, [role=button]')).toHaveCount(0)
  await expect(page.locator('.plans').getByRole('button')).toHaveCount(1)
  const equipment = page.locator('#equipment')
  await expect(equipment.getByRole('article')).toHaveCount(4)
  const photos = equipment.getByRole('img')
  await expect(photos).toHaveCount(4)
  await photos.last().scrollIntoViewIfNeeded()
  await expect.poll(() => photos.evaluateAll(items => items.every(img => img.naturalWidth > 0))).toBe(true)
  expect(await photos.evaluateAll(items => new Set(items.map(img => img.currentSrc)).size)).toBe(4)
  expect(await equipment.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
})

test('training goals narrow the directory and keep the poster linked to its trainer', async ({ page }) => {
  await page.goto('trainers/')
  await expect(page.getByRole('heading', { name: 'Find your trainer.' })).toBeVisible()
  await expect(page.locator('.card')).toHaveCount(8)
  const goals = page.getByRole('group', { name: 'Training goals' })
  await goals.getByRole('button', { name: 'Improve mobility' }).click()
  await expect(page.locator('.card strong')).toHaveText(['Alson', 'Sebastian', 'Yingni'])
  await goals.getByRole('button', { name: 'All' }).click()
  await expect(page.locator('.card')).toHaveCount(8)
  const card = page.getByRole('link', { name: /Huang Min/ })
  const hover = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)
  const pointer = page.locator('.site-pointer')
  if (hover) {
    await goals.getByRole('button', { name: 'All' }).hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(0, 0, 0)')
    await card.locator('.card-photo').hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 77, 151)')
    await card.locator('strong').hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  }
  await expect(card).toHaveCSS('overflow', 'clip')
  await card.click()
  await expect(page.locator('.intro-strip')).toHaveText('Talk to me, I am Huang Min')
  await expect(page.locator('.poster .bio')).toContainText('As we grow older')
  const enquiry = page.getByRole('link', { name: 'Enquire about training' })
  await expect(enquiry).toHaveAttribute('href', /enquiry\/\?trainer=huang-min$/)
  if (hover) {
    await page.locator('.poster .bio').hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await enquiry.hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 77, 151)')
    await expect(enquiry).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(enquiry).toHaveCSS('color', 'rgb(19, 19, 26)')
  }
})

test('each charcoal panel links independently and the current path returns to its choices', async ({ page }) => {
  for (const [from, to] of [['membership', 'trainers'], ['trainers', 'membership']]) {
    await page.goto(from + '/')
    await expect(page.locator('.plans, .directory-head')).toHaveCSS('background-color', 'rgb(11, 11, 16)')
    const banner = page.getByRole('region', { name: 'Ways to train' })
    const panels = banner.getByRole('link')
    await expect(panels).toHaveCount(2)
    await expect(panels.first()).toHaveCSS('background-color', 'rgb(53, 54, 60)')
    await expect(panels.last()).toHaveCSS('background-color', 'rgb(37, 38, 43)')
    const current = panels.nth(from === 'membership' ? 0 : 1)
    const other = panels.nth(to === 'membership' ? 0 : 1)
    await current.click()
    await expect(page.locator(from === 'membership' ? '.plan-text > .action' : '.goals')).toBeInViewport()
    await banner.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expect(banner).toHaveCSS('opacity', '1')
    const [gym, pt] = await panels.evaluateAll(links => links.map(el => el.getBoundingClientRect().toJSON()))
    if (page.viewportSize().width < 768) expect(pt.top).toBeGreaterThan(gym.bottom)
    else expect(pt.top).toBe(gym.top)
    const box = await other.boundingBox()
    const edge = { x: to === 'membership' ? 6 : box.width - 6, y: box.height / 2 }
    if (await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)) {
      await other.hover({ position: edge })
      await expect(other).toHaveCSS('background-color', 'rgb(27, 28, 32)')
      await expect(other.locator('.path-arrow')).toHaveCSS('background-color', 'rgb(255, 77, 151)')
      await expect(current.locator('.path-arrow')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      await other.click({ position: edge })
    } else {
      await other.tap({ position: edge })
    }
    await expect(page).toHaveURL(new RegExp('/' + to + '/$'))
  }
})

test('branded controls, cursor, one-time reveals and centred footer', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.member-face > span').first()).toHaveCSS('background-color', 'rgb(255, 77, 151)')
  await expect(page.locator('.card')).toHaveCount(4)
  const footer = page.locator('footer .wrap')
  const preferences = await page.evaluate(() => ({
    pointer: matchMedia('(hover: hover) and (pointer: fine)').matches,
    motion: matchMedia('(prefers-reduced-motion: no-preference)').matches,
  }))
  const pointer = page.locator('.site-pointer')
  if (preferences.pointer) {
    // The hero is dark. The strip directly beneath it is light.
    await page.mouse.move(12, 150)
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(pointer).toHaveCSS('pointer-events', 'none')
    await expect(pointer).toHaveCSS('border-radius', '50%')
    await expect(pointer).toHaveCSS('border-width', '0px')
    await expect(pointer).toHaveCSS('outline-style', 'none')
    expect(await pointer.boundingBox()).toEqual({ x: 4, y: 142, width: 16, height: 16 })
    await page.locator('.path-title').hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(0, 0, 0)')
    const logo = page.locator('.mast .logo')
    await logo.hover()
    await expect(logo).toHaveCSS('background-color', 'rgb(68, 51, 174)')
    await expect(logo).not.toHaveCSS('box-shadow', /0px 0px 0px 1px/)
    await page.locator('.member-provider img').hover()
    await expect.poll(() => page.locator('.member-provider').evaluate(el => getComputedStyle(el, '::before').backgroundColor))
      .toBe('rgb(68, 51, 174)')
    await expect(page.locator('.member-face')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(page.locator('.member-face')).not.toHaveCSS('box-shadow', /0px 0px 0px 1px/)
    await expect(page.locator('.member-face > span').first()).toHaveCSS('background-color', 'rgb(230, 229, 255)')
    await expect(page.locator('.member-provider img')).toHaveCSS('cursor', 'none')
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 77, 151)')
    await page.locator('.choice.training h2').hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 77, 151)')
    await expect(pointer).toHaveCSS('border-width', '0px')
    await expect(pointer).toHaveCSS('outline-style', 'none')
  } else {
    await expect(pointer).toBeHidden()
    await expect(page.locator('body')).not.toHaveCSS('cursor', 'none')
  }
  if (preferences.motion) await expect(footer).toHaveAttribute('data-reveal', 'waiting')
  else await expect(page.locator('[data-reveal]')).toHaveCount(0)
  await footer.scrollIntoViewIfNeeded()
  await expect(footer).toHaveCSS('opacity', '1')
  if (preferences.motion) {
    await expect(footer).toHaveAttribute('data-reveal', 'entered')
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(footer).toHaveAttribute('data-reveal', 'entered')
  }
  const headings = footer.locator('.foot-layout h2')
  await expect(headings).toHaveText(['Explore', 'Members', 'Visit us'])
  if (preferences.pointer) {
    await headings.first().hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await footer.locator('a').first().hover()
    await expect(pointer).toHaveCSS('background-color', 'rgb(255, 77, 151)')
  }
  const boxes = elements => elements.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()))
  const [left, middle, right] = await boxes(headings)
  const centre = box => (box.left + box.right) / 2
  const width = await page.evaluate(() => document.documentElement.clientWidth)
  expect(Math.abs(centre(middle) - width / 2)).toBeLessThan(1)
  expect(Math.abs(centre(left) + centre(right) - width)).toBeLessThan(2)
  for (const heading of [left, right]) expect(Math.abs(heading.top - middle.top)).toBeLessThan(1)

  const row = await boxes(footer.locator('.legal > *'))
  expect(row).toHaveLength(3)
  const [copyright, address, logo] = row
  expect(copyright.right).toBeLessThan(address.left)
  expect(Math.abs(centre(address) - width / 2)).toBeLessThan(1)
  expect(address.right).toBeLessThan(logo.left)
  await expect(footer.locator('.legal .logo')).toHaveCSS('justify-self', 'end')
  const centres = row.map(box => (box.top + box.bottom) / 2)
  expect(Math.max(...centres) - Math.min(...centres)).toBeLessThan(1)
})

test('Back to top stays in reach, returns focus and leaves the URL alone', async ({ page }) => {
  await page.goto('about/')
  const top = page.locator('.back-top')
  await expect(top).toBeHidden()
  const url = page.url()
  await page.evaluate(() => window.scrollTo(0, 350))
  await expect(top).toHaveAccessibleName('Back to top')
  await expect(top).toHaveCSS('position', 'fixed')
  await expect(top).toHaveCSS('border-radius', '50%')
  await expect(top).toHaveCSS('border-top-width', '0px')
  await expect(top).toHaveCSS('background-color', 'rgb(255, 77, 151)')
  await expect(top).toBeInViewport({ ratio: 1 })
  const position = await top.boundingBox()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('.legal')).toBeInViewport()
  expect(await top.boundingBox()).toEqual(position)
  const logo = await page.locator('footer .logo').boundingBox()
  expect(logo.x + logo.width <= position.x || logo.y + logo.height <= position.y).toBe(true)
  if (await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)) {
    await top.hover()
    await expect(top).toHaveCSS('background-color', 'rgb(68, 51, 174)')
    await expect(top).toHaveCSS('border-top-width', '0px')
    await expect(top).toHaveCSS('outline-style', 'none')
  }
  await top.click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(top).toBeHidden()
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveURL(url)
})

test('only intentional desktop hover warms a local page and navigation stays native', async ({ page, isMobile }) => {
  await page.clock.install()
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { effectiveType: '4g', saveData: true } })
  })
  await page.goto('./')
  const hints = page.locator('link[rel=prefetch]')
  const gym = page.locator('.choice').first()
  const point = (link, type, pointerType) => link.dispatchEvent(type, { pointerType, bubbles: true })
  await point(gym, 'pointerover', 'mouse')
  await page.clock.runFor(150)
  await expect(hints).toHaveCount(0)
  await page.evaluate(() => { navigator.connection.saveData = false })
  await point(gym, 'pointerover', 'touch')
  await page.clock.runFor(150)
  await expect(hints).toHaveCount(0)
  if (!isMobile) {
    await point(gym, 'pointerover', 'mouse')
    await point(gym, 'pointerout', 'mouse')
    await page.clock.runFor(150)
    await expect(hints).toHaveCount(0)
    await gym.hover()
    await page.clock.runFor(150)
    await expect(hints).toHaveAttribute('href', /\/membership\/$/)
    await point(gym, 'pointerover', 'mouse')
    await page.clock.runFor(150)
    await expect(hints).toHaveCount(1)
  }
  await gym.click()
  await expect(page).toHaveURL(/\/membership\/$/)
  expect(page.demoRequests).toEqual([])
})

test('the 750 ms logo ripple only runs on internal navigation with motion enabled', async ({ page }) => {
  // Observe animation starts, so a slow runner cannot miss the transition.
  await page.addInitScript(() => {
    window.transitionsSeen = []
    document.addEventListener('animationstart', event => {
      if (event.target.matches('.arrival')) window.transitionsSeen.push(getComputedStyle(event.target).animationDuration)
    })
  })
  await page.goto('./')
  await expect(page.locator('.arrival')).toBeHidden()
  const motion = await page.evaluate(() => matchMedia('(prefers-reduced-motion: no-preference)').matches)
  await page.locator('.training').click()
  await expect(page).toHaveURL(/\/trainers\/$/)
  if (motion) {
    await expect.poll(() => page.evaluate(() => window.transitionsSeen)).toEqual(['0.75s'])
    await expect(page.locator('.arrival span')).toHaveText('One more rep…')
    const parts = page.locator('.arrival svg > *')
    await expect(parts).toHaveCount(5)
    expect(await parts.evaluateAll(nodes => nodes.map(node => parseFloat(getComputedStyle(node).animationDelay))))
      .toEqual([0, .07, .14, .21, .28])
  } else expect(await page.evaluate(() => window.transitionsSeen)).toEqual([])
  await expect(page.locator('.arrival')).toBeHidden()
  await page.goBack()
  await expect(page.locator('.arrival')).toBeHidden()
  await expect(page.locator('html')).not.toHaveAttribute('data-arrival', '')
})

test('typing and dialogs keep native controls', async ({ page }) => {
  const pointer = page.locator('.site-pointer')
  await page.goto('enquiry/?trainer=chau')
  const name = page.getByLabel('Name')
  await name.hover()
  await expect(pointer).toBeHidden()
  await expect(name).toHaveCSS('cursor', 'text')
  await page.goto('membership/')
  await page.getByRole('button', { name: 'View plans on Glofox' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(pointer).toBeHidden()
})
