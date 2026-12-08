import { useCallback, useMemo } from 'react';
import {
  hashKey,
  type QueryKey,
  type UseQueryOptions,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { errorMessage } from '../lib/errors';

type Options<T> = Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>;

/**
 * Loads data through the shared TanStack Query cache and gives it back in the
 * shape the pages render: the data (or null while loading), an error message
 * (hidden while a retry is under way), `reload()`, and `setData()` to update
 * the cached copy after a change. `reload` and `setData` keep their identity
 * until the key changes, so they are safe in hook dependencies.
 */
export function useLoad<T>(
  queryKey: QueryKey,
  load: () => Promise<T>,
  fallback: string,
  options?: Options<T>,
) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey, queryFn: () => load(), ...options });
  const { refetch } = query;
  // Callers build the key inline, so it is a new array on every render; its hash says when it really changed.
  const hash = hashKey(queryKey);
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  const key = useMemo(() => queryKey, [hash]);
  const reload = useCallback(() => {
    void refetch();
  }, [refetch]);
  const setData = useCallback(
    (update: T | ((current: T | undefined) => T | undefined)) =>
      queryClient.setQueryData<T>(key, update),
    [queryClient, key],
  );
  return {
    data: query.data ?? null,
    error: query.isError && !query.isFetching ? errorMessage(query.error, fallback) : null,
    reload,
    setData,
    query,
  };
}
