import { useAuth } from '../auth/useAuth';
import { PAGE_SIZE } from '../components/pageSize';
import type { CounsellingPage } from './api/counselling';
import { useLoad } from '../hooks/useLoad';

export function useCounsellingRequests(offset: number) {
  const { request } = useAuth();
  return useLoad(
    ['counselling', 'requests', offset],
    () =>
      request<CounsellingPage>(`counselling/requests?offset=${offset}&limit=${PAGE_SIZE}`, 'GET'),
    'Could not load requests. Please try again.',
  );
}
