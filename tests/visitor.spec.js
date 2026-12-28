import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (request.method() !== 'GET') errors.push('Unexpected write ' + request.method())
  })
  page.errorsDuringVisit = errors
})
test.afterEach(async ({ page }) => {
  expect(page.errorsDuringVisit).toEqual([])
})

test('the gym comes first and the Glofox handoff is a preview', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.choice')).toHaveCount(2)
  for (const choice of await page.locator('.choice').all()) {
    await expect(choice).toBeInViewport({ ratio: 0.99 })
  }
  await page.locator('.choice').first().click()
  await expect(page).toHaveURL(/\/membership\/$/)
  const member = page.locator('header .member')
  const plans = page.getByRole('button', { name: 'View plans on Glofox' })
  await expect(member).toHaveAccessibleName('Member sign-in via Glofox')
  await expect(member).toHaveCSS('border-radius', '0px')
  await page.evaluate(() => document.fonts.ready)
  const buttonStyle = el => {
    const style = getComputedStyle(el)
    return [style.height, style.fontSize, style.fontWeight, style.borderRadius]
  }
  expect(await member.evaluate(buttonStyle)).toEqual(await plans.evaluate(buttonStyle))
  await plans.click()
  await expect(page.getByRole('dialog')).toContainText('unavailable in this preview')
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.locator('header .member').click()
  await expect(page.locator('h1')).toHaveText('Member sign-in')
  await expect(page.locator('input, form')).toHaveCount(0)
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

test('direct routes have no sideways overflow and the navigation works by keyboard', async ({ page }) => {
  for (const path of ['./', 'membership/', 'trainers/', 'trainers/huang-min/', 'enquiry/?trainer=huang-min', 'about/', 'member/', 'privacy/']) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('h1')).toBeVisible()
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
  await page.locator('nav').getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about\/$/)
})
