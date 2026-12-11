import { useEffect, useRef } from 'react';
import { Loading } from '../../../common/components/Loading';
import type { FeedItem } from '../api/feed';
import { useCommentThread } from '../useCommentThread';
import { CommentItem } from './CommentItem';
import { CommentForm } from './CommentForm';
import './Comments.css';

type Props = {
  item: Pick<FeedItem, 'type' | 'sourceId'>;
  autoFocus?: boolean;
  viewerInitial: string;
  /** The item's comment count, used to say how many earlier comments remain. */
  total?: number;
  onCountChange: (delta: number) => void;
};

/** Comment thread for a feed item. Loads the latest page; earlier ones load on demand. */
export function CommentThread({ item, autoFocus, viewerInitial, total, onCountChange }: Props) {
  const thread = useCommentThread(item, onCountChange);
  const { comments, busy, setComments } = thread;
  const input = useRef<HTMLTextAreaElement>(null);
  const ready = comments !== null;
  useEffect(() => {
    if (ready && autoFocus) input.current?.focus();
  }, [ready, autoFocus]);

  const remaining = total !== undefined && comments ? total - comments.length : 0;
  const earlierLabel =
    remaining > 0 ? `View earlier comments (${remaining} more)` : 'View earlier comments';

  return (
    <div className="comment-thread">
      {thread.error ? (
        <p className="comment-thread-state" role="alert">
          {thread.error}{' '}
          <button type="button" onClick={thread.reload}>
            Try again
          </button>
        </p>
      ) : !comments ? (
        <Loading className="comment-thread-state">Loading comments…</Loading>
      ) : (
        <>
          {thread.hasEarlier && (
            <button
              className="comment-earlier"
              type="button"
              disabled={busy === 'earlier'}
              onClick={() => {
                void thread.loadEarlier();
              }}
            >
              {busy === 'earlier' ? 'Loading…' : earlierLabel}
            </button>
          )}
          {comments.length > 0 && (
            <ul className="comment-list">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  deleting={busy === comment.id}
                  onChange={(patch) =>
                    setComments((current) =>
                      current.map((entry) =>
                        entry.id === comment.id ? { ...entry, ...patch } : entry,
                      ),
                    )
                  }
                  onBlocked={(memberId) =>
                    setComments((current) =>
                      current.filter((entry) => entry.author.id !== memberId),
                    )
                  }
                  onDelete={() => {
                    void thread.remove(comment);
                  }}
                />
              ))}
            </ul>
          )}
        </>
      )}
      <CommentForm item={item} thread={thread} viewerInitial={viewerInitial} input={input} />
    </div>
  );
}
