import {
  type WallPost,
  type WallTarget,
  type WallThread,
  replyToWallPost,
  getWallReplies,
} from '../wall';
import { Avatar } from '../../components/Avatar';
import { when } from '../wallFormat';
import { ReportButton } from '../../safety/components/ReportButton';
import { Trash2, Send, MessageCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';

export function PostBody({
  post,
  busy,
  onDelete,
  reportKind,
  onBlocked,
}: {
  post: WallPost;
  busy: string | null;
  onDelete: (post: WallPost) => void;
  reportKind: 'GROUP_POST' | 'DEPARTMENT_POST';
  onBlocked: () => void;
}) {
  return (
    <>
      <Avatar
        className="dept-wall-avatar"
        name={post.author.name}
        photoUrl={post.author.photoUrl}
      />
      <div className="dept-wall-post-main">
        <p className="dept-wall-byline">
          <strong>{post.author.name}</strong>
          <time dateTime={post.createdAt}>{when(post.createdAt)}</time>
        </p>
        <p className="dept-wall-content">{post.content}</p>
      </div>
      {!post.isOwner && (
        <ReportButton
          kind={reportKind}
          id={post.id}
          author={{ memberId: post.author.id, displayName: post.author.name }}
          onBlocked={onBlocked}
        />
      )}
      {post.canDelete && (
        <button
          className="dept-wall-delete"
          type="button"
          aria-label={post.parentId ? 'Delete reply' : 'Delete post'}
          title={post.parentId ? 'Delete reply' : 'Delete post'}
          disabled={busy === post.id}
          onClick={() => onDelete(post)}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      )}
    </>
  );
}

export function WallThreadItem({
  department,
  thread,
  canPost,
  busy,
  onDelete,
  onChange,
  onBlocked,
}: {
  department: WallTarget;
  thread: WallThread;
  canPost: boolean;
  busy: string | null;
  onDelete: (post: WallPost) => void;
  onChange: (change: (thread: WallThread) => WallThread) => void;
  onBlocked: () => void;
}) {
  const reportKind = department.kind === 'groups' ? 'GROUP_POST' : 'DEPARTMENT_POST';
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const hidden = thread.replyCount - thread.replies.length;

  async function send(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const reply = await replyToWallPost(department, thread.id, content);
      onChange((current) => ({
        ...current,
        replies: [...current.replies, reply],
        replyCount: current.replyCount + 1,
      }));
      setDraft('');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your reply could not be sent.'));
    } finally {
      setSending(false);
    }
  }

  async function more() {
    if (loading || !thread.repliesNextCursor) return;
    setLoading(true);
    try {
      const page = await getWallReplies(department, thread.id, thread.repliesNextCursor);
      onChange((current) => ({
        ...current,
        replies: [
          ...current.replies,
          ...page.items.filter((item) => !current.replies.some((reply) => reply.id === item.id)),
        ],
        repliesNextCursor: page.nextCursor,
      }));
    } catch (failure) {
      toast.error(errorMessage(failure, 'Replies could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <li className="dept-wall-thread">
      <article className="dept-wall-post">
        <PostBody
          post={thread}
          busy={busy}
          onDelete={onDelete}
          reportKind={reportKind}
          onBlocked={onBlocked}
        />
      </article>
      {(thread.replies.length > 0 || hidden > 0) && (
        <ul className="dept-wall-replies">
          {thread.replies.map((reply) => (
            <li key={reply.id} className="dept-wall-post is-reply">
              <PostBody
                post={reply}
                busy={busy}
                onDelete={onDelete}
                reportKind={reportKind}
                onBlocked={onBlocked}
              />
            </li>
          ))}
          {hidden > 0 && thread.repliesNextCursor && (
            <li>
              <button
                className="dept-wall-link"
                type="button"
                disabled={loading}
                onClick={() => {
                  void more();
                }}
              >
                {loading ? 'Loading…' : `View ${hidden} more ${hidden === 1 ? 'reply' : 'replies'}`}
              </button>
            </li>
          )}
        </ul>
      )}
      {canPost &&
        (replying ? (
          <form
            className="dept-wall-reply-form"
            onSubmit={(event) => {
              void send(event);
            }}
          >
            <label className="sr-only" htmlFor={`reply-${thread.id}`}>
              Reply to {thread.author.name}
            </label>
            <textarea
              id={`reply-${thread.id}`}
              rows={1}
              value={draft}
              autoFocus
              placeholder="Write a reply…"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <button type="submit" aria-label="Send reply" disabled={!draft.trim() || sending}>
              <Send size={15} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <button
            className="dept-wall-link dept-wall-reply-toggle"
            type="button"
            onClick={() => setReplying(true)}
          >
            <MessageCircle size={15} aria-hidden="true" />
            Reply
          </button>
        ))}
    </li>
  );
}
