import type { TeamPermission } from '../../teams/helpers';

export type MeetingMode = 'ONLINE' | 'IN_PERSON' | 'HYBRID';

export type MembershipStatus = 'NONE' | 'PENDING' | 'MEMBER' | 'LEADER';

export type Page<T> = { items: T[]; nextCursor: string | null };

export type Fellowship = {
  id: string;
  name: string;
  description: string;
  area: string;
  meetingDayOfWeek: number;
  meetingStartTime: string;
  timezone: string;
  meetingMode: MeetingMode;
  onlineMeetingUrl?: string | null;
  venueName: string | null;
  leader: { id: string; memberId: string; displayName: string } | null;
  /** Null for visitors: only signed-in members see how many belong. */
  memberCount: number | null;
  pendingRequests?: number;
  currentUserMembershipState: MembershipStatus | null;
  /** What the leader has handed the viewer; only on a single fellowship. */
  myPermissions?: TeamPermission[];
};

export type FellowshipPost = {
  id: string;
  parentId: string | null;
  content: string;
  /** Photos added to the post, in order. */
  images?: string[];
  createdAt: string;
  author: { id: string; memberId: string; displayName: string };
  replies?: FellowshipPost[];
  repliesNextCursor?: string | null;
  /** Top-level posts: how many of each reaction, and the viewer's own. */
  reactionCounts?: Record<'LIKE' | 'LOVE' | 'PRAY' | 'CELEBRATE' | 'LAUGH', number>;
  myReaction?: 'LIKE' | 'LOVE' | 'PRAY' | 'CELEBRATE' | 'LAUGH' | null;
};

/** Someone in a fellowship, as its members see them. */
export type FellowshipMember = {
  id: string;
  firstName: string;
  lastName: string;
  /** Null for a leader set before memberships were recorded. */
  joinedAt: string | null;
  isLeader: boolean;
};

export type MembershipRequest = {
  createdAt: string;
  member: { id: string; userId: string; firstName: string; lastName: string };
};

export type CreateFellowshipInput = {
  name: string;
  description: string;
  area: string;
  meetingDayOfWeek: number;
  meetingStartTime: string;
  timezone: string;
  meetingMode: MeetingMode;
  onlineMeetingUrl?: string;
  venueName?: string;
  address?: string;
  leaderMemberId: string | null;
};

export type ManualKind = 'fellowship' | 'sunday-school';
