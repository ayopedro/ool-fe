import { ClampedText } from '../../../common/components/ClampedText';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { ReportButton } from '../../../common/safety/components/ReportButton';
import type { FeedComment } from '../api/feed';
import { relative } from '../feedFormat';
import { CommentReactions } from './CommentReactions';
import { MentionText } from './MentionText';

type Props = {
  comment: FeedComment;
  deleting: boolean;
  onChange: (patch: Partial<FeedComment>) => void;
  onBlocked: (memberId: string) => void;
  onDelete: () => void;
};

/** One comment, with reactions, reporting and deleting. */
export function CommentItem({ comment, deleting, onChange, onBlocked, onDelete }: Props) {
  const { author } = comment;
  return (
    <li>
      <Avatar
        className="comment-avatar"
        name={author.displayName}
        photoUrl={author.photoUrl}
        initials={author.displayName.charAt(0).toUpperCase()}
      />
      <div className="comment-bubble">
        <p className="comment-meta">
          <strong>
            <Link to={`/portal/people/${encodeURIComponent(author.id)}`}>{author.displayName}</Link>
          </strong>
          <time dateTime={comment.createdAt}>{relative(comment.createdAt)}</time>
        </p>
        <ClampedText className="comment-body" lines={5}>
          <MentionText text={comment.body} />
        </ClampedText>
        <CommentReactions comment={comment} onChange={onChange} />
      </div>
      {!comment.isOwner && (
        <ReportButton
          kind="FEED_COMMENT"
          id={comment.id}
          author={{ memberId: author.id, displayName: author.displayName }}
          onBlocked={onBlocked}
        />
      )}
      {comment.canDelete && (
        <button
          className="comment-delete"
          type="button"
          aria-label={
            comment.isOwner ? 'Delete your comment' : `Remove ${author.displayName}’s comment`
          }
          title="Delete comment"
          disabled={deleting}
          onClick={onDelete}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
