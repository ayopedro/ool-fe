import type { Child } from './types';

/** "Friday 20 December" for a YYYY-MM-DD date. */
export function birthdayDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

/** "Turns 7 today", "Turns 7 tomorrow" or "Turns 7 in 8 days". */
export function birthdayCountdown({ nextBirthday }: Child) {
  const { turning, daysAway } = nextBirthday;
  if (daysAway === 0) return `Turns ${turning} today`;
  if (daysAway === 1) return `Turns ${turning} tomorrow`;
  return `Turns ${turning} in ${daysAway} days`;
}

/** Whole years old on `today` for a YYYY-MM-DD date of birth, or null if blank. */
export function ageFrom(dateOfBirth: string, today = new Date()) {
  if (!dateOfBirth) return null;
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day))
    age--;
  return age;
}
