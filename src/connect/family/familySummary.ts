/** The one line under "Family" on the profile, from what's there. */
export function familySummary({
  waiting,
  spouse,
  children,
  parents,
}: {
  waiting: number;
  spouse: string | null;
  children: number;
  parents: number;
}) {
  if (waiting) return 'Someone is waiting for you to confirm';
  const parts = [
    spouse ? `Married to ${spouse}` : null,
    children ? `${children} ${children === 1 ? 'child' : 'children'}` : null,
    parents ? `${parents} ${parents === 1 ? 'parent' : 'parents'}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'Your spouse, your children and their birthdays';
}
