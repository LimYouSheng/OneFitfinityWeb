import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gymHours, openingHours } from '../src/openingHours.js'

test('no inferred times and no incomplete weeks', () => {
  assert.deepEqual(gymHours(null), [])
  assert.throws(() => gymHours({ Monday: null }))
})

test('group consecutive days for display and keep exact times for search', () => {
  const day = ['07:30', '22:00']
  const week = { Monday: day, Tuesday: day, Wednesday: day, Thursday: day, Friday: day, Saturday: day, Sunday: day }
  assert.equal(gymHours(week)[0].label, 'Daily')
  const groups = gymHours({ ...week, Saturday: ['08:00', '16:00'], Sunday: null })
  assert.deepEqual(groups.map(g => [g.label, g.time]), [
    ['Mon–Fri', '07:30–22:00'], ['Saturday', '08:00–16:00'], ['Sunday', 'Closed'],
  ])
  assert.equal(groups[0].specification.dayOfWeek.length, 5)
  assert.equal(groups[1].specification.closes, '16:00')
  assert.equal(groups[2].specification.opens, groups[2].specification.closes)
  assert.throws(() => gymHours({ ...week, Friday: ['18:00', '10:00'] }))
})

test('midnight is the end of each open day, including Sunday', () => {
  assert.deepEqual(openingHours.map(g => [g.label, g.time]), [['Daily', '05:00–midnight']])
  const { opens, closes, dayOfWeek } = openingHours[0].specification
  assert.equal(opens, '05:00')
  assert.equal(closes, '00:00')
  assert.equal(dayOfWeek.length, 7)
})

test('visiting information and structured data omit unconfirmed hours together', async () => {
  for (const page of ['index', 'membership/index', 'about/index', 'trainers/index']) {
    const html = await readFile('dist/' + page + '.html', 'utf8')
    const count = page === 'index' || page === 'about/index' ? 2 : 1
    assert.equal(html.split('Opening hours (SGT)').length - 1, openingHours.length ? count : 0)
    assert.equal(html.includes('"openingHoursSpecification"'), openingHours.length > 0)
    for (const group of openingHours) assert.ok(html.includes(group.time))
  }
})
