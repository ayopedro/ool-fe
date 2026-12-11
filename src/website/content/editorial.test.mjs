import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { newestFirst } from './editorial.ts';

test('editorial entries are sorted newest first without changing the saved order', () => {
  const entries = [
    { id: 'old', date: '2025-01-02' },
    { id: 'new', date: '2026-11-28' },
    { id: 'middle', date: '2026-01-01' },
  ];
  assert.deepEqual(
    newestFirst(entries).map((entry) => entry.id),
    ['new', 'middle', 'old'],
  );
  assert.equal(entries[0].id, 'old');
});
