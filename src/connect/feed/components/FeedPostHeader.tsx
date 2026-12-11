import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { ReportButton } from '../../../common/safety/components/ReportButton';
import type { FeedItem } from '../api/feed';
import { avatarStyle, initial, labels } from '../feedFormat';
import type { MemberFeedState } from '../useMemberFeed';
import { FeedTimestamp } from './FeedTimestamp';

/** Who posted it, where and when, with report and delete buttons on the card. */
export function FeedPostHeader({
  item,
  author,
  inModal,
  state,
}: {
  item: FeedItem;
  author: string;
  inModal: boolean;
  state: MemberFeedState;
}) {
  const { owned, canDelete, busy, confirmDelete, setConfirmDelete, feed } = state;
  const reportable = !inModal && !owned(item);
  return (
    <div className="member-feed-item-header">
      <Avatar
        className="member-feed-avatar"
        name={author}
        photoUrl={item.author?.photoUrl}
        style={avatarStyle(author)}
        initials={initial(author)}
      />
      <div className="member-feed-meta">
        <strong>
          {item.author?.memberId ? (
            <Link
              className="member-feed-author"
              to={`/portal/people/${encodeURIComponent(item.author.memberId)}`}
            >
              {author}
            </Link>
          ) : (
            author
          )}
        </strong>
        <span className="member-feed-meta-line">
          <span className="member-feed-type">
            {labels[item.type]}
            {item.fellowshipName ? ` · ${item.fellowshipName}` : ''}
          </span>
          <FeedTimestamp item={item} />
        </span>
      </div>
      {reportable && (item.type === 'MEMBER_POST' || item.type === 'FELLOWSHIP_POST') && (
        <ReportButton
          kind={item.type}
          id={item.sourceId}
          author={
            item.author
              ? { memberId: item.author.memberId, displayName: item.author.displayName }
              : null
          }
          onBlocked={(memberId) =>
            feed.setItems((previous) =>
              previous.filter((entry) => entry.author?.memberId !== memberId),
            )
          }
        />
      )}
      {!inModal && canDelete(item) && (
        <button
          className="member-feed-delete"
          type="button"
          aria-label={owned(item) ? 'Delete post' : `Remove post by ${author}`}
          title={owned(item) ? 'Delete post' : 'Remove post'}
          aria-expanded={confirmDelete === item.id}
          disabled={Boolean(busy)}
          onClick={() => setConfirmDelete(confirmDelete === item.id ? null : item.id)}
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
