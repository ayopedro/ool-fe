import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FeedItem } from '../api/feed';
import type { FeedActions } from '../useFeedActions';
import type { MemberFeedState } from '../useMemberFeed';
import { ReactionPicker } from './ReactionPicker';

const comments = (count: number) => `${count} ${count === 1 ? 'comment' : 'comments'}`;

/** Reactions, comments, links to announcements, recognitions and fellowship walls, and the delete confirmation. */
export function FeedPostActions({
  item,
  author,
  inModal,
  state,
  actions,
}: {
  item: FeedItem;
  author: string;
  inModal: boolean;
  state: MemberFeedState;
  actions: FeedActions;
}) {
  const { busy, owned, canDelete, confirmDelete, setConfirmDelete, showPost } = state;
  const commentCount = item.commentCount ?? 0;
  const commentable = item.commentCount !== null && item.commentCount !== undefined;
  const own = owned(item);
  return (
    <div className="member-feed-actions">
      <ReactionPicker
        item={item}
        busy={Boolean(busy)}
        onReact={(type) => {
          void actions.react(item, type);
        }}
      />
      {commentable && (
        <button
          className="member-feed-comment-toggle"
          type="button"
          aria-label={
            commentCount
              ? `${comments(commentCount)}. ${inModal ? 'Write a comment' : 'Open the post to read and comment'}`
              : 'Write a comment'
          }
          onClick={() => {
            if (inModal) document.getElementById(`comment-${item.type}-${item.sourceId}`)?.focus();
            else showPost(item, true);
          }}
        >
          <MessageCircle size={18} aria-hidden="true" />
          {commentCount > 0 ? comments(commentCount) : 'Comment'}
        </button>
      )}
      {/* One link for an announcement: its page has the full details, and its event when there is one. */}
      {item.type === 'ANNOUNCEMENT' && (
        <Link to={`/announcements/${encodeURIComponent(item.sourceId)}`}>See details</Link>
      )}
      {item.type === 'RECOGNITION' && (
        <Link to={`/portal/recognitions/${encodeURIComponent(item.sourceId)}`}>
          View recognition
        </Link>
      )}
      {item.type === 'FELLOWSHIP_POST' && item.fellowshipId && (
        <Link to={`/portal/fellowships/${encodeURIComponent(item.fellowshipId)}`}>
          Visit fellowship wall
        </Link>
      )}
      {!inModal && canDelete(item) && confirmDelete === item.id && (
        <span className="member-feed-confirm">
          <span>
            {own ? 'Delete this post?' : `Remove this post by ${author} for everyone?`}
            {item.type === 'FELLOWSHIP_POST'
              ? ' Its replies on the fellowship wall will be deleted too.'
              : ''}
          </span>
          <button type="button" disabled={Boolean(busy)} onClick={() => actions.remove(item)}>
            {busy === item.id
              ? own
                ? 'Deleting…'
                : 'Removing…'
              : own
                ? 'Yes, delete'
                : 'Yes, remove'}
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={(event) => {
              event.currentTarget
                .closest('article')
                ?.querySelector<HTMLButtonElement>('.member-feed-delete')
                ?.focus();
              setConfirmDelete(null);
            }}
          >
            Cancel
          </button>
        </span>
      )}
    </div>
  );
}
