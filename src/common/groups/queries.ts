import { getWallAccess } from '../departments/wall';
import { useQuery } from '@tanstack/react-query';
import { listGroups, getGroup } from './api/groups';
import { useLoad } from '../hooks/useLoad';

export function useAdminGroups() {
  return useLoad(['groups', 'admin'], listGroups, 'Could not load groups.');
}

/** A group and the member's access to its wall; both null if either can't be loaded. */
export function useGroupPage(slug: string, userId: string | undefined) {
  return useQuery({
    queryKey: ['groups', slug, 'page', userId],
    enabled: Boolean(userId && slug),
    queryFn: async () => {
      try {
        const group = await getGroup(slug);
        return { group, access: await getWallAccess({ kind: 'groups', ref: group.id }) };
      } catch {
        return { group: null, access: null };
      }
    },
  });
}
