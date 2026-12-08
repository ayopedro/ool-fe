import { QueryClient } from '@tanstack/react-query';

/**
 * One cache for the whole app. Data stays fresh for 30 seconds, a failed
 * request is tried once more, and nothing reloads just because the window
 * regains focus (people edit forms filled from this data).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

/** Public site data that is the same for everyone. */
const shared = new Set(['content', 'church-settings']);

/** Drops everything loaded for the last person, keeping public site data. */
export function clearSessionQueries() {
  queryClient.removeQueries({ predicate: (query) => !shared.has(String(query.queryKey[0])) });
}
