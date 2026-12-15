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
  /** Old enough (15) for their own account: a guardian can invite them. */
  canHaveAccount: boolean;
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
