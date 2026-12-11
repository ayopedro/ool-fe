import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { eventStart, localEventStart } from './eventStart.ts';

test('creates an offset-bearing instant using the event timezone and date', () => {
  assert.equal(eventStart('2027-01-15', '10:00', 'Europe/London'), '2027-01-15T10:00:00+00:00');
  assert.equal(eventStart('2027-07-15', '10:00', 'Europe/London'), '2027-07-15T10:00:00+01:00');
  assert.equal(eventStart('2027-07-15', '10:00', 'Asia/Kathmandu'), '2027-07-15T10:00:00+05:45');
  assert.deepEqual(localEventStart('2027-07-15T09:00:00.000Z', 'Europe/London'), {
    date: '2027-07-15',
    time: '10:00',
  });
});

test('requires a valid time zone and handles clock changes explicitly', () => {
  assert.throws(() => eventStart('2027-01-15', '10:00', ''), /time zone/);
  assert.throws(() => eventStart('2027-01-15', '10:00', 'Not/AZone'), /IANA time zone/);
  assert.throws(() => eventStart('2027-03-28', '01:30', 'Europe/London'), /does not exist/);
  assert.throws(() => eventStart('2027-10-31', '01:30', 'Europe/London'), /occurs twice/);
  assert.equal(
    eventStart('2027-10-31', '01:30', 'Europe/London', 'earlier'),
    '2027-10-31T01:30:00+01:00',
  );
  assert.equal(
    eventStart('2027-10-31', '01:30', 'Europe/London', 'later'),
    '2027-10-31T01:30:00+00:00',
  );
  assert.throws(() => eventStart('2027-02-29', '10:00', 'Europe/London'), /valid date/);
});
