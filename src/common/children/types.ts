/**
 * A child a parent has added to their profile. Only guardians and admins see these, apart from
 * the birthday (day and month) when a guardian shares it with the church.
 */
export type Child = {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  /** "MM-DD": children keep no year of birth. */
  birthday: string | null;
  /** Their age range now; null once they're past 15–17. */
  ageBand: ChildAgeBand | null;
  /** UNSPECIFIED for children added before it was asked. */
  gender: 'MALE' | 'FEMALE' | 'UNSPECIFIED';
  /** In the 15–17 range with no account yet: a guardian can invite them. */
  canHaveAccount: boolean;
  /**
   * Their own account, once a guardian invited them: `invited` until they finish signing up.
   * They stay in the family, and their own profile then holds their name and birthday.
   */
  account?: { memberId: string; status: 'invited' | 'joined' } | null;
  /** Asked a member who signed up themselves to confirm they're this child. */
  linkRequested?: { name: string } | null;
  /** Past 15–17 without an account: invite them or take them out of the family. */
  grownUp?: boolean;
  /** Members can see their birthday (day and month only) and celebrate it. */
  birthdayShared: boolean;
  nextBirthday: {
    month: number;
    day: number;
    date: string;
    daysAway: number;
  } | null;
  guardians: { memberId: string; name: string }[];
};

/** Children's age ranges, as the API has them. */
export const CHILD_AGE_BANDS = [
  ['UNDER_5', 'Under 5'],
  ['AGE_5_10', '5 to 10'],
  ['AGE_11_14', '11 to 14'],
  ['AGE_15_17', '15 to 17'],
] as const;

export type ChildAgeBand = (typeof CHILD_AGE_BANDS)[number][0];

export function childAgeLabel(band: string | null | undefined) {
  return CHILD_AGE_BANDS.find(([value]) => value === band)?.[1] ?? null;
}

/** A family as admins see it: parents joined by marriage or a child, with their children. */
export type Family = {
  id: string;
  name: string;
  /** memberId is null, and hasAccount false, for a spouse added without an account. */
  parents: {
    memberId: string | null;
    name: string;
    photoUrl: string | null;
    hasAccount?: boolean;
  }[];
  children: Child[];
};

export type FamilyPage = {
  data: Family[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

/** A parent of the signed-in member, when a parent added them as a child. */
export type Parent = {
  memberId: string;
  firstName: string;
  lastName: string;
  name: string;
  photoUrl: string | null;
};

/** A parent listed the signed-in member as their child, and waits for them to confirm. */
export type ChildLinkRequest = { childId: string; childName: string; parents: string[] };
