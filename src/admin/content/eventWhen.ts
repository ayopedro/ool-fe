import { localEventStart } from '../../common/content/eventStart';
import { emptyWhen, type When } from '../../common/content/eventSpan';

/** The form values for a saved event: its start, and its end worked out from the length or last day. */
export function whenFromEvent(event: {
  date: string;
  startsAt?: string | null;
  startTimezone?: string | null;
  endDate?: string | null;
  durationMinutes?: number | string | null;
}): When {
  const when = {
    ...emptyWhen,
    startDate: event.date,
    endDate: event.endDate ?? '',
  };
  if (!event.startsAt || !event.startTimezone) return when;
  try {
    const start = localEventStart(event.startsAt, event.startTimezone);
    const minutes = Number(event.durationMinutes) || 0;
    if (!minutes) return { ...when, startDate: start.date, startTime: start.time };
    const end = localEventStart(
      new Date(Date.parse(event.startsAt) + minutes * 60_000).toISOString(),
      event.startTimezone,
    );
    return {
      startDate: start.date,
      startTime: start.time,
      endDate: end.date > start.date ? end.date : '',
      endTime: end.time,
    };
  } catch {
    return when;
  }
}
