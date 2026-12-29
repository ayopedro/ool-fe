import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clockTime, meetingLabel } from './format.ts';

test('times read the way the rest of the site writes them', () => {
  assert.equal(clockTime('19:00'), '7pm');
  assert.equal(clockTime('19:30'), '7:30pm');
  assert.equal(clockTime('09:05'), '9:05am');
  assert.equal(clockTime('00:00'), '12am');
  assert.equal(clockTime('12:00'), '12pm');
});

test('the church time zone goes unsaid', () => {
  const friday = { meetingDayOfWeek: 5, meetingStartTime: '19:00' };
  assert.equal(meetingLabel({ ...friday, timezone: 'Europe/London' }), 'Fridays at 7pm');
  assert.equal(
    meetingLabel({ ...friday, timezone: 'Africa/Lagos' }),
    'Fridays at 7pm (Africa/Lagos)',
  );
});
