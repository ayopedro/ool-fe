/** Date helpers for the month calendar. Dates are YYYY-MM-DD strings; weeks start on Monday. */

const pad = (value: number) => String(value).padStart(2, '0');

export function localToday(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function toTime(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date);
}

function toDay(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(day: string, days: number) {
  return toDay(toTime(day) + days * 86_400_000);
}

/** A month (YYYY-MM) shifted by some months. */
export function addMonths(month: string, months: number) {
  const [year, value] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, value - 1 + months, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function isMonth(value: string | null): value is string {
  return Boolean(value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value));
}

/** The weeks (Monday to Sunday) that cover a month, for a grid. */
export function monthGrid(month: string) {
  const first = `${month}-01`;
  const [year, value] = month.split('-').map(Number);
  const last = toDay(Date.UTC(year, value, 0));
  const mondayOffset = (new Date(toTime(first)).getUTCDay() + 6) % 7;
  const from = addDays(first, -mondayOffset);
  const sundayOffset = (7 - new Date(toTime(last)).getUTCDay()) % 7;
  const to = addDays(last, sundayOffset);
  const weeks: string[][] = [];
  for (let day = from; day <= to; day = addDays(day, 7))
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(day, index)));
  return { from, to, first, last, weeks };
}

export function monthTitle(month: string) {
  const [year, value] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, value - 1, 1)));
}

/** The months from one month (YYYY-MM) for a count of months. */
export function monthsFrom(month: string, count: number) {
  return Array.from({ length: Math.max(1, count) }, (_, index) => addMonths(month, index));
}

/** "March 2027", "March to May 2027" or "December 2026 to February 2027". */
export function monthsTitle(months: string[]) {
  const first = months[0];
  const last = months[months.length - 1];
  if (first === last) return monthTitle(first);
  const name = (month: string) =>
    new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(
      new Date(`${month}-01T00:00:00Z`),
    );
  return first.slice(0, 4) === last.slice(0, 4)
    ? `${name(first)} to ${monthTitle(last)}`
    : `${monthTitle(first)} to ${monthTitle(last)}`;
}

export function dayTitle(day: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(toTime(day)));
}

export const WEEKDAY_HEADINGS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
