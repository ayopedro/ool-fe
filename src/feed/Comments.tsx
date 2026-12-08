import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { Loading } from '../components/Loading';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Send, Trash2 } from 'lucide-react';
import {
  addComment,
  COMMENT_MAX_LENGTH,
  deleteComment,
  getComments,
  REACTIONS,
  setCommentReaction,
} from './api';
import type { FeedComment, FeedItem, FeedReaction } from './api';
import { useConfirmation } from '../components/Confirmation';
import { MentionText, MentionTextarea } from './MentionField';
import { encodeMentions } from './mentions';
import type { Mention } from './mentions';
import './Comments.css';
import { ReportButton } from '../safety/ReportButton';

function relative(value: string) {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value));
}

const emptyCounts = (): Record<FeedReaction, number> => ({
  LIKE: 0,
  LOVE: 0,
  PRAY: 0,
  CELEBRATE: 0,
  LAUGH: 0,
});

/** A small "React" control under a comment, with the reactions it already has. */
function CommentReactions({
  comment,
  onChange,
}: {
  comment: FeedComment;
  onChange: (patch: Pick<FeedComment, 'reactionCounts' | 'myReaction'>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const counts = comment.reactionCounts ?? emptyCounts();
  const mine = comment.myReaction ?? null;
  const used = REACTIONS.filter((reaction) => counts[reaction.type] > 0);
  const total = used.reduce((sum, reaction) => sum + counts[reaction.type], 0);
  const chosen = REACTIONS.find((reaction) => reaction.type === mine);

  async function react(type: FeedReaction) {
    if (busy) return;
    setOpen(false);
    const next = mine === type ? null : type;
    const updated = { ...counts };
    if (mine) updated[mine] = Math.max(0, updated[mine] - 1);
    if (next) updated[next] += 1;
    const previous = { reactionCounts: counts, myReaction: mine };
    onChange({ reactionCounts: updated, myReaction: next });
    setBusy(true);
    try {
      await setCommentReaction(comment.id, next);
    } catch (failure) {
      onChange(previous);
      toast.error(failure instanceof Error ? failure.message : 'Your reaction could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="comment-reactions"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <button
        className={`comment-react${chosen ? ' is-chosen' : ''}`}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {chosen ? (
          <>
            <span aria-hidden="true">{chosen.emoji}</span>
            <span style={{ color: chosen.colour }}>{chosen.done}</span>
          </>
        ) : (
          'React'
        )}
      </button>
      {total > 0 && (
        <span
          className="comment-reaction-summary"
          aria-label={`${total} ${total === 1 ? 'reaction' : 'reactions'}`}
        >
          <span aria-hidden="true">
            {used
              .slice(0, 3)
              .map((reaction) => reaction.emoji)
              .join('')}
          </span>
          {total}
        </span>
      )}
      {open && (
        <div className="comment-reaction-menu" role="group" aria-label="Reactions">
          {REACTIONS.map(({ type, emoji, label }) => (
            <button
              key={type}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={mine === type}
              disabled={busy}
              onClick={() => {
                void react(type);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Comments shown per page; older pages load on demand so long threads never flood the screen. */
export const COMMENT_PAGE_SIZE = 10;

/** Comment thread for a feed item. Loads the latest page; earlier ones load on demand. */
export function CommentThread({
  item,
  autoFocus,
  viewerInitial,
  total,
  onCountChange,
}: {
  item: Pick<FeedItem, 'type' | 'sourceId'>;
  autoFocus?: boolean;
  viewerInitial: string;
  /** The item's comment count, used to say how many earlier comments remain. */
  total?: number;
  onCountChange: (delta: number) => void;
}) {
  const { user } = useAuth();
  const confirm = useConfirmation();
  const [comments, setComments] = useState<FeedComment[] | null>(null);
  const [hasEarlier, setHasEarlier] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState('');
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const { type, sourceId } = item;
  useEffect(() => {
    let active = true;
    getComments({ type, sourceId }, { limit: COMMENT_PAGE_SIZE })
      .then((page) => {
        if (!active) return;
        setComments(page.items);
        setHasEarlier(page.hasEarlier);
        setError(null);
        if (autoFocus) input.current?.focus();
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Comments could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [type, sourceId, attempt, autoFocus]);

  async function loadEarlier() {
    if (!comments?.length || busy) return;
    setBusy('earlier');
    try {
      const page = await getComments(item, {
        before: comments[0].id,
        limit: COMMENT_PAGE_SIZE,
      });
      setComments((current) => [...page.items, ...(current ?? [])]);
      setHasEarlier(page.hasEarlier);
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'Earlier comments could not be loaded.',
      );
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
      setComments((current) => [...(current ?? []), comment]);
      setDraft('');
      setMentions([]);
      onCountChange(1);
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Your comment could not be posted.');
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
      setComments((current) => current?.filter((entry) => entry.id !== comment.id) ?? null);
      onCountChange(-1);
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The comment could not be deleted.');
    } finally {
      setBusy(null);
    }
  }

  const remaining = total !== undefined && comments ? total - comments.length : 0;
  const earlierLabel =
    remaining > 0 ? `View earlier comments (${remaining} more)` : 'View earlier comments';

  return (
    <div className="comment-thread">
      {error ? (
        <p className="comment-thread-state" role="alert">
          {error}{' '}
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !comments ? (
        <Loading className="comment-thread-state">Loading comments…</Loading>
      ) : (
        <>
          {hasEarlier && (
            <button
              className="comment-earlier"
              type="button"
              disabled={busy === 'earlier'}
              onClick={() => {
                void loadEarlier();
              }}
            >
              {busy === 'earlier' ? 'Loading…' : earlierLabel}
            </button>
          )}
          {comments.length > 0 && (
            <ul className="comment-list">
              {comments.map((comment) => (
                <li key={comment.id}>
                  <Avatar
                    className="comment-avatar"
                    name={comment.author.displayName}
                    photoUrl={comment.author.photoUrl}
                    initials={comment.author.displayName.charAt(0).toUpperCase()}
                  />
                  <div className="comment-bubble">
                    <p className="comment-meta">
                      <strong>
                        <Link to={`/portal/people/${encodeURIComponent(comment.author.id)}`}>
                          {comment.author.displayName}
                        </Link>
                      </strong>
                      <time dateTime={comment.createdAt}>{relative(comment.createdAt)}</time>
                    </p>
                    <p className="comment-body">
                      <MentionText text={comment.body} />
                    </p>
                    <CommentReactions
                      comment={comment}
                      onChange={(patch) =>
                        setComments(
                          (current) =>
                            current?.map((entry) =>
                              entry.id === comment.id ? { ...entry, ...patch } : entry,
                            ) ?? null,
                        )
                      }
                    />
                  </div>
                  {!comment.isOwner && (
                    <ReportButton
                      kind="FEED_COMMENT"
                      id={comment.id}
                      author={{
                        memberId: comment.author.id,
                        displayName: comment.author.displayName,
                      }}
                      onBlocked={(memberId) =>
                        setComments(
                          (current) =>
                            current?.filter((entry) => entry.author.id !== memberId) ?? null,
                        )
                      }
                    />
                  )}
                  {comment.canDelete && (
                    <button
                      className="comment-delete"
                      type="button"
                      aria-label={
                        comment.isOwner
                          ? 'Delete your comment'
                          : `Remove ${comment.author.displayName}’s comment`
                      }
                      title="Delete comment"
                      disabled={busy === comment.id}
                      onClick={() => {
                        void remove(comment);
                      }}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <form
        className="comment-form"
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <Avatar
          className="comment-avatar"
          name={viewerInitial}
          photoUrl={user?.profile?.photoUrl}
          initials={viewerInitial}
        />
        <label className="sr-only" htmlFor={`comment-${item.type}-${item.sourceId}`}>
          Write a comment
        </label>
        <MentionTextarea
          textareaRef={input}
          placement="above"
          wrapperClassName="comment-input"
          id={`comment-${item.type}-${item.sourceId}`}
          rows={1}
          maxLength={COMMENT_MAX_LENGTH}
          value={draft}
          mentions={mentions}
          onMentionsChange={setMentions}
          placeholder={
            comments?.length ? 'Comment, or @mention someone…' : 'Be the first to comment…'
          }
          onValueChange={(value, element) => {
            setDraft(value);
            element.style.height = 'auto';
            element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button type="submit" aria-label="Post comment" disabled={!draft.trim() || busy === 'send'}>
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
