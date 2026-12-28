import { apiRequest } from '../../auth/api/auth';
import { authenticatedRequest, readTokens } from '../../auth/session';
import type {
  Page,
  Fellowship,
  FellowshipMember,
  FellowshipPost,
  MembershipRequest,
  CreateFellowshipInput,
} from './types';

export function mergeReplies(current: FellowshipPost[], incoming: FellowshipPost[]) {
  const replies = new Map(current.map((reply) => [reply.id, reply]));
  for (const reply of incoming) replies.set(reply.id, reply);
  return [...replies.values()].sort(
    (a, b) =>
      Date.parse(a.createdAt) - Date.parse(b.createdAt) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

export function request<T>(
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
    !readTokens(),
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

export function createFellowshipPost(
  id: string,
  content: string,
  parentId?: string,
  images: string[] = [],
) {
  const path = parentId
    ? `fellowships/${encodeURIComponent(id)}/posts/${encodeURIComponent(parentId)}/replies`
    : `fellowships/${encodeURIComponent(id)}/posts`;
  return request<FellowshipPost>(path, 'POST', {
    content,
    ...(images.length ? { images } : {}),
  });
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

export function listFellowshipMembers(id: string) {
  return request<FellowshipMember[]>(`fellowships/${encodeURIComponent(id)}/members`);
}

/** Make a member of the fellowship its leader, or leave it without one. */
export function setFellowshipLeader(id: string, memberId: string | null) {
  return request<Fellowship>(`fellowships/${encodeURIComponent(id)}/leader`, 'PUT', { memberId });
}

export function removeFellowshipMember(id: string, memberId: string) {
  return request<null>(
    `fellowships/${encodeURIComponent(id)}/members/${encodeURIComponent(memberId)}`,
    'DELETE',
  );
}
