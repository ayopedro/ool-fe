import { useAuth } from '../../common/auth/useAuth';
import { PAGE_SIZE } from '../../common/components/pageSize';
import type { CounsellingPage } from '../../common/counselling/api/counselling';
import { useLoad } from '../../common/hooks/useLoad';

export function useCounsellingRequests(offset: number) {
  const { request } = useAuth();
  return useLoad(
    ['counselling', 'requests', offset],
    () =>
      request<CounsellingPage>(`counselling/requests?offset=${offset}&limit=${PAGE_SIZE}`, 'GET'),
    'Could not load requests. Please try again.',
  );
}
