import { useLoad } from '../../common/hooks/useLoad';
import type { NewcomerStatus } from '../../common/newcomers/api/newcomers';
import { getNewcomerInsights, listNewcomers } from '../../common/newcomers/api/newcomers';
import { useQuery, keepPreviousData } from '@tanstack/react-query';

export function useNewcomerInsights() {
  return useQuery({ queryKey: ['newcomers', 'insights'], queryFn: getNewcomerInsights });
}

/** Keeps the last page while the next loads, so the counts stay put. */
export function useNewcomerList(
  status: NewcomerStatus | '',
  search: string,
  mine: boolean,
  page: number,
  allowed: boolean,
) {
  return useLoad(
    ['newcomers', 'list', status, search, mine, page],
    () => listNewcomers({ status: status || undefined, search, mine, page }),
    'New members could not be loaded.',
    { enabled: allowed, placeholderData: keepPreviousData },
  );
}
