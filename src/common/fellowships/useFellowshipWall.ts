import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { formErrorMessage } from '../auth/formErrors';
import { useAuth } from '../auth/useAuth';
import { useConfirmation } from '../components/useConfirmation';
import { errorMessage } from '../lib/errors';
import {
  createFellowshipPost,
  deleteFellowshipPost,
  getFellowshipReplies,
  mergeReplies,
} from './api/fellowships';
import type { FellowshipPost } from './api/types';
import { useFellowshipPosts } from './queries';

type ReplyPage = { loading: boolean; error: string | null; empty: boolean };

/** The fellowship wall: its posts and replies, and sharing, deleting and paging through them. */
export function useFellowshipWall(fellowshipId: string) {
  const { user } = useAuth();
  const confirm = useConfirmation();
  const wall = useFellowshipPosts(fellowshipId);
  const setPosts = wall.setItems;
  const [postBusy, setPostBusy] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [postBody, setPostBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyOpen, setReplyOpen] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [replyPages, setReplyPages] = useState<Record<string, ReplyPage>>({});
  const replyRequests = useRef(new Set<string>());

  async function submitPost(body: string, parentId?: string, images: string[] = []) {
    if (postBusy) return;
    setPostBusy(true);
    setActionError(null);
    try {
      const post = await createFellowshipPost(fellowshipId, body, parentId, images);
      setPosts((current) =>
        parentId
          ? current.map((item) =>
              item.id === parentId
                ? { ...item, replies: mergeReplies(item.replies ?? [], [post]) }
                : item,
            )
          : [{ ...post, replies: [] }, ...current],
      );
      if (parentId) {
        setReplyDrafts((current) => ({ ...current, [parentId]: '' }));
        setReplyOpen((current) => ({ ...current, [parentId]: false }));
      } else setPostBody('');
      toast.success('Your post has been shared.');
    } catch (failure) {
      toast.error(formErrorMessage(failure, 'Your post could not be shared.', ['content']));
      throw failure;
    } finally {
      setPostBusy(false);
    }
  }

  async function deletePost(post: FellowshipPost) {
    if (deletingPostId || !user) return;
    const own = post.author.id === user.id;
    const kind = post.parentId ? 'reply' : 'post';
    const whose = own
      ? `your ${kind}`
      : `this ${kind} by ${post.author.displayName || 'a fellowship member'}`;
    const message = `Delete ${whose}?${post.parentId ? '' : ' Its replies will be deleted too.'}`;
    if (!(await confirm({ message, confirmLabel: `Delete ${kind}` }))) return;
    setDeletingPostId(post.id);
    try {
      await deleteFellowshipPost(fellowshipId, post.id);
      setPosts((current) =>
        post.parentId
          ? current.map((item) =>
              item.id === post.parentId
                ? { ...item, replies: (item.replies ?? []).filter((reply) => reply.id !== post.id) }
                : item,
            )
          : current.filter((item) => item.id !== post.id),
      );
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, `The ${kind} could not be deleted.`));
    } finally {
      setDeletingPostId(null);
    }
  }

  /** Hides everything by a member the person has just blocked. */
  function hideMember(memberId: string) {
    setPosts((current) =>
      current
        .filter((entry) => entry.author.memberId !== memberId)
        .map((entry) => ({
          ...entry,
          replies: entry.replies?.filter((reply) => reply.author.memberId !== memberId),
        })),
    );
  }

  async function loadMorePosts() {
    setActionError(null);
    const failure = await wall.loadMore('More posts could not be loaded.');
    if (failure) setActionError(failure);
  }

  function reload() {
    replyRequests.current.clear();
    setReplyPages({});
    wall.reload();
  }

  async function loadMoreReplies(post: FellowshipPost) {
    if (!post.repliesNextCursor || replyRequests.current.has(post.id)) return;
    replyRequests.current.add(post.id);
    const setPage = (page: ReplyPage) =>
      setReplyPages((current) => ({ ...current, [post.id]: page }));
    setPage({ loading: true, error: null, empty: false });
    try {
      const page = await getFellowshipReplies(fellowshipId, post.id, post.repliesNextCursor);
      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                replies: mergeReplies(item.replies ?? [], page.items),
                repliesNextCursor: page.nextCursor,
              }
            : item,
        ),
      );
      setPage({ loading: false, error: null, empty: page.items.length === 0 && !page.nextCursor });
    } catch (failure) {
      setPage({
        loading: false,
        error: errorMessage(failure, 'More replies could not be loaded.'),
        empty: false,
      });
    } finally {
      replyRequests.current.delete(post.id);
    }
  }

  return {
    posts: wall.items ?? [],
    loading: !wall.items && !wall.error,
    error: wall.error,
    hasMore: wall.hasMore,
    loadingMore: wall.loadingMore,
    postBusy,
    deletingPostId,
    postBody,
    setPostBody,
    replyDrafts,
    setReplyDrafts,
    replyOpen,
    setReplyOpen,
    actionError,
    replyPages,
    submitPost,
    deletePost,
    hideMember,
    loadMorePosts,
    reload,
    loadMoreReplies,
  };
}

export type FellowshipWallState = ReturnType<typeof useFellowshipWall>;
