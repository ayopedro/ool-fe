import { useQuery } from '@tanstack/react-query';
import { usePagedList } from '../hooks/usePagedList';
import { listOfferCategories, listOffers } from './api/help-bank';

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
