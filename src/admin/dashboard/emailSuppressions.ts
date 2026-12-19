import { authenticatedRequest } from '../../common/auth/session';

export type EmailSuppression = {
  email: string;
  reason: 'BOUNCE' | 'COMPLAINT';
  detail: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SuppressionPage = {
  data: EmailSuppression[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export function listSuppressions(search: string) {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return authenticatedRequest<SuppressionPage>(`settings/email-suppressions${query}`);
}

export function unblockAddress(email: string) {
  return authenticatedRequest<{ email: string }>(
    `settings/email-suppressions/${encodeURIComponent(email)}`,
    'DELETE',
  );
}

/** Why mail stopped, in words. */
export function suppressionReason(item: Pick<EmailSuppression, 'reason' | 'detail'>) {
  return item.reason === 'BOUNCE'
    ? 'Bounced: the address doesn’t accept mail'
    : 'Marked an email as spam';
}
