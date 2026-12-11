import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import { useLoad } from '../../common/hooks/useLoad';
import { errorMessage } from '../../common/lib/errors';
import { addComment, deleteComment, getComments } from './api/feed';
import type { FeedComment, FeedItem } from './api/feed';
import { encodeMentions, type Mention } from './mentions';

/** Comments shown per page; older pages load on demand so long threads never flood the screen. */
const COMMENT_PAGE_SIZE = 10;

/** A feed item's comments: the latest page, earlier ones on demand, posting and deleting. */
export function useCommentThread(
  item: Pick<FeedItem, 'type' | 'sourceId'>,
  onCountChange: (delta: number) => void,
) {
  const confirm = useConfirmation();
  const [draft, setDraft] = useState('');
  const [mentions, setMentions] = useState<Mention[]>([]);
  // What is being worked on: 'earlier', 'send', or the id of a comment being deleted.
  const [busy, setBusy] = useState<string | null>(null);
  const { type, sourceId } = item;
  const thread = useLoad(
    ['comments', type, sourceId],
    () => getComments({ type, sourceId }, { limit: COMMENT_PAGE_SIZE }),
    'Comments could not be loaded.',
  );
  const comments = thread.data?.items ?? null;
  const setComments = (update: (items: FeedComment[]) => FeedComment[]) =>
    thread.setData((page) => page && { ...page, items: update(page.items) });

  async function loadEarlier() {
    if (!comments?.length || busy) return;
    setBusy('earlier');
    try {
      const page = await getComments(item, { before: comments[0].id, limit: COMMENT_PAGE_SIZE });
      thread.setData(
        (current) =>
          current && {
            ...current,
            items: [...page.items, ...current.items],
            hasEarlier: page.hasEarlier,
          },
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Earlier comments could not be loaded.'));
    } finally {
      setBusy(null);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || busy) return;
    setBusy('send');
    try {
      const comment = await addComment(item, encodeMentions(body, mentions));
      setComments((current) => [...current, comment]);
      setDraft('');
      setMentions([]);
      onCountChange(1);
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your comment could not be posted.'));
    } finally {
      setBusy(null);
    }
  }

  async function remove(comment: FeedComment) {
    if (
      busy ||
      !(await confirm({
        message: comment.isOwner
          ? 'Delete your comment?'
          : `Remove ${comment.author.displayName}’s comment?`,
        confirmLabel: 'Delete comment',
      }))
    )
      return;
    setBusy(comment.id);
    try {
      await deleteComment(comment.id);
      setComments((current) => current.filter((entry) => entry.id !== comment.id));
      onCountChange(-1);
    } catch (failure) {
      toast.error(errorMessage(failure, 'The comment could not be deleted.'));
    } finally {
      setBusy(null);
    }
  }

  return {
    comments,
    hasEarlier: thread.data?.hasEarlier ?? false,
    error: thread.error,
    reload: thread.reload,
    setComments,
    draft,
    setDraft,
    mentions,
    setMentions,
    busy,
    loadEarlier,
    submit,
    remove,
  };
}

export type CommentThreadState = ReturnType<typeof useCommentThread>;
