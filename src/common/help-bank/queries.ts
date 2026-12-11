import { useLoad } from '../hooks/useLoad';
import type { OfferStatus, RequestStatus } from './api/types';
import { useQuery } from '@tanstack/react-query';
import { usePagedList } from '../hooks/usePagedList';
import {
  listOfferCategories,
  listOffers,
  getReviewOffers,
  getReviewRequests,
  getMyActivity,
} from './api/help-bank';

/** Categories people have offered things in, with counts. Empty until loaded or if unavailable. */
export function useOfferCategories() {
  return (
    useQuery({ queryKey: ['help-bank', 'categories'], queryFn: listOfferCategories }).data ?? []
  );
}

/** Public offers in a category and matching a search, a page at a time. */
export function useOffers(
  category: string,
  search: string,
  userId: string | undefined,
  enabled: boolean,
) {
  return usePagedList(
    ['help-bank', 'offers', category, search, userId],
    (offset: number | null) =>
      listOffers({ category: category || undefined, q: search, offset: offset ?? undefined }),
    (page) => page.nextOffset,
    'The Help Bank could not be loaded.',
    { enabled },
  );
}

export function useReviewOffers(status: OfferStatus) {
  return useLoad(
    ['help-bank', 'review-offers', status],
    () => getReviewOffers(status),
    'Offers could not be loaded.',
  );
}

export function useReviewRequests(status: RequestStatus | undefined) {
  return useLoad(
    ['help-bank', 'review-requests', status],
    () => getReviewRequests(status),
    'Requests could not be loaded.',
  );
}

export function useMyActivity() {
  return useLoad(
    ['help-bank', 'my-activity'],
    () => getMyActivity(),
    'Your activity could not be loaded.',
  );
}
