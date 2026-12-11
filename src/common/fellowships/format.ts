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

export function meetingLabel(fellowship: Fellowship) {
  return `${meetingDay(fellowship.meetingDayOfWeek)}s at ${fellowship.meetingStartTime} (${fellowship.timezone})`;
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
