import {
  type LucideIcon,
  Church,
  CalendarDays,
  HandHeart,
  Users,
  House,
  Cake,
  Heart,
  ClipboardList,
} from 'lucide-react';
import type { CalendarItem } from './api/calendar';

export type Category = 'services' | 'church' | 'outreach' | 'teams' | 'fellowship' | 'celebrations';

export const CATEGORIES: {
  key: Category;
  label: string;
  icon: LucideIcon;
  membersOnly?: boolean;
}[] = [
  { key: 'services', label: 'Services', icon: Church },
  { key: 'church', label: 'Church events', icon: CalendarDays },
  { key: 'outreach', label: 'Outreach', icon: HandHeart },
  { key: 'teams', label: 'Departments & groups', icon: Users },
  { key: 'fellowship', label: 'House fellowship', icon: House, membersOnly: true },
  { key: 'celebrations', label: 'Celebrations', icon: Cake, membersOnly: true },
];

export function categoryOf(item: CalendarItem): Category {
  if (item.kind === 'fellowship') return 'fellowship';
  if (item.kind === 'birthday' || item.kind === 'anniversary') return 'celebrations';
  if (item.kind === 'duty') return 'teams';
  if (item.isCsr) return 'outreach';
  if (item.host) return 'teams';
  return item.repeats || item.replaces ? 'services' : 'church';
}

/** "9am" or "7:30pm" from HH:mm. */
export function shortTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'pm' : 'am';
  return `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${suffix}`;
}

export function iconFor(item: CalendarItem) {
  if (item.kind === 'anniversary') return Heart;
  if (item.kind === 'duty') return ClipboardList;
  return CATEGORIES.find((category) => category.key === categoryOf(item))?.icon ?? CalendarDays;
}
