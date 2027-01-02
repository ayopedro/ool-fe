export type Gender = 'MALE' | 'FEMALE' | 'UNSPECIFIED';
export type Member = {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  /** Null when the member chose not to share it (admins and the member always see it). */
  email: string | null;
  phone: string | null;
  gender: Gender;
  ageBand: string | null;
  /** Their profile photo, if they've added one. */
  photoUrl?: string | null;
};

export type OwnMember = Member & {
  /** Optional, such as "Mrs" or "Deacon"; shown with their name when addressByTitle is on. */
  title?: string | null;
  addressByTitle?: boolean;
  /** A few words about themselves, shown on their profile. */
  bio?: string | null;
  occupation?: string | null;
  occupationVisible?: boolean;
  /** Day and month as "MM-DD". No year of birth is kept. */
  birthday: string | null;
  weddingDate?: string | null;
  celebrationsVisible?: boolean;
  emailVisible?: boolean;
  phoneVisible?: boolean;
};

export type MemberPage = {
  data: Member[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

// Admins always see contact details.
export type AdminMember = Omit<Member, 'email'> & {
  email: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  lastLogin: string | null;
};

export type AdminPage = Omit<MemberPage, 'data'> & { data: AdminMember[] };

export type Overview = {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  gender: { gender: string; _count: { _all: number } }[];
  ageBands: { ageBand: string; _count: { _all: number } }[];
};

export type MemberFilters = { query: string; status: string; sort: string };
