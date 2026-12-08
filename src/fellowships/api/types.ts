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
  memberCount: number;
  pendingRequests?: number;
  currentUserMembershipState: MembershipStatus | null;
};

export type FellowshipPost = {
  id: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  author: { id: string; memberId: string; displayName: string };
  replies?: FellowshipPost[];
  repliesNextCursor?: string | null;
};

/** Someone in a fellowship, as its leader and fellowship managers see them. */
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

export type ManualLesson = {
  id: string;
  title: string;
  content: string;
  startYear: number;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type ManualLessonInput = Pick<ManualLesson, 'title' | 'content' | 'startYear' | 'position'>;

export type ManualKind = 'fellowship' | 'sunday-school';
