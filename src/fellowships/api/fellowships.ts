import { apiRequest } from '../../auth/api/auth';
import { authenticatedRequest, readTokens } from '../../auth/session';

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

export function mergeReplies(current: FellowshipPost[], incoming: FellowshipPost[]) {
  const replies = new Map(current.map((reply) => [reply.id, reply]));
  for (const reply of incoming) replies.set(reply.id, reply);
  return [...replies.values()].sort(
    (a, b) =>
      Date.parse(a.createdAt) - Date.parse(b.createdAt) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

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

function request<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  body?: object,
  publicOnly = false,
) {
  return publicOnly
    ? apiRequest<T>(path, { method, body })
    : authenticatedRequest<T>(path, method, body);
}

export function listFellowships(area: string, cursor?: string) {
  const query = new URLSearchParams();
  if (area.trim()) query.set('area', area.trim());
  if (cursor) query.set('cursor', cursor);
  return request<Page<Fellowship>>(
    `fellowships${query.size ? `?${query}` : ''}`,
    'GET',
    undefined,
    true,
  );
}

export function getFellowship(id: string) {
  return request<Fellowship>(
    `fellowships/${encodeURIComponent(id)}`,
    'GET',
    undefined,
    !readTokens(),
  );
}

export function getMeetingLocation(id: string) {
  return request<{ venueName: string | null; address: string | null }>(
    `fellowships/${encodeURIComponent(id)}/meeting-location`,
  );
}

export function getFellowshipWall(id: string, cursor?: string) {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
  return request<Page<FellowshipPost>>(
    `fellowships/${encodeURIComponent(id)}/posts${query}`,
    'GET',
    undefined,
    true,
  );
}

export function getFellowshipReplies(id: string, postId: string, cursor: string) {
  return request<Page<FellowshipPost>>(
    `fellowships/${encodeURIComponent(id)}/posts/${encodeURIComponent(postId)}/replies?cursor=${encodeURIComponent(cursor)}`,
    'GET',
    undefined,
    true,
  );
}

export function createFellowshipPost(id: string, content: string, parentId?: string) {
  const path = parentId
    ? `fellowships/${encodeURIComponent(id)}/posts/${encodeURIComponent(parentId)}/replies`
    : `fellowships/${encodeURIComponent(id)}/posts`;
  return request<FellowshipPost>(path, 'POST', { content });
}

/** Allowed for the author, the fellowship leader, or an admin with fellowships:manage. Replies are deleted with their post. */
export function deleteFellowshipPost(id: string, postId: string) {
  return request<null>(
    `fellowships/${encodeURIComponent(id)}/posts/${encodeURIComponent(postId)}`,
    'DELETE',
  );
}

export function createFellowship(input: CreateFellowshipInput) {
  return request<Fellowship>('fellowships', 'POST', input);
}

export function updateFellowship(id: string, input: CreateFellowshipInput) {
  return request<Fellowship>(`fellowships/${encodeURIComponent(id)}`, 'PUT', input);
}

export function requestFellowshipMembership(id: string) {
  return request<{ status: 'PENDING' | 'MEMBER' | 'LEADER' }>(
    `fellowships/${encodeURIComponent(id)}/membership-requests`,
    'POST',
    {},
  );
}

export function getMembershipRequests(id: string) {
  return request<MembershipRequest[]>(`fellowships/${encodeURIComponent(id)}/membership-requests`);
}

export function approveMembershipRequest(id: string, memberId: string) {
  return request<void>(
    `fellowships/${encodeURIComponent(id)}/membership-requests/${encodeURIComponent(memberId)}/approve`,
    'POST',
    {},
  );
}

export function rejectMembershipRequest(id: string, memberId: string) {
  return request<void>(
    `fellowships/${encodeURIComponent(id)}/membership-requests/${encodeURIComponent(memberId)}`,
    'DELETE',
  );
}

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

function manualPath(kind: ManualKind) {
  return kind === 'fellowship' ? 'fellowship-manual' : 'sunday-school-manual';
}

export function getManualLessons(kind: ManualKind = 'fellowship') {
  return apiRequest<ManualLesson[]>(`${manualPath(kind)}/lessons`);
}

export function saveManualLesson(
  input: ManualLessonInput,
  id?: string,
  kind: ManualKind = 'fellowship',
) {
  return id
    ? request<ManualLesson>(`${manualPath(kind)}/lessons/${encodeURIComponent(id)}`, 'PATCH', input)
    : request<ManualLesson>(`${manualPath(kind)}/lessons`, 'POST', input);
}

export function deleteManualLesson(id: string, kind: ManualKind = 'fellowship') {
  return request<void>(`${manualPath(kind)}/lessons/${encodeURIComponent(id)}`, 'DELETE');
}
