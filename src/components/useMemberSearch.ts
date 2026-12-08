import { useEffect, useState } from 'react';
import { authenticatedRequest } from '../auth/session';

export type MemberOption = { id: string; name: string };

export const MEMBER_PAGE = 8;

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';

/** The first page of members matching `term`, fetched while the picker is open. */
export function useMemberSearch(open: boolean, term: string) {
  const [results, setResults] = useState<{
    term: string;
    items: MemberOption[];
    error: boolean;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    let live = true;
    const timer = window.setTimeout(
      () => {
        const params = new URLSearchParams({
          page: '1',
          pageSize: String(MEMBER_PAGE),
        });
        if (term) params.set('search', term);
        authenticatedRequest<{ data: MemberOption[] }>(`members?${params}`)
          .then((page) => {
            if (live)
              setResults({
                term,
                items: page.data.map(({ id: memberId, name }) => ({
                  id: memberId,
                  name,
                })),
                error: false,
              });
          })
          .catch(() => {
            if (live) setResults({ term, items: [], error: true });
          });
      },
      term ? 200 : 0,
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [open, term]);

  return results;
}
