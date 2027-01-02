import {
  type WallPost,
  type WallTarget,
  type WallThread,
  getWallReplies,
} from '../../../common/departments/wall';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { PostBody } from './WallPostBody';
import { WallReplyForm } from './WallReplyForm';
import { WallPostReactions } from '../../feed/components/WallPostReactions';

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
  const [loading, setLoading] = useState(false);
  const hidden = thread.replyCount - thread.replies.length;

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
        >
          {canPost && thread.reactionCounts && (
            <WallPostReactions type={reportKind} post={thread} />
          )}
        </PostBody>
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
          <WallReplyForm
            department={department}
            thread={thread}
            onReply={(reply) =>
              onChange((current) => ({
                ...current,
                replies: [...current.replies, reply],
                replyCount: current.replyCount + 1,
              }))
            }
          />
        ) : (
          <button
            className="dept-wall-link dept-wall-reply-toggle"
            type="button"
            onClick={() => setReplying(true)}
          >
            <MessageCircle size={16} aria-hidden="true" />
            Reply
          </button>
        ))}
    </li>
  );
}
