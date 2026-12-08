import test from 'node:test';
import assert from 'node:assert/strict';
import { isOnNow, resolveWhen, spanLabel, whenLabel } from './eventSpan.ts';

const when = (startDate, startTime = '', endDate = '', endTime = '') => ({
  startDate,
  startTime,
  endDate,
  endTime,
});

test('events without times are all day, or over several days', () => {
  const one = resolveWhen(when('2026-12-14'), false);
  assert.deepEqual(one, {
    date: '2026-12-14',
    startTime: null,
    endDate: null,
    durationMinutes: null,
  });
  assert.equal(whenLabel(one), 'All day');
  const convention = resolveWhen(when('2026-12-14', '', '2026-12-16'), false);
  assert.equal(convention.endDate, '2026-12-16');
  assert.equal(whenLabel(convention), '3 days');
});

test('times work out the length, even past midnight and over several days', () => {
  const service = resolveWhen(when('2026-12-14', '19:00', '', '21:00'), false);
  assert.equal(service.durationMinutes, 120);
  assert.equal(whenLabel(service), '7pm - 9pm');
  const vigil = resolveWhen(when('2026-12-11', '22:00', '2026-12-12', '02:00'), false);
  assert.equal(vigil.durationMinutes, 240);
  assert.equal(whenLabel(vigil), 'Fri 10pm - Sat 2am');
  // A weekly vigil can't have a last day, so an earlier end time means after midnight.
  const weekly = resolveWhen(when('2026-12-11', '22:00', '2026-12-14', '02:00'), true);
  assert.deepEqual(weekly, {
    date: '2026-12-11',
    startTime: '22:00',
    endDate: null,
    durationMinutes: 240,
  });
});

test('refuses ends before the start and events longer than a month', () => {
  assert.ok('error' in resolveWhen(when('2026-12-14', '', '2026-12-13'), false));
  assert.ok('error' in resolveWhen(when('2026-12-14', '19:00', '', '18:00'), false));
  assert.ok('error' in resolveWhen(when('2026-12-01', '', '2027-01-05'), false));
  assert.ok('error' in resolveWhen(when(''), false));
});

test('dates read naturally, and an event is on now while it runs', () => {
  assert.equal(spanLabel('2026-12-14'), '14 December 2026');
  assert.equal(spanLabel('2026-12-14', '2026-12-16'), '14-16 December 2026');
  assert.equal(spanLabel('2026-11-28', '2026-12-02'), '28 November - 2 December 2026');
  assert.equal(spanLabel('2026-12-30', '2027-01-01'), '30 December 2026 - 1 January 2027');
  assert.equal(isOnNow('2026-12-14', '2026-12-16', '2026-12-15'), true);
  assert.equal(isOnNow('2026-12-14', '2026-12-16', '2026-12-17'), false);
  assert.equal(isOnNow('2026-12-14', null, '2026-12-14'), false);
});
