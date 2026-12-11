import type { Entry } from './schema';

/** Only link to events that are currently visible on the public events page. */
export function announcementEventPath(
  eventId: string | null | undefined,
  events: Entry[],
): string | null {
  return eventId && events.some((event) => event.id === eventId)
    ? `/events/${encodeURIComponent(eventId)}`
    : null;
}
