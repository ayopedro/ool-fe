import { usePostPhotos } from '../../common/community/photos/postPhotos';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { hasAdminScope } from '../../common/auth/permissions';
import { useAuth } from '../../common/auth/useAuth';
import { mergeFeedItems } from './api/feed';
import type { FeedItem } from './api/feed';
import type { Mention } from './mentions';
import { useFeedList, useLinkedFeedPost } from './queries';

/** The member feed's state: the list, the composer draft, the open post and what's under way. */
export function useMemberFeed() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const hasProfile = Boolean(user?.profile);
  const [searchParams, setSearchParams] = useSearchParams();
  const mine = searchParams.get('view') === 'mine';
  const feed = useFeedList(user?.id, mine, hasProfile);
  // New posts arrive between pages, so a later page can repeat an item.
  const items = mergeFeedItems([], feed.items ?? []);
  const loading = hasProfile && feed.query.isPending;
  const [actionError, setActionError] = useState<string | null>(null);
  // What is under way: 'share', 'more', 'reaction:<id>', or the ID of a post being deleted.
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [draftMentions, setDraftMentions] = useState<Mention[]>([]);
  // Photos for the post being written; each uploads as soon as it's picked.
  const photos = usePostPhotos();
  // People wished in this visit, so their "Send wishes" turns into "Wishes sent" straight away.
  const [wishedIds, setWishedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [focusComposer, setFocusComposer] = useState(false);

  // A different person or view starts afresh: drop the draft (new person only) and half-finished actions.
  const scope = { userId: user?.id, mine };
  const [shownScope, setShownScope] = useState(scope);
  if (shownScope.userId !== scope.userId || shownScope.mine !== scope.mine) {
    setShownScope(scope);
    if (shownScope.userId !== scope.userId) {
      setDraft('');
      setDraftMentions([]);
      photos.clear();
    }
    setActionError(null);
    setBusy(null);
    setConfirmDelete(null);
    setOpenPostId(null);
  }
  // Work still under way for another person or view must not touch this one.
  const version = useRef(0);
  const reactionPending = useRef(false);
  useEffect(() => {
    version.current += 1;
    reactionPending.current = false;
  }, [user?.id, mine]);

  const link = useLinkedFeedPost(items, loading);
  const openPost =
    items.find((entry) => entry.id === (openPostId ?? link.linkedItemId)) ??
    (openPostId ? null : link.fetched);

  /** Updates an item wherever it is shown: the feed list or a post opened from a link. */
  function patchItem(id: string, patch: (item: FeedItem) => Partial<FeedItem>) {
    feed.setItems((previous) =>
      previous.map((entry) =>
        entry.id === id ? ({ ...entry, ...patch(entry) } as FeedItem) : entry,
      ),
    );
    queryClient.setQueryData<FeedItem>(link.key, (current) =>
      current?.id === id ? ({ ...current, ...patch(current) } as FeedItem) : current,
    );
  }

  function switchView(next: 'all' | 'mine') {
    if (next === (mine ? 'mine' : 'all')) return;
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      if (next === 'mine') params.set('view', 'mine');
      else params.delete('view');
      return params;
    });
  }

  function showPost(item: FeedItem, focus = false) {
    setFocusComposer(focus);
    setOpenPostId(item.id);
  }

  function closePost() {
    setOpenPostId(null);
    if (link.linked) link.clearLink();
  }

  const canModerate = hasAdminScope(user, 'feed:moderate');
  const canManageFellowships = hasAdminScope(user, 'fellowships:manage');
  // Fellowship items always report isOwner: false, so compare the author's user ID.
  // Leaders can delete fellowship posts too, but the feed can't tell who leads, so they use the wall.
  const owned = (item: FeedItem) => item.isOwner || Boolean(user && item.author?.id === user.id);
  const canDelete = (item: FeedItem) =>
    item.type === 'MEMBER_POST'
      ? owned(item) || canModerate
      : item.type === 'FELLOWSHIP_POST' &&
        Boolean(item.fellowshipId) &&
        (owned(item) || canManageFellowships);

  return {
    user,
    hasProfile,
    mine,
    feed,
    items,
    loading,
    error: feed.error,
    actionError,
    setActionError,
    busy,
    setBusy,
    version,
    reactionPending,
    draft,
    setDraft,
    draftMentions,
    setDraftMentions,
    photos,
    wishedIds,
    setWishedIds,
    confirmDelete,
    setConfirmDelete,
    openPost,
    focusComposer,
    patchItem,
    switchView,
    showPost,
    closePost,
    owned,
    canDelete,
  };
}

export type MemberFeedState = ReturnType<typeof useMemberFeed>;
