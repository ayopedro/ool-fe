import {
  type InfiniteData,
  type QueryKey,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { errorMessage } from '../lib/errors';

/**
 * A list loaded a page at a time ("Load more") through the shared TanStack
 * Query cache. `next` reads the cursor or offset for the following page from
 * the last one, or null when there are no more.
 */
export function usePagedList<P extends { items: unknown[] }, C>(
  queryKey: QueryKey,
  load: (cursor: C | null) => Promise<P>,
  next: (page: P) => C | null,
  fallback: string,
  options: { enabled?: boolean } = {},
) {
  type Item = P['items'][number];
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => load(pageParam as C | null),
    initialPageParam: null as C | null,
    getNextPageParam: (last) => next(last) ?? undefined,
    enabled: options.enabled,
  });
  const failed = query.isError && !query.isFetchNextPageError && !query.isFetching;
  return {
    items: query.data ? query.data.pages.flatMap((page) => page.items as Item[]) : null,
    /** The first page, for anything sent alongside the items (access, counts). */
    first: query.data?.pages[0],
    error: failed ? errorMessage(query.error, fallback) : null,
    hasMore: query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    reload: () => {
      void query.refetch();
    },
    /** Loads the next page; resolves to an error message if it failed. */
    async loadMore(moreFallback: string) {
      if (!query.hasNextPage || query.isFetchingNextPage) return null;
      const result = await query.fetchNextPage();
      return result.isFetchNextPageError ? errorMessage(result.error, moreFallback) : null;
    },
    /** Changes the loaded items in place (after adding, editing or removing one). */
    setItems(update: (items: Item[]) => Item[]) {
      queryClient.setQueryData<InfiniteData<P, C | null>>(
        queryKey,
        (data) =>
          data && {
            pages: data.pages.map((page, index) => ({
              ...page,
              items: index === 0 ? update(data.pages.flatMap((each) => each.items as Item[])) : [],
            })),
            pageParams: data.pageParams,
          },
      );
    },
    query,
  };
}
