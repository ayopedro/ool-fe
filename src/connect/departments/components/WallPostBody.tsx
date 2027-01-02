import { ClampedText } from '../../../common/components/ClampedText';
import type { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { ReportButton } from '../../../common/safety/components/ReportButton';
import type { WallPost } from '../../../common/departments/wall';
import { when } from '../wallFormat';
import { PostImages } from '../../../common/community/photos/PostImages';

export function PostBody({
  post,
  busy,
  onDelete,
  reportKind,
  onBlocked,
  children,
}: {
  post: WallPost;
  busy: string | null;
  onDelete: (post: WallPost) => void;
  reportKind: 'GROUP_POST' | 'DEPARTMENT_POST';
  onBlocked: () => void;
  /** Under the text and photos, such as reactions. */
  children?: ReactNode;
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
        {post.content && <ClampedText className="dept-wall-content">{post.content}</ClampedText>}
        <PostImages images={post.images} author={post.author.name} />
        {children}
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
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
