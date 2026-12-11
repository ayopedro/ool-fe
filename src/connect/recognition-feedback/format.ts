import type { RecipientType } from '../../common/recognition-feedback/api/recognition-feedback';

export const recipientLabels: Record<RecipientType, { tab: string; search: string; noun: string }> =
  {
    MEMBER: { tab: 'A person', search: 'Search by name', noun: 'a church member' },
    GROUP: { tab: 'A group', search: 'Search groups', noun: 'the group' },
    DEPARTMENT: { tab: 'A department', search: 'Search departments', noun: 'the department' },
    FELLOWSHIP: {
      tab: 'A house fellowship',
      search: 'Search house fellowships',
      noun: 'the house fellowship',
    },
  };

export function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}
