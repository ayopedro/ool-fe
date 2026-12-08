import { getFeedToken } from './api/calendar';
import { useLoad } from '../hooks/useLoad';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import type { PendingEvent } from './eventForm';

export const eventKeys = {
  pending: ['events', 'pending'] as const,
};

/** Events waiting for approval; a failed load just leaves the list empty. */
export function usePendingEvents(enabled: boolean) {
  const { user, request } = useAuth();
  const query = useQuery({
    queryKey: [...eventKeys.pending, user?.id],
    enabled,
    queryFn: () =>
      request<PendingEvent[]>('events/pending', 'GET').then((items) =>
        Array.isArray(items) ? items : [],
      ),
  });
  return {
    pending: query.isError ? [] : (query.data ?? []),
    reload: () => query.refetch(),
  };
}

export function useFeedToken(enabled: boolean) {
  return useLoad(
    ['calendar', 'feed-token'],
    getFeedToken,
    'Your calendar link could not be loaded.',
    { enabled },
  );
}
