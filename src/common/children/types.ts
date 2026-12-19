/**
 * A child a parent has added to their profile. Only guardians and admins see these, apart from
 * the birthday (day and month) when a guardian shares it with the church.
 */
export type Child = {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  dateOfBirth: string;
  age: number;
  /** Old enough (15) for their own account and not invited yet: a guardian can invite them. */
  canHaveAccount: boolean;
  /**
   * Their own account, once a guardian invited them: `invited` until they finish signing up.
   * They stay in the family, and their own profile then holds their name and birthday.
   */
  account?: { memberId: string; status: 'invited' | 'joined' } | null;
  /** 18 or over without an account: invite them or take them out of the family. */
  grownUp?: boolean;
  /** Members can see their birthday (day and month only) and celebrate it. */
  birthdayShared: boolean;
  nextBirthday: {
    month: number;
    day: number;
    date: string;
    daysAway: number;
    /** The age they turn on that day. */
    turning: number;
  };
  guardians: { memberId: string; name: string }[];
};

export type ChildPage = {
  data: Child[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

/** The youngest age someone can have their own account. Mirrors the API. */
export const MIN_ACCOUNT_AGE = 15;

/** A parent of the signed-in member, when a parent added them as a child. */
export type Parent = {
  memberId: string;
  firstName: string;
  lastName: string;
  name: string;
  photoUrl: string | null;
};
