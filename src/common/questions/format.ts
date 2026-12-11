import type { QuestionStatus, StaffQuestion } from './api/questions';

export const dateLabel = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(value),
  );

export const when = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));

export const STATUS_LABELS: Record<QuestionStatus, string> = {
  NEW: 'New',
  ANSWERED: 'Answered',
  ARCHIVED: 'Archived',
};

export function askerLabel(asker: StaffQuestion['asker']) {
  if (asker.kind === 'anonymous-member') return 'A member (anonymous)';
  if (asker.kind === 'anonymous') return 'Anonymous visitor';
  const name = asker.name ?? (asker.kind === 'member' ? 'A member' : 'A visitor');
  return asker.kind === 'visitor' ? `${name} (visitor)` : name;
}
