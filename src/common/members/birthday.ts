/**
 * Members give their birthday (day and month) and an age range, never their year of birth.
 * The same choices as the app's.
 */
export const AGE_BANDS = [
  ['UNDER_18', '15 to 17'],
  ['AGE_18_24', '18 to 24'],
  ['AGE_25_34', '25 to 34'],
  ['AGE_35_44', '35 to 44'],
  ['AGE_45_54', '45 to 54'],
  ['AGE_55_PLUS', '55 or over'],
] as const;

export type AgeBand = (typeof AGE_BANDS)[number][0];
export const AGE_BAND_VALUES = AGE_BANDS.map(([value]) => value) as [AgeBand, ...AgeBand[]];

export function ageBandLabel(band: string | null | undefined) {
  return AGE_BANDS.find(([value]) => value === band)?.[1] ?? null;
}

export const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, index, 1)),
  ),
);

/** Days in a month of a leap year, so 29 February can be chosen. */
export const daysIn = (month: number) => new Date(Date.UTC(2000, month, 0)).getUTCDate();

/** "MM-DD" from the month and day chosen (as form strings), or null for none. */
export function joinBirthday(month: string, day: string) {
  if (!month || !day) return null;
  return `${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/** The month and day of a saved "MM-DD", as form strings. */
export function splitBirthday(birthday: string | null | undefined) {
  const match = birthday ? /^(\d{2})-(\d{2})$/.exec(birthday) : null;
  return match
    ? { birthMonth: String(Number(match[1])), birthDay: String(Number(match[2])) }
    : { birthMonth: '', birthDay: '' };
}

/** A real day of the chosen month, or both left empty. */
export function birthdayProblem(month: string, day: string) {
  if (!month && !day) return null;
  if (!month) return 'Choose the month.';
  if (!day) return 'Choose the day.';
  return Number(day) <= daysIn(Number(month))
    ? null
    : `${MONTHS[Number(month) - 1]} has ${daysIn(Number(month))} days.`;
}

/** "14 March", for showing a saved birthday. */
export function birthdayLabel(birthday: string | null | undefined) {
  const { birthMonth, birthDay } = splitBirthday(birthday);
  return birthMonth ? `${birthDay} ${MONTHS[Number(birthMonth) - 1]}` : null;
}
