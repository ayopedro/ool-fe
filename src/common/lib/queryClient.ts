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

/** Writes that change nothing anyone has loaded. */
const quietWrites = /^(auth\/|uploads\/)/;

/**
 * After the server accepts a change, nothing cached can be trusted to be
 * current: approving a request changes the dashboard's "Needs attention",
 * joining a group changes member counts, and so on. Every cached query is
 * marked stale, so each page loads afresh the next time it is shown; the
 * page on screen keeps what it has (it has usually updated itself), so a
 * half-filled form isn't reloaded underneath anyone. The counters that stay
 * on screen, the dashboard and the unread badge, refresh straight away.
 */
export function afterServerChange(path: string) {
  if (quietWrites.test(path)) return;
  void queryClient.invalidateQueries({ refetchType: 'none' });
  void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
  void queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
}
