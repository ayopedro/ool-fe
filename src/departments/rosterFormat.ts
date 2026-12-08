export type Member = { id: string; firstName: string; lastName: string };

export function shortDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export const cell = (date: string, role: string) => `${date}|${role}`;
