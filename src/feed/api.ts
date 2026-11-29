import { authenticatedRequest } from '../auth/session'

export type FeedReaction = 'LIKE' | 'LOVE' | 'PRAY' | 'CELEBRATE' | 'LAUGH'

export type FeedItem = {
  id: string
  sourceId: string
  text: string
  title: string | null
  author: { id: string; displayName: string } | null
  fellowshipId?: string
  fellowshipName?: string
  recipientName?: string
  isOwner: boolean
  reactionCounts: Record<FeedReaction, number>
  myReaction: FeedReaction | null
} & (
  | { type: 'ANNOUNCEMENT'; createdAt: string | null }
  | { type: 'FELLOWSHIP_POST' | 'RECOGNITION' | 'MEMBER_POST'; createdAt: string }
)

export type FeedPage = { items: FeedItem[]; nextCursor: string | null }

/** Posts loaded per page; "Load more" fetches the next page. */
export const FEED_PAGE_SIZE = 8

export function getFeed(cursor?: string) {
  const query = new URLSearchParams({ limit: String(FEED_PAGE_SIZE) })
  if (cursor) query.set('cursor', cursor)
  return authenticatedRequest<FeedPage>(`feed?${query}`)
}

export function createFeedPost(content: string) {
  return authenticatedRequest<FeedItem>('feed/posts', 'POST', { content })
}

export function deleteFeedPost(id: string) {
  return authenticatedRequest<null>(`feed/posts/${encodeURIComponent(id)}`, 'DELETE')
}

export function setFeedReaction(item: FeedItem, reaction: FeedReaction | null) {
  const path = `feed/items/${encodeURIComponent(item.type)}/${encodeURIComponent(item.sourceId)}/reaction`
  return reaction ? authenticatedRequest<null>(path, 'PUT', { reaction }) : authenticatedRequest<null>(path, 'DELETE')
}

export function mergeFeedItems(current: FeedItem[], incoming: FeedItem[]) {
  const seen = new Set(current.map((item) => item.id))
  return [...current, ...incoming.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })]
}
