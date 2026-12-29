import type { Fellowship } from './api/types';

export const meetingDays = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function meetingDay(day: number) {
  return meetingDays[day] ?? 'Weekly';
}

export function leaderName(fellowship: Fellowship) {
  return fellowship.leader?.displayName ?? 'Not yet assigned';
}

/** The church's own time zone, which doesn't need saying. */
export const CHURCH_TIMEZONE = 'Europe/London';

/** "19:00" as "7pm", "19:30" as "7:30pm", the way the site writes times. */
export function clockTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  if (!Number.isFinite(hours)) return time;
  const suffix = hours < 12 ? 'am' : 'pm';
  const hour = hours % 12 || 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, '0')}${suffix}` : `${hour}${suffix}`;
}

/** "Fridays at 7pm", naming the time zone only when it isn't the church's. */
export function meetingLabel(
  fellowship: Pick<Fellowship, 'meetingDayOfWeek' | 'meetingStartTime' | 'timezone'>,
) {
  const zone =
    fellowship.timezone && fellowship.timezone !== CHURCH_TIMEZONE
      ? ` (${fellowship.timezone})`
      : '';
  return `${meetingDay(fellowship.meetingDayOfWeek)}s at ${clockTime(fellowship.meetingStartTime)}${zone}`;
}

export function safeMeetingUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}
