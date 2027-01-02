const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** "29 Nov 2026, 19:41": hours and minutes, never seconds (the audit log keeps those). */
export function formatDateTime(value: string | number | Date) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : dateTime.format(date);
}

/** "19:00" as "7pm", "19:30" as "7:30pm", the way the site writes times. */
export function clockTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  if (!Number.isFinite(hours)) return time;
  const suffix = hours < 12 ? 'am' : 'pm';
  const hour = hours % 12 || 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, '0')}${suffix}` : `${hour}${suffix}`;
}

const weekdayDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** "Sat 6 Dec" from YYYY-MM-DD. */
export function weekdayDate(date: string) {
  return weekdayDay.format(new Date(`${date}T00:00:00Z`));
}
