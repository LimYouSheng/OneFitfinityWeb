import { test } from 'node:test'
import assert from 'node:assert/strict'
import { destination } from '../src/prefetch.js'

for (const base of ['/', '/OneFitfinityWeb/']) {
  test('prefetch is limited to public pages under ' + base, () => {
    const page = new URL('https://example.org' + base + 'about/')
    const target = href => destination(href, page, base)
    for (const route of ['', 'membership/', 'trainers/', 'trainers/huang-min/']) {
      assert.equal(target(base + route), base + route)
    }
    assert.equal(target(base + 'membership/#plans'), base + 'membership/')
    if (base !== '/') assert.equal(target('/membership/'), undefined)
    for (const href of [
      '#main', page.href, base + 'about/#journey', base + 'member/', base + 'privacy/',
      base + 'trainers/?goal=mobility', base + 'enquiry/?trainer=alan', base + 'content/trainers.json',
      base + 'trainers/alan/action/', 'https://another.example' + base + 'membership/',
      'https://app.glofox.com/portal/', 'mailto:hello@example.org',
    ]) assert.equal(target(href), undefined, href)
  })
}
