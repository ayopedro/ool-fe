/** Turns "12.50" or "£12" into pence, or null when it isn't a usable amount (£1 to £10,000). */
export function toPence(value: string) {
  const cleaned = value.replace(/[£,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const pence = Math.round(Number(cleaned) * 100);
  return pence >= 100 && pence <= 1_000_000 ? pence : null;
}
