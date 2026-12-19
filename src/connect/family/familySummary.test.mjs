import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familySummary } from './familySummary.ts';

const none = { waiting: 0, spouse: null, children: 0, parents: 0 };

test('sums up the family in one line', () => {
  assert.equal(familySummary(none), 'Your spouse, your children and their birthdays');
  assert.equal(
    familySummary({ ...none, spouse: 'Tobi Bello', children: 2 }),
    'Married to Tobi Bello · 2 children',
  );
  assert.equal(familySummary({ ...none, children: 1, parents: 2 }), '1 child · 2 parents');
});

test('puts a waiting spouse request first', () => {
  assert.equal(
    familySummary({ ...none, waiting: 1, spouse: 'Tobi' }),
    'Someone is waiting for you to confirm',
  );
});
