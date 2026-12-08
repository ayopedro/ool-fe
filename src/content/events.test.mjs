import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { announcementPreview, formatEventDate, homepageEvent, upcomingEvents } from './events.ts';

test('upcoming events include today, exclude past events, and sort without mutating the source', () => {
  const entries = [
    { id: 'later', date: '2026-12-01' },
    { id: 'past', date: '2026-11-27' },
    { id: 'today', date: '2026-11-28' },
    { id: 'missing', date: '' },
  ];
  assert.deepEqual(
    upcomingEvents(entries, new Date(2026, 10, 28, 23, 30)).map((item) => item.id),
    ['today', 'later'],
  );
  assert.equal(entries[0].id, 'later');
});

test('homepage features a replacement when it is the next occurrence of its service', () => {
  const now = new Date(2026, 11, 3);
  const regular = {
    id: 'sunday',
    date: '2026-01-04',
    repeat: 'WEEKLY',
    nextDate: '2026-12-13',
  };
  const earlier = { id: 'prayer', date: '2026-12-04' };
  const special = {
    id: 'thanksgiving',
    date: '2026-12-06',
    replacesEventId: 'sunday',
  };
  assert.equal(homepageEvent([earlier, regular, special], now)?.id, 'thanksgiving');
  assert.equal(
    homepageEvent(
      [earlier, { ...regular, nextDate: '2026-12-06' }, { ...special, date: '2026-12-13' }],
      now,
    )?.id,
    'prayer',
  );
  assert.equal(
    homepageEvent([earlier, { ...special, date: '2026-12-02' }, regular], now)?.id,
    'prayer',
  );
  assert.equal(
    homepageEvent([earlier, { ...special, replacesEventId: 'missing' }], now)?.id,
    'prayer',
  );
  assert.equal(
    homepageEvent([earlier, { ...regular, nextDate: '' }, special], now)?.id,
    'thanksgiving',
  );
  assert.equal(homepageEvent([], now), undefined);
});

test('homepage picks the earliest replacement and keeps an ongoing replacement visible', () => {
  const now = new Date(2026, 11, 6);
  const regular = {
    id: 'sunday',
    date: '2026-01-04',
    repeat: 'WEEKLY',
    nextDate: '2026-12-20',
  };
  const ongoing = {
    id: 'weekend',
    date: '2026-12-05',
    endDate: '2026-12-07',
    replacesEventId: 'sunday',
  };
  const later = { id: 'later', date: '2026-12-13', replacesEventId: 'sunday' };
  assert.equal(homepageEvent([later, regular, ongoing], now)?.id, 'weekend');
});

test('event dates display independently of browser timezone', () => {
  assert.equal(formatEventDate('2026-11-28'), '28 November 2026');
});

test('announcement previews retain short text and clip long text including unbroken and unicode content', () => {
  assert.equal(announcementPreview('  A short\n announcement.  '), 'A short announcement.');
  assert.equal(announcementPreview('x'.repeat(200)), 'x'.repeat(200));
  assert.equal(announcementPreview('x'.repeat(201)), `${'x'.repeat(200)}…`);
  assert.equal(announcementPreview('🌱'.repeat(201)), `${'🌱'.repeat(200)}…`);
});
