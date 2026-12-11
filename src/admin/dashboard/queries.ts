import { getAdminDashboard } from './dashboard';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../common/auth/useAuth';
import { useLoad } from '../../common/hooks/useLoad';
import { getMemberEmailSettings } from '../../common/notifications/api/emails';

type ActionCount = { action: string; count: number };

type AuditEvent = {
  id: string;
  action: string;
  userId: string;
  actor?: string;
  targetLabel?: string | null;
  targetId?: string | null;
  createdAt: string;
};

export function useMemberEmailSettings() {
  return useLoad(
    ['member-email-settings'],
    getMemberEmailSettings,
    'Member email settings could not be loaded.',
  );
}

/** One page of audit events; query holds the limit, offset and filters the key lists. */
export function useAuditEvents(
  query: URLSearchParams,
  limit: number,
  offset: number,
  action: string,
  personId: string | undefined,
  allowed: boolean,
) {
  const { request } = useAuth();
  return useLoad(
    ['audit', 'events', limit, offset, action, personId],
    () => request<AuditEvent[]>(`audit?${query}`),
    'Could not load audit events.',
    { enabled: allowed },
  );
}

export function useAuditActions(allowed: boolean) {
  const { request } = useAuth();
  return useQuery({
    queryKey: ['audit', 'actions'],
    queryFn: () => request<ActionCount[]>('audit/actions'),
    enabled: allowed,
  });
}

export function useAdminDashboard(enabled: boolean) {
  return useLoad(['admin', 'dashboard'], getAdminDashboard, 'The overview could not be loaded.', {
    enabled,
  });
}
