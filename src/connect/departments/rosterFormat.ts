export type Member = { id: string; firstName: string; lastName: string };

/** "Sat 6 Dec" from YYYY-MM-DD. */
export { weekdayDate as shortDate } from '../../common/lib/dates.ts';

export const cell = (date: string, role: string) => `${date}|${role}`;
