import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../auth/useAuth';

export type MembershipKind = 'groups' | 'departments' | 'fellowships';
export type MembershipItem = {
  id: string;
  /** Slug used in portal URLs, when the item has one. */
  slug: string | null;
  name: string;
  subtitle: string | null;
  image: string | null;
  hue: string | null;
  pending: boolean;
};

type Raw = {
  id: string;
  slug?: string | null;
  name: string;
  tagline?: string | null;
  area?: string | null;
  image?: string | null;
  hue?: string | null;
};

const paths: Record<MembershipKind, { mine: string; requests?: string }> = {
  groups: { mine: 'groups/mine', requests: 'groups/my-requests' },
  departments: {
    mine: 'departments/mine',
    requests: 'departments/my-requests',
  },
  fellowships: {
    mine: 'fellowships/mine',
    requests: 'fellowships/my-requests',
  },
};

function toItem(raw: Raw, pending: boolean): MembershipItem {
  return {
    id: raw.id,
    slug: raw.slug ?? null,
    name: raw.name,
    subtitle: raw.tagline ?? raw.area ?? null,
    image: raw.image ?? null,
    hue: raw.hue ?? null,
    pending,
  };
}

/** The signed-in member's groups, departments or fellowships, with pending join requests last. */
export function useMyMemberships(kind: MembershipKind, enabled = true) {
  // Read the context directly: public pages can render without a signed-in session (or provider).
  const auth = useContext(AuthContext);
  const user = auth?.user ?? null;
  const request = auth?.request;
  const [state, setState] = useState<{
    key: string;
    items: MembershipItem[] | null;
    error: string | null;
  }>({ key: '', items: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = `${kind}:${user?.id ?? ''}:${attempt}`;

  useEffect(() => {
    if (!enabled || !user || !request) return;
    let active = true;
    const { mine, requests } = paths[kind];
    Promise.all([
      request<Raw[]>(mine),
      requests
        ? request<{ group?: Raw; fellowship?: Raw; department?: Raw }[]>(requests)
        : Promise.resolve([]),
    ])
      .then(([joined, pending]) => {
        if (!active) return;
        const pendingItems = pending
          .map((entry) => entry.group ?? entry.fellowship ?? entry.department)
          .filter((entry): entry is Raw => Boolean(entry));
        setState({
          key,
          error: null,
          items: [
            ...joined.map((entry) => toItem(entry, false)),
            ...pendingItems
              .filter((entry) => !joined.some((item) => item.id === entry.id))
              .map((entry) => toItem(entry, true)),
          ],
        });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            key,
            items: null,
            error: failure instanceof Error ? failure.message : 'Could not load your memberships.',
          });
      });
    return () => {
      active = false;
    };
  }, [enabled, user, request, kind, key]);

  const current = state.key === key ? state : { items: null, error: null };
  return {
    items: current.items,
    error: current.error,
    retry: () => setAttempt((n) => n + 1),
  };
}
