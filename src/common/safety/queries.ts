import { useLoad } from '../hooks/useLoad';
import { getBlocked, getReports } from './api/safety';

export function useBlocked() {
  return useLoad(['blocked'], getBlocked, 'Could not load the people you’ve blocked.');
}

export function useReports(status: 'OPEN' | 'RESOLVED', page: number) {
  return useLoad(
    ['reports', status, page],
    () => getReports(status, page),
    'Reports could not be loaded.',
  );
}
