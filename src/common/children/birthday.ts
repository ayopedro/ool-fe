import { birthdayLabel } from '../members/birthday';
import { childAgeLabel, type Child } from './types';

/** "Friday 20 December" for a YYYY-MM-DD date. */
export function birthdayDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

/** "Today", "Tomorrow" or "In 8 days": no age, since children keep no year of birth. */
export function birthdayCountdown({ daysAway }: { daysAway: number }) {
  if (daysAway === 0) return 'Today';
  if (daysAway === 1) return 'Tomorrow';
  return `In ${daysAway} days`;
}

/** "Girl · 5 to 10 · 14 May · In 8 days". */
export function childSummary(child: Child) {
  const age = child.ageBand ? childAgeLabel(child.ageBand) : child.grownUp ? '18 or over' : null;
  return [
    { MALE: 'Boy', FEMALE: 'Girl', UNSPECIFIED: null }[child.gender],
    age,
    birthdayLabel(child.birthday),
    child.nextBirthday && birthdayCountdown(child.nextBirthday),
  ]
    .filter(Boolean)
    .join(' · ');
}
