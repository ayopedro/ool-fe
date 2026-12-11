import type { TriviaFilterValues as Filters } from './components/TriviaFilters';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { getTriviaHistory, getTriviaStats, getTriviaBank, getTriviaToday } from './api/trivia';
import { useLoad } from '../hooks/useLoad';

export function useTriviaHistory(page: number) {
  return useLoad(
    ['trivia', 'history', page],
    () => getTriviaHistory(page),
    'Your answers could not be loaded.',
  );
}

export function useTriviaStatsQuery() {
  return useQuery({ queryKey: ['trivia', 'stats'], queryFn: getTriviaStats });
}

/** Keeps the last page while the next loads, so the counts stay put. */
export function useTriviaBank(page: number, filters: Filters, allowed: boolean) {
  return useLoad(
    ['trivia', 'bank', page, filters],
    () => getTriviaBank({ page, ...filters }),
    'The questions could not be loaded.',
    { enabled: allowed, placeholderData: keepPreviousData },
  );
}

export function useTriviaToday() {
  return useLoad(
    ['trivia', 'today'],
    () => getTriviaToday(),
    'Today’s question could not be loaded.',
  );
}
