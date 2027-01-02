import { authenticatedRequest } from '../auth/session';

export type CelebrationType = 'BIRTHDAY' | 'WEDDING_ANNIVERSARY';

export type Celebration = {
  memberId: string;
  firstName: string;
  lastName: string;
  name: string;
  type: CelebrationType;
  month: number;
  day: number;
  date: string;
  daysAway: number;
  /** Today's only: you've already shared a post mentioning them. */
  wishedByMe?: boolean;
  /** For a couple's anniversary, the other spouse. `name` then holds both names. */
  partner?: { memberId: string; firstName: string; lastName: string };
  /**
   * Only on a child's birthday their parents shared. `memberId` is then the first parent's, so
   * links and wishes go to the family.
   */
  child?: ChildOf;
};

export type ChildOf = {
  id: string;
  firstName: string;
  parents: { memberId: string; name: string }[];
  /** You look after them. */
  mine: boolean;
};

/** A child's birthday as the API gives it (GET /children/celebrations). */
export type ChildCelebration = {
  childId: string;
  firstName: string;
  lastName: string;
  name: string;
  month: number;
  day: number;
  date: string;
  daysAway: number;
  parents: { memberId: string; name: string }[];
  mine: boolean;
};

export function localDate(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function fromChild(item: ChildCelebration): Celebration | null {
  const parent = item.parents[0];
  if (!parent) return null;
  return {
    memberId: parent.memberId,
    firstName: item.firstName,
    lastName: item.lastName,
    name: item.name,
    type: 'BIRTHDAY',
    month: item.month,
    day: item.day,
    date: item.date,
    daysAway: item.daysAway,
    child: { id: item.childId, firstName: item.firstName, parents: item.parents, mine: item.mine },
  };
}

/** Members' shared celebrations and the children's birthdays parents shared, soonest first. */
export function mergeCelebrations(members: Celebration[], children: ChildCelebration[]) {
  const shared = children.map(fromChild).filter((item): item is Celebration => item !== null);
  return [...members, ...shared].sort((a, b) => a.daysAway - b.daysAway);
}

export async function getCelebrations(days = 14, now = new Date()) {
  const query = new URLSearchParams({
    days: String(days),
    from: localDate(now),
  });
  const [members, children] = await Promise.all([
    authenticatedRequest<Celebration[]>(`members/celebrations?${query}`),
    // Children are extra: the members' list still shows if these can't load.
    authenticatedRequest<ChildCelebration[]>(`children/celebrations?${query}`).catch(() => []),
  ]);
  return mergeCelebrations(members, children);
}

/** A stable key for lists. */
export function celebrationKey(item: Celebration) {
  return item.child ? `child-${item.child.id}` : `${item.memberId}-${item.type}`;
}

/** The signed-in member's own birthday or anniversary (not their child's). */
export function isOwnCelebration(item: Celebration, selfMemberId?: string) {
  return (
    !item.child &&
    Boolean(selfMemberId) &&
    (item.memberId === selfMemberId || item.partner?.memberId === selfMemberId)
  );
}

/** "John Carter" or "John Carter & Mary Carter". */
export function parentNames(child: ChildOf) {
  return child.parents.map((parent) => parent.name).join(' & ');
}

export function greetingFor(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** "Today", "Tomorrow", then "In 2 days", "In 3 days"… */
export function celebrationWhen(item: Pick<Celebration, 'daysAway'>) {
  if (item.daysAway === 0) return 'Today';
  if (item.daysAway === 1) return 'Tomorrow';
  return `In ${item.daysAway} days`;
}

export function celebrationLabel(item: Pick<Celebration, 'type' | 'child'>) {
  if (item.child)
    return item.child.mine
      ? 'Your child’s birthday'
      : `Birthday · ${parentNames(item.child)}’s child`;
  return item.type === 'BIRTHDAY' ? 'Birthday' : 'Wedding anniversary';
}

/**
 * A ready-made wish that mentions the person, so they are notified when it is shared. For a
 * child it mentions their first parent instead.
 */
export function wishesFor(
  item: Pick<Celebration, 'name' | 'type' | 'daysAway' | 'child' | 'partner' | 'memberId'> &
    Partial<Pick<Celebration, 'firstName' | 'lastName'>>,
) {
  const when = item.daysAway === 0 ? '' : ' in advance';
  if (item.child) {
    const parent = item.child.parents[0];
    return `Happy birthday${when} to ${item.child.firstName}, @${parent.name}! 🎂 Praying God blesses them richly in this new year.`;
  }
  if (item.type === 'BIRTHDAY')
    return `Happy birthday${when}, @${item.name}! 🎉 Praying God blesses you richly in this new year.`;
  const tags = wishesMentions(item)
    .map((person) => `@${person.name}`)
    .join(' and ');
  return `Happy anniversary${when}, ${tags}! 💍 May God keep strengthening your marriage.`;
}

/** Who wishes mention: the person, both spouses on their anniversary, or a child's first parent. */
export function wishesMentions(
  item: Pick<Celebration, 'memberId' | 'name' | 'child' | 'partner'> &
    Partial<Pick<Celebration, 'firstName' | 'lastName'>>,
) {
  const parent = item.child?.parents[0];
  if (parent) return [{ id: parent.memberId, name: parent.name }];
  if (item.partner && item.firstName && item.lastName)
    return [
      { id: item.memberId, name: `${item.firstName} ${item.lastName}` },
      {
        id: item.partner.memberId,
        name: `${item.partner.firstName} ${item.partner.lastName}`,
      },
    ];
  return [{ id: item.memberId, name: item.name }];
}
