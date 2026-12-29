import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../auth/api/auth';
import { useLoad } from '../hooks/useLoad';
import { getDevotional, getDevotionalYears } from './api/devotionals';
import type { DevotionalAudience } from './api/types';

export const devotionalKeys = {
  day: (date: string | undefined, audience: DevotionalAudience) =>
    ['devotionals', 'day', date ?? 'today', audience] as const,
  years: ['devotionals', 'years'] as const,
};

/** Today's devotional when no date is given. */
export function useDevotional(date: string | undefined, audience: DevotionalAudience) {
  return useQuery({
    queryKey: devotionalKeys.day(date, audience),
    queryFn: ({ signal }) => getDevotional(date, audience, signal),
    // A day without one won't have one a moment later.
    retry: (count, failure) =>
      count < 1 && !(failure instanceof ApiError && failure.status === 404),
  });
}

export function useDevotionalYears() {
  return useLoad(
    devotionalKeys.years,
    getDevotionalYears,
    'The stored devotionals could not be loaded.',
  );
}
