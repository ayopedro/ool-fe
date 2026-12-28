import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import { usePagedList } from '../../common/hooks/usePagedList';
import { errorMessage } from '../../common/lib/errors';
import { createWallPost, deleteWallPost, getWallPosts } from '../../common/departments/wall';
import type { WallPost, WallTarget, WallThread } from '../../common/departments/wall';
import { usePostPhotos } from '../../common/community/photos/postPhotos';

/** A team wall's posts, a page at a time, with posting and deleting. */
export function useWallPosts(target: WallTarget) {
  const confirm = useConfirmation();
  const wall = usePagedList(
    ['wall', target.kind, target.ref],
    (cursor: string | null) => getWallPosts(target, cursor ?? undefined),
    (page) => page.nextCursor,
    'The wall could not be loaded.',
  );
  const setThreads = (update: (current: WallThread[]) => WallThread[]) => wall.setItems(update);
  const [draft, setDraft] = useState('');
  const photos = usePostPhotos();
  // What is being worked on: 'post', 'more', or the id of a post being deleted.
  const [busy, setBusy] = useState<string | null>(null);

  async function share(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if ((!content && !photos.urls.length) || !photos.ready || busy) return;
    setBusy('post');
    try {
      const post = await createWallPost(target, content, photos.urls);
      setThreads((current) => [
        { ...post, replies: [], repliesNextCursor: null, replyCount: 0 },
        ...current,
      ]);
      setDraft('');
      photos.clear();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your post could not be shared.'));
    } finally {
      setBusy(null);
    }
  }

  async function loadMore() {
    if (!wall.hasMore || busy) return;
    setBusy('more');
    const failure = await wall.loadMore('More posts could not be loaded.');
    if (failure) toast.error(failure);
    setBusy(null);
  }

  async function remove(post: WallPost) {
    if (
      busy ||
      !(await confirm({
        message: post.parentId ? 'Delete this reply?' : 'Delete this post and its replies?',
        confirmLabel: 'Delete',
      }))
    )
      return;
    setBusy(post.id);
    try {
      await deleteWallPost(target, post.id);
      setThreads((current) =>
        post.parentId
          ? current.map((thread) =>
              thread.id === post.parentId
                ? {
                    ...thread,
                    replies: thread.replies.filter((reply) => reply.id !== post.id),
                    replyCount: Math.max(0, thread.replyCount - 1),
                  }
                : thread,
            )
          : current.filter((thread) => thread.id !== post.id),
      );
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'It could not be deleted.'));
    } finally {
      setBusy(null);
    }
  }

  function updateThread(id: string, change: (thread: WallThread) => WallThread) {
    setThreads((current) => current.map((thread) => (thread.id === id ? change(thread) : thread)));
  }

  return {
    threads: wall.items,
    error: wall.error,
    hasMore: wall.hasMore,
    reload: wall.reload,
    draft,
    setDraft,
    photos,
    busy,
    share,
    loadMore,
    remove,
    updateThread,
  };
}

export type WallPosts = ReturnType<typeof useWallPosts>;
