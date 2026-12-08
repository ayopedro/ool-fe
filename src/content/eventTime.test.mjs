import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { clockLabel, timesLabel } from './eventTime.ts';

test('reads a clock time the way people write it', () => {
  assert.equal(clockLabel('19:00'), '7pm');
  assert.equal(clockLabel('09:30'), '9:30am');
  assert.equal(clockLabel('12:00'), '12pm');
  assert.equal(clockLabel('00:15'), '12:15am');
});

test('adds the end time when the event has a length', () => {
  assert.equal(timesLabel('19:00'), '7pm');
  assert.equal(timesLabel('19:00', 120), '7pm - 9pm');
  assert.equal(timesLabel('09:00', 105), '9am - 10:45am');
  assert.equal(timesLabel('23:30', 60), '11:30pm - 12:30am');
  assert.equal(timesLabel(''), '');
});
