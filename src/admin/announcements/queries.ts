import { useCallback } from 'react';
import { useAuth } from '../../common/auth/useAuth';
import type { Announcement } from '../../common/content/community';
import { useLoad } from '../../common/hooks/useLoad';

/** Unpublished announcements: drafts and those waiting for approval. */
export function useAnnouncementDrafts(enabled: boolean) {
  const { request } = useAuth();
  const getDrafts = useCallback(async () => {
    const items = await request<Announcement[]>('announcements/drafts', 'GET');
    if (!Array.isArray(items)) throw new Error('Unexpected announcement drafts response.');
    return items;
  }, [request]);
  return useLoad(['announcements', 'drafts'], getDrafts, 'Could not load announcement drafts.', {
    enabled,
  });
}
