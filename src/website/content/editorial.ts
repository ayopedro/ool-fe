import type { Entry } from '../../common/content/schema';

export function newestFirst(entries: Entry[]): Entry[] {
  return entries.slice().sort((a, b) => b.date.localeCompare(a.date));
}
