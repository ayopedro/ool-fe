import { authenticatedRequest } from '../auth/session'

export type WallAccess = { departmentId: string; canView: boolean; canPost: boolean; canModerate: boolean }
export type WallPost = {
  id: string
  parentId: string | null
  content: string
  createdAt: string
  author: { id: string; name: string }
  isOwner: boolean
  canDelete: boolean
}
export type WallThread = WallPost & { replies: WallPost[]; repliesNextCursor: string | null; replyCount: number }
export type WallPage = { access: { canPost: boolean; canModerate: boolean }; items: WallThread[]; nextCursor: string | null }
export type DepartmentDetail = {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  leaderName: string
  image: string | null
  hue: string | null
  members: { id: string; firstName: string; lastName: string }[]
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const base = (department: string) => `departments/${encodeURIComponent(department)}`

export const WALL_PAGE_SIZE = 10

export const getWallAccess = (department: string) => authenticatedRequest<WallAccess>(`${base(department)}/wall`)
/** Department details (with members) by id or slug. Only visible to people who can see the wall. */
export const getDepartmentDetail = (department: string) =>
  authenticatedRequest<DepartmentDetail>(UUID.test(department) ? base(department) : `departments/by-slug/${encodeURIComponent(department)}`)
export const getWallPosts = (department: string, cursor?: string) =>
  authenticatedRequest<WallPage>(`${base(department)}/posts?${new URLSearchParams({ limit: String(WALL_PAGE_SIZE), ...(cursor ? { cursor } : {}) })}`)
export const getWallReplies = (department: string, postId: string, cursor?: string) =>
  authenticatedRequest<{ items: WallPost[]; nextCursor: string | null }>(`${base(department)}/posts/${encodeURIComponent(postId)}/replies${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`)
export const createWallPost = (department: string, content: string) => authenticatedRequest<WallPost>(`${base(department)}/posts`, 'POST', { content })
export const replyToWallPost = (department: string, postId: string, content: string) =>
  authenticatedRequest<WallPost>(`${base(department)}/posts/${encodeURIComponent(postId)}/replies`, 'POST', { content })
export const deleteWallPost = (department: string, postId: string) => authenticatedRequest<null>(`${base(department)}/posts/${encodeURIComponent(postId)}`, 'DELETE')
