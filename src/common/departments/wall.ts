import type { TeamPermission } from '../teams/helpers';
import { authenticatedRequest } from '../auth/session';

export type WallKind = 'departments' | 'groups';
/** Which wall: a department or a group, by id or slug. */
export type WallTarget = { kind: WallKind; ref: string };
export type WallAccess = {
  departmentId?: string;
  groupId?: string;
  isMember?: boolean;
  /** Whether they lead it (absent from older API versions). */
  isLeader?: boolean;
  isOpen?: boolean;
  canView: boolean;
  canPost: boolean;
  /** The leader, a helper with the wall, or an admin: they can remove posts. */
  canModerate: boolean;
  /** The leader, or an admin who runs it: they can do everything. */
  canManage?: boolean;
  /** What the leader has handed them. */
  permissions?: TeamPermission[];
};
export type WallPost = {
  id: string;
  parentId: string | null;
  content: string;
  /** Photos added to the post, in order. */
  images?: string[];
  createdAt: string;
  author: { id: string; name: string; photoUrl?: string | null };
  isOwner: boolean;
  canDelete: boolean;
};
export type WallThread = WallPost & {
  /** Reactions, on top-level posts only (missing from an older API). */
  reactionCounts?: Record<'LIKE' | 'LOVE' | 'PRAY' | 'CELEBRATE' | 'LAUGH', number>;
  myReaction?: 'LIKE' | 'LOVE' | 'PRAY' | 'CELEBRATE' | 'LAUGH' | null;
  replies: WallPost[];
  repliesNextCursor: string | null;
  replyCount: number;
};
export type WallPage = {
  access: { canPost: boolean; canModerate: boolean };
  items: WallThread[];
  nextCursor: string | null;
};
export type DepartmentDetail = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  leaderName: string;
  image: string | null;
  hue: string | null;
  members: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string | null;
  }[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const base = (target: WallTarget) => `${target.kind}/${encodeURIComponent(target.ref)}`;

export const WALL_PAGE_SIZE = 10;

export const getWallAccess = (target: WallTarget) =>
  authenticatedRequest<WallAccess>(`${base(target)}/wall`);
/** Department details (with members) by id or slug. Only visible to people who can see the wall. */
export const getDepartmentDetail = (department: string) =>
  authenticatedRequest<DepartmentDetail>(
    UUID.test(department)
      ? `departments/${encodeURIComponent(department)}`
      : `departments/by-slug/${encodeURIComponent(department)}`,
  );
export const getWallPosts = (target: WallTarget, cursor?: string) =>
  authenticatedRequest<WallPage>(
    `${base(target)}/posts?${new URLSearchParams({ limit: String(WALL_PAGE_SIZE), ...(cursor ? { cursor } : {}) })}`,
  );
export const getWallReplies = (target: WallTarget, postId: string, cursor?: string) =>
  authenticatedRequest<{ items: WallPost[]; nextCursor: string | null }>(
    `${base(target)}/posts/${encodeURIComponent(postId)}/replies${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`,
  );
export const createWallPost = (target: WallTarget, content: string, images: string[] = []) =>
  authenticatedRequest<WallPost>(`${base(target)}/posts`, 'POST', {
    content,
    ...(images.length ? { images } : {}),
  });
export const replyToWallPost = (target: WallTarget, postId: string, content: string) =>
  authenticatedRequest<WallPost>(
    `${base(target)}/posts/${encodeURIComponent(postId)}/replies`,
    'POST',
    { content },
  );
export const deleteWallPost = (target: WallTarget, postId: string) =>
  authenticatedRequest<null>(`${base(target)}/posts/${encodeURIComponent(postId)}`, 'DELETE');
