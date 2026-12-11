import { authenticatedRequest } from '../../auth/session';

export type ReportKind =
  'MEMBER_POST' | 'FEED_COMMENT' | 'FELLOWSHIP_POST' | 'GROUP_POST' | 'DEPARTMENT_POST' | 'MEMBER';
export type ReportReason =
  'HARASSMENT' | 'HATEFUL' | 'SEXUAL' | 'VIOLENCE' | 'SPAM' | 'PRIVACY' | 'OTHER';
export type ReportOutcome = 'DISMISSED' | 'REMOVED' | 'SUSPENDED' | 'REMOVED_AND_SUSPENDED';

/** In the order people are offered them. */
export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'HARASSMENT', label: 'Bullying or harassment' },
  { value: 'HATEFUL', label: 'Hateful or abusive' },
  { value: 'SEXUAL', label: 'Sexual or inappropriate' },
  { value: 'VIOLENCE', label: 'Threats or violence' },
  { value: 'PRIVACY', label: 'Shares private information' },
  { value: 'SPAM', label: 'Spam or a scam' },
  { value: 'OTHER', label: 'Something else' },
];
export const reasonLabel = (reason: ReportReason) =>
  REPORT_REASONS.find((item) => item.value === reason)?.label ?? reason;

export const OUTCOME_LABELS: Record<ReportOutcome, string> = {
  DISMISSED: 'Dismissed',
  REMOVED: 'Removed',
  SUSPENDED: 'Suspended',
  REMOVED_AND_SUSPENDED: 'Removed and suspended',
};

export type AdminReport = {
  id: string;
  kind: ReportKind;
  targetId: string;
  reason: ReportReason;
  note: string | null;
  snapshot: string;
  context: string | null;
  status: 'OPEN' | 'RESOLVED';
  outcome: ReportOutcome | null;
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
  reportCount: number;
  contentExists: boolean;
  reporter: { memberId: string | null; displayName: string };
  reported: {
    memberId: string;
    displayName: string;
    photoUrl: string | null;
    suspended: boolean;
    deleted: boolean;
    admin: boolean;
  } | null;
  resolvedBy: { displayName: string } | null;
};
export type ReportPage = {
  data: AdminReport[];
  page: number;
  total: number;
  open: number;
  totalPages: number;
};
export type BlockedPerson = {
  memberId: string;
  displayName: string;
  photoUrl: string | null;
  blockedAt: string;
};

export const sendReport = (kind: ReportKind, id: string, reason: ReportReason, note?: string) =>
  authenticatedRequest<{ id: string | null; alreadyReported: boolean }>('reports', 'POST', {
    kind,
    id,
    reason,
    note: note?.trim() || undefined,
  });
export const getReports = (status: 'OPEN' | 'RESOLVED', page: number) =>
  authenticatedRequest<ReportPage>(`reports/admin?status=${status}&page=${page}`);
export const resolveReport = (
  id: string,
  action: { removeContent?: boolean; suspend?: boolean; note?: string },
) =>
  authenticatedRequest<{ outcome: ReportOutcome; resolved: number }>(
    `reports/admin/${encodeURIComponent(id)}`,
    'PATCH',
    { ...action, note: action.note?.trim() || undefined },
  );
export const getBlocked = () => authenticatedRequest<BlockedPerson[]>('blocks');
export const blockMember = (memberId: string) =>
  authenticatedRequest<{ blocked: boolean }>(`blocks/${encodeURIComponent(memberId)}`, 'PUT');
export const unblockMember = (memberId: string) =>
  authenticatedRequest<{ blocked: boolean }>(`blocks/${encodeURIComponent(memberId)}`, 'DELETE');
