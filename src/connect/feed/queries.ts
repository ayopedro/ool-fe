import { useLoad } from '../../common/hooks/useLoad';
import { getCelebrations } from '../../common/feed/celebrations';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { usePagedList } from '../../common/hooks/usePagedList';
import { getFeed, getFeedItem, isFeedType } from './api/feed';
import type { FeedItem } from './api/feed';

export const feedKeys = {
  list: (userId: string | undefined, mine: boolean) => ['feed', userId, mine] as const,
  item: (type: FeedItem['type'], sourceId: string | null) =>
    ['feed', 'item', type, sourceId] as const,
};

/** The member's feed (or only their own posts), a page at a time. */
export function useFeedList(userId: string | undefined, mine: boolean, enabled: boolean) {
  return usePagedList(
    feedKeys.list(userId, mine),
    (cursor: string | null) => getFeed(cursor ?? undefined, { mine }),
    (page) => page.nextCursor,
    'Your feed could not be loaded.',
    { enabled },
  );
}

/**
 * The post a notification links to (?post=<id>&type=<type>). It is found among the loaded items,
 * or fetched on its own when it isn't there. If it has gone, the link is dropped from the URL.
 */
export function useLinkedFeedPost(items: FeedItem[], loading: boolean) {
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedPost = searchParams.get('post');
  const typeParam = searchParams.get('type');
  const linkedType = isFeedType(typeParam) ? typeParam : 'MEMBER_POST';
  const linkedItemId = linkedPost
    ? items.find((entry) => entry.type === linkedType && entry.sourceId === linkedPost)?.id
    : undefined;
  const key = feedKeys.item(linkedType, linkedPost);

  function clearLink() {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('post');
        next.delete('type');
        return next;
      },
      { replace: true },
    );
  }

  const { data: fetchedPost } = useQuery({
    queryKey: key,
    enabled: !loading && Boolean(linkedPost) && !linkedItemId,
    retry: false,
    queryFn: () =>
      getFeedItem(linkedType, linkedPost ?? '').catch((failure: unknown) => {
        toast.error('That post is no longer available.');
        clearLink();
        throw failure;
      }),
  });
  return {
    linked: Boolean(linkedPost),
    linkedItemId,
    fetched: !linkedItemId && fetchedPost ? fetchedPost : null,
    key,
    clearLink,
  };
}

export function useWeekCelebrations(enabled: boolean) {
  return useQuery({
    queryKey: ['celebrations', 7],
    queryFn: () => getCelebrations(7),
    enabled,
  });
}

export function useMonthCelebrations() {
  return useLoad(
    ['celebrations', 31],
    () => getCelebrations(31),
    'Celebrations could not be loaded.',
  );
}
