import { authenticatedRequest } from '../auth/session';

export type CelebrationType = 'BIRTHDAY' | 'WEDDING_ANNIVERSARY';

export type Celebration = {
  memberId: string;
  firstName: string;
  lastName: string;
  name: string;
  type: CelebrationType;
  month: number;
  day: number;
  date: string;
  daysAway: number;
  /** Today's only: you've already shared a post mentioning them. */
  wishedByMe?: boolean;
};

export function localDate(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function getCelebrations(days = 14, now = new Date()) {
  const query = new URLSearchParams({
    days: String(days),
    from: localDate(now),
  });
  return authenticatedRequest<Celebration[]>(`members/celebrations?${query}`);
}

export function greetingFor(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** "Today", "Tomorrow", then "In 2 days", "In 3 days"… */
export function celebrationWhen(item: Pick<Celebration, 'daysAway'>) {
  if (item.daysAway === 0) return 'Today';
  if (item.daysAway === 1) return 'Tomorrow';
  return `In ${item.daysAway} days`;
}

export function celebrationLabel(type: CelebrationType) {
  return type === 'BIRTHDAY' ? 'Birthday' : 'Wedding anniversary';
}

/** A ready-made wish that mentions the person, so they are notified when it is shared. */
export function wishesFor(item: Pick<Celebration, 'name' | 'type' | 'daysAway'>) {
  const when = item.daysAway === 0 ? '' : ' in advance';
  return item.type === 'BIRTHDAY'
    ? `Happy birthday${when}, @${item.name}! 🎉 Praying God blesses you richly in this new year.`
    : `Happy anniversary${when}, @${item.name}! 💍 May God keep strengthening your marriage.`;
}
