import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'silent',
});
const month = await server.ssrLoadModule('/src/common/calendar/month.ts');
const repeat = await server.ssrLoadModule('/src/common/calendar/repeat.ts');
test.after(() => server.close());

test('month grids start on Monday and cover whole weeks', () => {
  const grid = month.monthGrid('2026-12');
  assert.equal(grid.from, '2026-11-30');
  assert.equal(grid.to, '2027-01-03');
  assert.equal(grid.weeks.length, 5);
  assert.ok(grid.weeks.every((week) => week.length === 7));
  assert.equal(month.monthGrid('2027-02').weeks.length, 4);
});

test('months move across years', () => {
  assert.equal(month.addMonths('2026-12', 1), '2027-01');
  assert.equal(month.addMonths('2026-01', -1), '2025-12');
  assert.equal(month.isMonth('2026-13'), false);
  assert.equal(month.isMonth('2026-07'), true);
});

test('repeat labels match how the API repeats events', () => {
  assert.equal(repeat.repeatLabel('WEEKLY', '2026-12-06'), 'Every Sunday');
  assert.equal(repeat.repeatLabel('FORTNIGHTLY', '2026-12-02'), 'Every other Wednesday');
  assert.equal(repeat.repeatLabel('MONTHLY', '2026-12-06'), 'First Sunday of every month');
  assert.equal(repeat.repeatLabel('MONTHLY', '2026-11-29'), 'Last Sunday of every month');
  assert.equal(repeat.repeatLabel('', '2026-12-06'), '');
  assert.deepEqual(repeat.repeatBody(repeat.noRepeat), {
    repeat: null,
    repeatUntil: null,
    skipDates: [],
  });
});

test('occursOn matches the API repeat rules', () => {
  const sunday = {
    date: '2026-11-01',
    repeat: 'WEEKLY',
    repeatUntil: '',
    skipDates: '2026-12-13',
  };
  assert.equal(repeat.occursOn(sunday, '2026-12-06'), true);
  assert.equal(repeat.occursOn(sunday, '2026-12-07'), false);
  assert.equal(repeat.occursOn(sunday, '2026-12-13'), false);
  assert.equal(repeat.occursOn(sunday, '2026-10-25'), false);
  assert.equal(repeat.occursOn({ date: '2026-11-04', repeat: 'FORTNIGHTLY' }, '2026-12-02'), true);
  assert.equal(repeat.occursOn({ date: '2026-11-04', repeat: 'FORTNIGHTLY' }, '2026-12-09'), false);
  const firstSunday = { date: '2026-12-06', repeat: 'MONTHLY' };
  assert.equal(repeat.occursOn(firstSunday, '2027-01-03'), true);
  assert.equal(repeat.occursOn(firstSunday, '2027-01-10'), false);
  const lastSunday = { date: '2026-11-29', repeat: 'MONTHLY' };
  assert.equal(repeat.occursOn(lastSunday, '2026-12-27'), true);
  assert.equal(repeat.occursOn(lastSunday, '2027-02-28'), true);
  assert.equal(repeat.occursOn(lastSunday, '2027-02-21'), false);
  assert.equal(repeat.occursOn({ date: '2026-12-06' }, '2026-12-06'), false);
});

test('rota spans list their months and read as one title', () => {
  assert.deepEqual(month.monthsFrom('2026-11', 3), ['2026-11', '2026-12', '2027-01']);
  assert.equal(month.monthsTitle(['2027-03']), 'March 2027');
  assert.equal(month.monthsTitle(['2027-03', '2027-04', '2027-05']), 'March to May 2027');
  assert.equal(month.monthsTitle(['2026-12', '2027-01']), 'December 2026 to January 2027');
});
