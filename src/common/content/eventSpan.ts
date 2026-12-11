import { clockLabel, timesLabel } from './eventTime.ts';

/** From our own parish up to the worldwide church. */
export const EVENT_LEVELS = [
  'PARISH',
  'AREA',
  'ZONE',
  'PROVINCE',
  'REGION',
  'NATIONAL',
  'CONTINENTAL',
  'GLOBAL',
] as const;
export type EventLevel = (typeof EVENT_LEVELS)[number];
export const LEVEL_LABELS: Record<EventLevel, string> = {
  PARISH: 'Parish',
  AREA: 'Area',
  ZONE: 'Zone',
  PROVINCE: 'Province',
  REGION: 'Region',
  NATIONAL: 'National',
  CONTINENTAL: 'Continental',
  GLOBAL: 'Global',
};
export const isEventLevel = (value: unknown): value is EventLevel =>
  EVENT_LEVELS.includes(value as EventLevel);

/** "National", "Global"…, or null for our own parish events, which need no label. */
export const levelLabel = (level: string | null | undefined) =>
  isEventLevel(level) && level !== 'PARISH' ? LEVEL_LABELS[level] : null;

/** What the event form asks: the first day and, optionally, a start time, last day and end time. */
export type When = {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
};
export const emptyWhen: When = {
  startDate: '',
  startTime: '',
  endDate: '',
  endTime: '',
};

export type ResolvedWhen = {
  date: string;
  startTime: string | null;
  endDate: string | null;
  durationMinutes: number | null;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const DAY_MINUTES = 24 * 60;

function dayNumber(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date) / 86_400_000;
}

/** Minutes on the wall clock, so 10pm to 2am is four hours. */
function wallMinutes(day: string, time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return dayNumber(day) * DAY_MINUTES + hours * 60 + minutes;
}

export const daysIn = (date: string, endDate: string) => dayNumber(endDate) - dayNumber(date) + 1;

/**
 * Turns the form into what's saved. Times are optional: without them it's an all-day event,
 * over several days when there's a later last day. A repeating event stays within a day, so an
 * end time before its start time means it runs past midnight.
 */
export function resolveWhen(when: When, repeating: boolean): ResolvedWhen | { error: string } {
  if (!DAY.test(when.startDate)) return { error: 'Choose the day it starts.' };
  const startTime = TIME.test(when.startTime) ? when.startTime : null;
  const lastDay = !repeating && DAY.test(when.endDate) ? when.endDate : when.startDate;
  if (lastDay < when.startDate) return { error: 'It can’t end before it starts.' };
  if (daysIn(when.startDate, lastDay) > 31) return { error: 'An event can last a month at most.' };
  let durationMinutes: number | null = null;
  if (startTime && TIME.test(when.endTime)) {
    durationMinutes = wallMinutes(lastDay, when.endTime) - wallMinutes(when.startDate, startTime);
    if (repeating && durationMinutes <= 0) durationMinutes += DAY_MINUTES;
    if (durationMinutes <= 0) return { error: 'It can’t end before it starts.' };
    if (durationMinutes < 5) return { error: 'An event lasts at least 5 minutes.' };
  }
  return {
    date: when.startDate,
    startTime,
    endDate: lastDay > when.startDate ? lastDay : null,
    durationMinutes,
  };
}

const weekday = (day: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(dayNumber(day) * 86_400_000));

/** How the time reads on the website: "7pm – 9pm", "All day", "3 days", "Fri 10pm – Sat 2am". */
export function whenLabel(when: ResolvedWhen) {
  const { date, startTime, endDate, durationMinutes } = when;
  if (!startTime) return endDate ? `${daysIn(date, endDate)} days` : 'All day';
  if (!endDate) return timesLabel(startTime, durationMinutes);
  if (!durationMinutes) return `From ${clockLabel(startTime)} ${weekday(date)}`;
  const end = (wallMinutes(date, startTime) + durationMinutes) % DAY_MINUTES;
  const endTime = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
  return `${weekday(date)} ${clockLabel(startTime)} – ${weekday(endDate)} ${clockLabel(endTime)}`;
}

const formatDay = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(
    new Date(dayNumber(day) * 86_400_000),
  );

/** "14 December 2026", "14–16 December 2026", "28 November – 2 December 2026". */
export function spanLabel(date: string, endDate?: string | null) {
  const full = { day: 'numeric', month: 'long', year: 'numeric' } as const;
  if (!endDate || endDate <= date) return formatDay(date, full);
  if (date.slice(0, 7) === endDate.slice(0, 7))
    return `${Number(date.slice(8))}–${formatDay(endDate, full)}`;
  if (date.slice(0, 4) === endDate.slice(0, 4))
    return `${formatDay(date, { day: 'numeric', month: 'long' })} – ${formatDay(endDate, full)}`;
  return `${formatDay(date, full)} – ${formatDay(endDate, full)}`;
}

/** Whether an event over several days has started and not yet finished. */
export const isOnNow = (date: string, endDate: string | null | undefined, today: string) =>
  Boolean(endDate && date <= today && today <= endDate);
