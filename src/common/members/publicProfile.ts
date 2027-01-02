export type Link_ = { id: string; slug: string | null; name: string };

export type DayMonth = { month: number; day: number };

export type Profile = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
  email: string | null;
  phone: string | null;
  /** Null unless they show it (or it's you). Missing from older servers. */
  occupation?: string | null;
  ageBand: string | null;
  isSelf: boolean;
  /** A few words about themselves. Missing from older servers. */
  bio?: string | null;
  /** When their account was made (YYYY-MM-DD). Missing from older servers. */
  memberSince?: string;
  birthday: DayMonth | null;
  weddingAnniversary: DayMonth | null;
  groups: Link_[];
  departments: Link_[];
  fellowships: Link_[];
  recentPosts: { id: string; content: string; createdAt: string }[];
};

export const dayMonth = (value: DayMonth) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, value.month - 1, value.day)),
  );

export const postDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(value),
  );
