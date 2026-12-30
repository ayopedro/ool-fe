import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ApiError } from '../auth/api/auth';
import { getHymn, getHymns } from './api/hymns';

export const hymnKeys = {
  list: (search: string) => ['hymns', 'list', search] as const,
  one: (number: string) => ['hymns', 'one', number] as const,
};

/** The hymn book hardly ever changes, so it is kept for the visit. */
const staleTime = Infinity;

export function useHymns(search: string) {
  return useQuery({
    queryKey: hymnKeys.list(search),
    queryFn: ({ signal }) => getHymns(search, signal),
    placeholderData: keepPreviousData,
    staleTime,
  });
}

export function useHymn(number: string) {
  return useQuery({
    queryKey: hymnKeys.one(number),
    queryFn: ({ signal }) => getHymn(number, signal),
    staleTime,
    // A number the book leaves out won't appear a moment later.
    retry: (count, failure) =>
      count < 1 && !(failure instanceof ApiError && [400, 404].includes(failure.status)),
  });
}
