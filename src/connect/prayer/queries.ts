import { usePagedList } from '../../common/hooks/usePagedList';
import { getPrayerAccess, getPrayerWall } from '../../common/prayer/api/prayer';
import { useQuery } from '@tanstack/react-query';

export function usePrayerAccess(userId: string | undefined) {
  return useQuery({
    queryKey: ['prayer', 'access', userId],
    queryFn: getPrayerAccess,
    enabled: Boolean(userId),
  });
}

export function usePrayerWall(
  status: Parameters<typeof getPrayerWall>[0],
  userId: string | undefined,
) {
  return usePagedList(
    ['prayer', 'wall', status, userId],
    (offset: number | null) => getPrayerWall(status, offset ?? 0),
    (page) => page.nextOffset,
    'The prayer wall could not be loaded.',
  );
}
