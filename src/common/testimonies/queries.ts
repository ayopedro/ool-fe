import { getPublicTestimonies } from './api/testimonies';
import { useAuth } from '../auth/useAuth';
import type { PendingTestimony } from './api/testimonies';
import { useLoad } from '../hooks/useLoad';

export function usePendingTestimonies() {
  const { request } = useAuth();
  return useLoad(
    ['testimonies', 'pending'],
    () => request<PendingTestimony[]>('testimonies/pending', 'GET'),
    'Something went wrong. Please try again.',
  );
}

export function usePublicTestimonies() {
  return useLoad(
    ['testimonies', 'public'],
    () => getPublicTestimonies(),
    'Something went wrong. Please try again.',
  );
}
