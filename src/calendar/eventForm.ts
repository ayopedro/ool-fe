import type { Entry } from '../content/schema';
import { z } from 'zod';

export type EventView = 'upcoming' | 'past' | 'all';

export const VIEWS: { value: EventView; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
];

export const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/** Over: a one-off event after its last day, or a repeating one with no more dates. */
export const isPast = (item: Entry, today: string) =>
  item.repeat ? !item.nextDate : (item.endDate || item.date) < today;

export const empty = {
  title: '',
  location: '',
  description: '',
  image: '',
  imageAlt: '',
  calendarUrl: '',
  registrationUrl: '',
};

export const optionalUrl = z
  .string()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, 'Enter a link beginning with http:// or https://.');

export const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  location: z.string().max(500),
  description: z.string().max(5000),
  image: optionalUrl,
  imageAlt: z.string().max(500),
  calendarUrl: optionalUrl,
  registrationUrl: optionalUrl,
});

export type EventForm = z.infer<typeof schema>;

export type PendingEvent = {
  id: string;
  title: string;
  date: string;
  times: string;
  status: 'DRAFT' | 'PENDING_APPROVAL';
};
