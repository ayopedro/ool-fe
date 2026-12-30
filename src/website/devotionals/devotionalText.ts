/** "Friday, 1 January 2027". */
export function formatDevotionalDay(date: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** A verse without the quote marks around it, if it came with them. */
export function unquoted(text: string) {
  return /^["“][^"“”]*["”]$/.test(text) ? text.slice(1, -1) : text;
}
