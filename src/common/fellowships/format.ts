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

export const MODE_LABELS = {
  ONLINE: 'Online',
  HYBRID: 'Online and in person',
  IN_PERSON: 'In person',
} as const;

/** Purples, blues, teals, greens and pinks that sit well with the brand. */
const COVER_HUES = [268, 250, 222, 200, 176, 150, 322, 292];

/**
 * What GroupCover needs to draw a fellowship's cover: a shade of its own, the same every time,
 * so neighbouring cards differ.
 */
export function fellowshipCover(fellowship: Pick<Fellowship, 'id' | 'name'>) {
  let hash = 0;
  for (const character of fellowship.id) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  const hue = String(COVER_HUES[Math.abs(hash) % COVER_HUES.length]);
  return { id: fellowship.id, name: fellowship.name, image: '', hue };
}
