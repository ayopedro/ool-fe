import type { PrayerWallStatus } from '../../common/prayer/api/prayer';

export type Status = PrayerWallStatus;

export function timeAgo(value: string) {
  const date = new Date(value);
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  for (const [unit, size] of [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ] as const) {
    if (Math.abs(seconds) >= size)
      return Math.abs(seconds) >= 86400 * 7
        ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
        : format.format(Math.round(seconds / size), unit);
  }
  return 'just now';
}
