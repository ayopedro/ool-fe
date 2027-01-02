import { plainEmphasis } from '../text/emphasis.ts';
import type { Entry } from './schema';
import { isOnNow } from './eventSpan.ts';

/**
 * Events from today on, soonest first, including ones over several days that are still running.
 * A repeating event appears once, on its next date (`date` is set to that date; `firstDate`
 * keeps the original).
 */
export function upcomingEvents(events: Entry[], now = new Date()): Entry[] {
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return events
    .map((event) =>
      event.repeat ? { ...event, firstDate: event.date, date: event.nextDate ?? '' } : event,
    )
    .filter(
      (event) =>
        /^\d{4}-\d{2}-\d{2}$/.test(event.date) &&
        (event.date >= today || Boolean(event.endDate && event.endDate >= today)),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Feature a replacement when its regular service has no earlier upcoming occurrence. */
export function homepageEvent(events: Entry[], now = new Date()): Entry | undefined {
  const upcoming = upcomingEvents(events, now);
  const regularEvents = new Map(
    events.filter((event) => event.repeat).map((event) => [event.id, event]),
  );
  const replacement = upcoming.find((event) => {
    const regular = regularEvents.get(event.replacesEventId);
    return regular && (!regular.nextDate || regular.nextDate > event.date);
  });
  return replacement ?? upcoming[0];
}

function localDay(now: Date) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * "Happening today", "On now", "Tomorrow" or "Upcoming event", so an event on today's date is
 * never called upcoming. An event over several days is "On now" until its last day.
 */
export function eventTiming(
  date: string,
  now = new Date(),
  endDate?: string | null,
): { label: string; today: boolean } {
  const today = localDay(now);
  if (isOnNow(date, endDate, today))
    return { label: date === today ? 'Starts today' : 'On now', today: true };
  if (date === today) return { label: 'Happening today', today: true };
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (date === localDay(tomorrow)) return { label: 'Tomorrow', today: false };
  return { label: 'Upcoming event', today: false };
}

export function formatEventDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function announcementPreview(body: string): string {
  const characters = Array.from(plainEmphasis(body).replace(/\s+/g, ' ').trim());
  return characters.length > 200
    ? `${characters.slice(0, 200).join('').trimEnd()}…`
    : characters.join('');
}
