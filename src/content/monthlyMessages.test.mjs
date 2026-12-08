import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { pastorDeskEntry, plainText } from './monthlyMessages.ts';

const body = [
  {
    _type: 'block',
    children: [{ text: 'Grace and peace to you ' }, { text: 'this December.' }],
  },
  { _type: 'image' },
  { _type: 'block', children: [{ text: 'Let us   end the year in prayer.' }] },
];

test('reads the text of a message, skipping images', () => {
  assert.equal(
    plainText(body),
    'Grace and peace to you this December. Let us end the year in prayer.',
  );
  assert.equal(plainText(null), '');
});

test("a monthly message becomes a pastor's desk entry", () => {
  const entry = pastorDeskEntry({
    id: 'm1',
    title: 'A word for December',
    date: '2026-12-01',
    excerpt: null,
    body,
    image: null,
    imageAlt: null,
  });
  assert.equal(entry.date, '2026-12-01');
  assert.equal(
    entry.excerpt,
    'Grace and peace to you this December. Let us end the year in prayer.',
  );
  assert.equal(entry.autoExcerpt, 'true');
});

test('uses its own summary, the creation time as a date, and shortens long openings', () => {
  const withSummary = pastorDeskEntry({
    id: 'm2',
    title: 'Hope',
    date: '2026-11-03T10:15:00Z',
    excerpt: ' Hold on to hope. ',
    body,
    image: null,
    imageAlt: null,
  });
  assert.equal(withSummary.date, '2026-11-03');
  assert.equal(withSummary.excerpt, 'Hold on to hope.');
  assert.equal(withSummary.autoExcerpt, undefined);

  const long = pastorDeskEntry(
    {
      id: 'm3',
      title: 'Long',
      date: null,
      excerpt: '',
      body: [{ _type: 'block', children: [{ text: 'word '.repeat(60) }] }],
      image: null,
      imageAlt: null,
    },
    '2026-12-01',
  );
  assert.equal(long.date, '2026-12-01');
  assert.ok(long.excerpt.length <= 178 && long.excerpt.endsWith('…'));
});
