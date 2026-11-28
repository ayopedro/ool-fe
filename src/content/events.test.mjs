import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { formatEventDate, upcomingEvents } from './events.ts'

test('upcoming events include today, exclude past events, and sort without mutating the source', () => {
  const entries = [
    { id: 'later', date: '2026-12-01' },
    { id: 'past', date: '2026-11-27' },
    { id: 'today', date: '2026-11-28' },
    { id: 'missing', date: '' },
  ]
  assert.deepEqual(upcomingEvents(entries, new Date(2026, 10, 28, 23, 30)).map((item) => item.id), ['today', 'later'])
  assert.equal(entries[0].id, 'later')
})

test('event dates display independently of browser timezone', () => {
  assert.equal(formatEventDate('2026-11-28'), '28 November 2026')
})
