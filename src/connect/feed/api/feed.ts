import { authenticatedRequest } from '../../../common/auth/session';

export type FeedReaction = 'LIKE' | 'LOVE' | 'PRAY' | 'CELEBRATE' | 'LAUGH';

export type FeedItem = {
  id: string;
  sourceId: string;
  text: string;
  title: string | null;
  /** Announcements with a picture. */
  imageUrl?: string | null;
  /** Photos on a member's post, in order. */
  images?: string[];
  imageAlt?: string | null;
  /** `id` is the author's user id; `memberId` (when present) opens their profile. */
  author: {
    id: string;
    memberId?: string;
    displayName: string;
    photoUrl?: string | null;
  } | null;
  fellowshipId?: string;
  fellowshipName?: string;
  recipientName?: string;
  isOwner: boolean;
  reactionCounts: Record<FeedReaction, number>;
  myReaction: FeedReaction | null;
  /** Null for items that do not take comments (fellowship posts use wall replies). */
  commentCount?: number | null;
} & (
  | { type: 'ANNOUNCEMENT'; createdAt: string | null }
  | {
      type: 'FELLOWSHIP_POST' | 'RECOGNITION' | 'MEMBER_POST';
      createdAt: string;
    }
);

export type FeedPage = { items: FeedItem[]; nextCursor: string | null };

/** Posts loaded per page; "Load more" fetches the next page. */
export const FEED_PAGE_SIZE = 8;

export function getFeed(cursor?: string, options: { mine?: boolean } = {}) {
  const query = new URLSearchParams({ limit: String(FEED_PAGE_SIZE) });
  if (cursor) query.set('cursor', cursor);
  if (options.mine) query.set('mine', 'true');
  return authenticatedRequest<FeedPage>(`feed?${query}`);
}

/** One feed item as the feed shows it, e.g. to open a post from a notification. */
export function getFeedItem(type: FeedItem['type'], sourceId: string) {
  return authenticatedRequest<FeedItem>(
    `feed/items/${encodeURIComponent(type)}/${encodeURIComponent(sourceId)}`,
  );
}

const feedTypes: FeedItem['type'][] = [
  'ANNOUNCEMENT',
  'FELLOWSHIP_POST',
  'RECOGNITION',
  'MEMBER_POST',
];
export function isFeedType(value: string | null): value is FeedItem['type'] {
  return feedTypes.includes(value as FeedItem['type']);
}

/** Link that opens a post (with its comments) on the feed. */
export function feedPostLink(type: FeedItem['type'], sourceId: string) {
  const query = new URLSearchParams({ post: sourceId });
  if (type !== 'MEMBER_POST') query.set('type', type);
  return `/portal?${query}`;
}

export function createFeedPost(content: string, images: string[] = []) {
  return authenticatedRequest<FeedItem>('feed/posts', 'POST', { content, images });
}

export function deleteFeedPost(id: string) {
  return authenticatedRequest<null>(`feed/posts/${encodeURIComponent(id)}`, 'DELETE');
}

/** Anything that takes reactions: feed items, and posts on group and department walls. */
export type ReactableType = FeedItem['type'] | 'GROUP_POST' | 'DEPARTMENT_POST';

/** What reacting needs: the item, its counts and the viewer's own reaction. */
export type ReactableItem = Pick<FeedItem, 'sourceId' | 'reactionCounts' | 'myReaction'> & {
  type: ReactableType;
};

export function setFeedReaction(
  item: Pick<ReactableItem, 'type' | 'sourceId'>,
  reaction: FeedReaction | null,
) {
  const path = `feed/items/${encodeURIComponent(item.type)}/${encodeURIComponent(item.sourceId)}/reaction`;
  return reaction
    ? authenticatedRequest<null>(path, 'PUT', { reaction })
    : authenticatedRequest<null>(path, 'DELETE');
}

export type FeedReactor = {
  reaction: FeedReaction;
  member: { id: string; displayName: string; photoUrl: string | null };
  isMe: boolean;
};

/** Who reacted to a post, grouped by reaction and then by name. */
export function getFeedReactions(item: Pick<ReactableItem, 'type' | 'sourceId'>) {
  return authenticatedRequest<FeedReactor[]>(
    `feed/items/${encodeURIComponent(item.type)}/${encodeURIComponent(item.sourceId)}/reactions`,
  );
}

export function setCommentReaction(commentId: string, reaction: FeedReaction | null) {
  const path = `feed/comments/${encodeURIComponent(commentId)}/reaction`;
  return reaction
    ? authenticatedRequest<null>(path, 'PUT', { reaction })
    : authenticatedRequest<null>(path, 'DELETE');
}

/** `done` is what the button says once you've reacted, in `colour`, as in the app. */
export const REACTIONS: {
  type: FeedReaction;
  emoji: string;
  label: string;
  done: string;
  colour: string;
}[] = [
  {
    type: 'LIKE',
    emoji: '👍',
    label: 'Like',
    done: 'Liked',
    colour: '#3c1076',
  },
  {
    type: 'LOVE',
    emoji: '❤️',
    label: 'Love',
    done: 'Loved',
    colour: '#be123c',
  },
  {
    type: 'PRAY',
    emoji: '🙏',
    label: 'Pray',
    done: 'Praying',
    colour: '#92400e',
  },
  {
    type: 'CELEBRATE',
    emoji: '🎉',
    label: 'Celebrate',
    done: 'Celebrated',
    colour: '#a21caf',
  },
  {
    type: 'LAUGH',
    emoji: '😂',
    label: 'Haha',
    done: 'Haha',
    colour: '#854d0e',
  },
];

/** "You and 2 others", "You", or the total: who reacted, as in the app. */
export function reactionSummary(total: number, mine: boolean) {
  if (!mine) return String(total);
  const others = total - 1;
  return others ? `You and ${others} other${others === 1 ? '' : 's'}` : 'You';
}

export function mergeFeedItems(current: FeedItem[], incoming: FeedItem[]) {
  const seen = new Set(current.map((item) => item.id));
  return [
    ...current,
    ...incoming.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    }),
  ];
}

export type FeedComment = {
  id: string;
  body: string;
  createdAt: string;
  /** `id` is the commenter's member id. */
  author: { id: string; displayName: string; photoUrl?: string | null };
  isOwner: boolean;
  canDelete: boolean;
  reactionCounts?: Record<FeedReaction, number>;
  myReaction?: FeedReaction | null;
};
export type CommentPage = { items: FeedComment[]; hasEarlier: boolean };

const commentsPath = (item: Pick<FeedItem, 'type' | 'sourceId'>) =>
  `feed/items/${encodeURIComponent(item.type)}/${encodeURIComponent(item.sourceId)}/comments`;

export function getComments(
  item: Pick<FeedItem, 'type' | 'sourceId'>,
  options: { before?: string; limit?: number } = {},
) {
  const params = new URLSearchParams();
  if (options.before) params.set('before', options.before);
  if (options.limit) params.set('limit', String(options.limit));
  const query = params.toString();
  return authenticatedRequest<CommentPage>(`${commentsPath(item)}${query ? `?${query}` : ''}`);
}

export function addComment(item: Pick<FeedItem, 'type' | 'sourceId'>, body: string) {
  return authenticatedRequest<FeedComment>(commentsPath(item), 'POST', {
    body,
  });
}

export function deleteComment(id: string) {
  return authenticatedRequest<null>(`feed/comments/${encodeURIComponent(id)}`, 'DELETE');
}

export const COMMENT_MAX_LENGTH = 1000;
