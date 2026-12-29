import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coveredAmount, dealProgress, dealShift, stackOffset } from './cardStack.ts';

test('the first few cards peek out, the rest sit together', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(stackOffset), [0, 12, 24, 36, 36, 36]);
});

test('a card is covered as the next one slides over it', () => {
  const card = { top: 100, bottom: 400 };
  assert.equal(coveredAmount(card, 500, 112), 0);
  assert.equal(coveredAmount(card, 400, 112), 0);
  assert.equal(coveredAmount(card, 256, 112), 0.5);
  assert.equal(coveredAmount(card, 112, 112), 1);
});

test('a set is dealt as it scrolls into view', () => {
  assert.equal(dealProgress(900, 800), 0);
  assert.equal(dealProgress(800, 800), 0);
  assert.equal(dealProgress(480, 800), 1);
  assert.ok(dealProgress(640, 800) > 0.5);
});

test('cards slide out from the first card of their row', () => {
  assert.equal(dealShift(600, 100, 0), -500);
  assert.equal(dealShift(600, 100, 1), -0);
  assert.equal(dealShift(100, 100, 0.3), -0);
});
