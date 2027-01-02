import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { deleteFellowshipPost } from '../../common/fellowships/api/fellowships';
import { errorMessage } from '../../common/lib/errors';
import {
  createFeedPost,
  deleteFeedPost,
  getFeedItem,
  mergeFeedItems,
  setFeedReaction,
} from './api/feed';
import type { FeedItem, FeedReaction } from './api/feed';
import { encodeMentions } from './mentions';
import type { MemberFeedState } from './useMemberFeed';

/**
 * What members do on the feed: share a post, delete one, react, and load more. Each one checks
 * it is still for the same person and view before it touches the page.
 */
export function useFeedActions(state: MemberFeedState) {
  const {
    feed,
    loading,
    error,
    busy,
    setBusy,
    setActionError,
    version,
    reactionPending,
    draft,
    setDraft,
    draftMentions,
    setDraftMentions,
    photos,
    setWishedIds,
    setConfirmDelete,
    patchItem,
    owned,
  } = state;

  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    // Words, photos or both; wait for photos still uploading.
    if ((!content && !photos.photos.length) || !photos.ready || busy || loading || error) return;
    const current = version.current;
    setBusy('share');
    setActionError(null);
    try {
      const post = await createFeedPost(encodeMentions(content, draftMentions), photos.urls);
      if (version.current === current) {
        feed.setItems((previous) => mergeFeedItems([post], previous));
        if (draftMentions.length)
          setWishedIds(
            (wished) => new Set([...wished, ...draftMentions.map((mention) => mention.id)]),
          );
        setDraft('');
        setDraftMentions([]);
        photos.clear();
        toast.success('Your post has been shared.');
      }
    } catch (failure) {
      if (version.current === current)
        toast.error(errorMessage(failure, 'Your post could not be shared.'));
    } finally {
      if (version.current === current) setBusy(null);
    }
  }

  async function remove(item: FeedItem) {
    if (busy) return;
    const current = version.current;
    const own = owned(item);
    setBusy(item.id);
    setActionError(null);
    try {
      if (item.type === 'FELLOWSHIP_POST' && item.fellowshipId)
        await deleteFellowshipPost(item.fellowshipId, item.sourceId);
      else await deleteFeedPost(item.sourceId);
      if (version.current === current) {
        feed.setItems((previous) => previous.filter((entry) => entry.id !== item.id));
        setConfirmDelete(null);
        toast.success(own ? 'Your post has been deleted.' : 'The post has been removed.');
      }
    } catch (failure) {
      if (version.current === current)
        toast.error(
          errorMessage(
            failure,
            own ? 'Your post could not be deleted.' : 'The post could not be removed.',
          ),
        );
    } finally {
      if (version.current === current) setBusy(null);
    }
  }

  /** Shows the reaction straight away, then saves it and settles the counts from the server. */
  async function react(item: FeedItem, selected: FeedReaction) {
    if (busy || reactionPending.current) return;
    reactionPending.current = true;
    const current = version.current;
    const reaction = item.myReaction === selected ? null : selected;
    const reactionCounts = { ...item.reactionCounts };
    if (item.myReaction)
      reactionCounts[item.myReaction] = Math.max(0, reactionCounts[item.myReaction] - 1);
    if (reaction) reactionCounts[reaction] += 1;
    setBusy(`reaction:${item.id}`);
    patchItem(item.id, () => ({ myReaction: reaction, reactionCounts }));
    try {
      await setFeedReaction(item, reaction);
    } catch (failure) {
      if (version.current === current) {
        patchItem(item.id, () => ({
          myReaction: item.myReaction,
          reactionCounts: item.reactionCounts,
        }));
        toast.error(errorMessage(failure, 'Your reaction could not be saved. Please try again.'));
        setBusy(null);
        reactionPending.current = false;
      }
      return;
    }
    try {
      const refreshed = await getFeedItem(item.type, item.sourceId);
      if (version.current === current)
        patchItem(item.id, () => ({
          reactionCounts: refreshed.reactionCounts,
          myReaction: refreshed.myReaction,
        }));
    } catch {
      // The reaction is saved; keep the optimistic count rather than interrupting with a message.
    } finally {
      if (version.current === current) {
        setBusy(null);
        reactionPending.current = false;
      }
    }
  }

  async function loadMore() {
    if (!feed.hasMore || busy) return;
    setBusy('more');
    setActionError(null);
    const failure = await feed.loadMore('More updates could not be loaded.');
    if (failure) setActionError(failure);
    setBusy(null);
  }

  return { share, remove, react, loadMore };
}

export type FeedActions = ReturnType<typeof useFeedActions>;
