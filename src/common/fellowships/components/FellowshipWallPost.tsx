import { ClampedText } from '../../components/ClampedText';
import type { CSSProperties, ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { formatDateTime } from '../../lib/dates';
import { ReportButton } from '../../safety/components/ReportButton';
import type { FellowshipPost } from '../api/types';
import type { FellowshipWallState } from '../useFellowshipWall';
import { PostComposer } from './PostComposer';
import { PostImages } from '../../community/photos/PostImages';

/** A post on the wall with its replies (indented by depth) and the way to load more of them. */
export function FellowshipWallPost({
  post,
  depth = 0,
  wall,
  canPost,
  canDelete,
  reactions,
}: {
  post: FellowshipPost;
  depth?: number;
  wall: FellowshipWallState;
  canPost: boolean;
  canDelete: (post: FellowshipPost) => boolean;
  /** Reactions for a top-level post (replies don't take them). */
  reactions?: (post: FellowshipPost) => ReactNode;
}) {
  const { user } = useAuth();
  const children = post.replies ?? [];
  const replyPage = wall.replyPages[post.id];
  const authorName = post.author.displayName;
  const open = Boolean(wall.replyOpen[post.id]);
  return (
    <article
      className="fellowship-post"
      style={{ '--thread-depth': Math.min(depth, 4) } as CSSProperties}
    >
      <div className="fellowship-post-byline">
        <strong>{authorName || 'Fellowship member'}</strong>
        <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
        {user && post.author.id !== user.id && (
          <ReportButton
            kind="FELLOWSHIP_POST"
            id={post.id}
            author={{ memberId: post.author.memberId, displayName: authorName || 'this member' }}
            onBlocked={wall.hideMember}
          />
        )}
        {canDelete(post) && (
          <button
            className="fellowship-post-delete"
            type="button"
            disabled={wall.deletingPostId !== null}
            aria-label={`Delete ${post.parentId ? 'reply' : 'post'} by ${authorName || 'fellowship member'}`}
            title={post.parentId ? 'Delete reply' : 'Delete post'}
            onClick={() => {
              void wall.deletePost(post);
            }}
          >
            <Trash2 size={16} aria-hidden="true" />
            {wall.deletingPostId === post.id && <span className="sr-only">Deleting…</span>}
          </button>
        )}
      </div>
      {post.content && <ClampedText className="fellowship-post-body">{post.content}</ClampedText>}
      <PostImages images={post.images} author={authorName || 'a fellowship member'} />
      {depth === 0 && reactions?.(post)}
      {canPost && depth === 0 && (
        <button
          className="fellowship-reply-toggle"
          type="button"
          aria-expanded={open}
          onClick={() =>
            wall.setReplyOpen((current) => ({ ...current, [post.id]: !current[post.id] }))
          }
        >
          {open ? 'Cancel reply' : 'Reply'}
        </button>
      )}
      {canPost && open && (
        <PostComposer
          id={`reply-${post.id}`}
          draft={wall.replyDrafts[post.id] ?? ''}
          onDraftChange={(value) =>
            wall.setReplyDrafts((current) => ({ ...current, [post.id]: value }))
          }
          onShare={(content) => wall.submitPost(content, post.id)}
          busy={wall.postBusy}
          reply
        />
      )}
      {children.length > 0 && (
        <div className="fellowship-replies">
          {children.map((child) => (
            <FellowshipWallPost
              key={child.id}
              post={child}
              depth={depth + 1}
              wall={wall}
              canPost={canPost}
              canDelete={canDelete}
              reactions={reactions}
            />
          ))}
        </div>
      )}
      {depth === 0 && (post.repliesNextCursor || replyPage?.error || replyPage?.empty) && (
        <div className="fellowship-reply-pagination">
          {replyPage?.error && (
            <p className="fellowship-error" role="alert">
              {replyPage.error}
            </p>
          )}
          {replyPage?.empty && <p role="status">No more replies.</p>}
          {post.repliesNextCursor && (
            <button
              className="btn btn-ghost btn-small"
              type="button"
              disabled={replyPage?.loading}
              onClick={() => wall.loadMoreReplies(post)}
            >
              {replyPage?.loading
                ? 'Loading replies…'
                : replyPage?.error
                  ? 'Try loading replies again'
                  : 'Load more replies'}
            </button>
          )}
          {replyPage?.loading && (
            <span className="sr-only" role="status">
              Loading replies…
            </span>
          )}
        </div>
      )}
    </article>
  );
}
