import type { Entry } from '../../common/content/schema';
import { type EventForm, empty } from '../../common/calendar/eventForm';
import { emptyWhen, resolveWhen, whenLabel } from '../../common/content/eventSpan';
import { whenFromEvent } from '../content/eventWhen';

export const FIELDS = [
  'title',
  'date',
  'times',
  'location',
  'description',
  'imageUrl',
  'imageAlt',
  'calendarUrl',
  'registrationUrl',
];

export function formValues(entry: Entry | 'new'): EventForm {
  if (entry === 'new') return empty;
  const { title, location, description, image, imageAlt, calendarUrl, registrationUrl } = entry;
  return { title, location, description, image, imageAlt, calendarUrl, registrationUrl };
}

export function initialWhen(entry: Entry | 'new') {
  return entry === 'new' ? emptyWhen : whenFromEvent({ ...entry, date: entry.date ?? '' });
}

/** The custom time label, kept only when it differs from what the start and end would show. */
export function initialShownAs(entry: Entry | 'new') {
  if (entry === 'new' || !entry.times) return '';
  const resolved = resolveWhen(initialWhen(entry), Boolean(entry.repeat));
  const worked = 'error' in resolved ? '' : whenLabel(resolved);
  return entry.times !== worked ? entry.times : '';
}
