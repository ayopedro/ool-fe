import { Award } from 'lucide-react';
import { ImagePreview } from '../../../common/components/ImagePreview';
import { announcementEventPath } from '../../../common/content/announcementEvent';
import { useContent } from '../../../common/content/ContentContext';
import type { FeedItem } from '../api/feed';
import { initial, isLongPost } from '../feedFormat';
import { plainMentions } from '../mentions';
import type { FeedActions } from '../useFeedActions';
import type { MemberFeedState } from '../useMemberFeed';
import { CommentThread } from './Comments';
import { FeedPostActions } from './FeedPostActions';
import { FeedPostHeader } from './FeedPostHeader';
import { MentionText } from './MentionText';

const authorOf = (item: FeedItem) =>
  item.author?.displayName ?? (item.type === 'ANNOUNCEMENT' ? 'Oasis of Life' : 'Anonymous');

/** One post: as a card in the list (long text clamped), or opened in full with its comments. */
export function FeedPost({
  item,
  inModal,
  state,
  actions,
}: {
  item: FeedItem;
  inModal: boolean;
  state: MemberFeedState;
  actions: FeedActions;
}) {
  const {
    announcements,
    content: { events },
  } = useContent();
  const author = authorOf(item);
  const commentable = item.commentCount !== null && item.commentCount !== undefined;
  const long = !inModal && isLongPost(plainMentions(item.text));
  const eventPath =
    item.type === 'ANNOUNCEMENT'
      ? announcementEventPath(
          announcements.find((announcement) => announcement.id === item.sourceId)?.eventId,
          events,
        )
      : null;
  return (
    <>
      <FeedPostHeader item={item} author={author} inModal={inModal} state={state} />
      {item.title && <h3>{item.title}</h3>}
      {item.imageUrl && (
        <ImagePreview className="member-feed-image" src={item.imageUrl} alt={item.imageAlt || ''} />
      )}
      {item.type === 'RECOGNITION' && item.recipientName && (
        <p className="member-feed-recipient">
          <Award size={16} aria-hidden="true" />
          Celebrating {item.recipientName}
        </p>
      )}
      <p
        className={`member-feed-text${item.type === 'ANNOUNCEMENT' ? ' member-feed-announcement-text' : ''}${long ? ' member-feed-text-clamped' : ''}`}
      >
        <MentionText text={item.text} />
      </p>
      {long && (
        <button className="member-feed-see-more" type="button" onClick={() => state.showPost(item)}>
          See more
        </button>
      )}
      <FeedPostActions
        item={item}
        author={author}
        eventPath={eventPath}
        inModal={inModal}
        state={state}
        actions={actions}
      />
      {inModal && commentable && (
        <CommentThread
          key={item.id}
          item={item}
          total={item.commentCount ?? 0}
          autoFocus={state.focusComposer}
          viewerInitial={initial(state.user?.profile?.firstName ?? 'You')}
          onCountChange={(delta) =>
            state.patchItem(item.id, (entry) => ({
              commentCount: Math.max(0, (entry.commentCount ?? 0) + delta),
            }))
          }
        />
      )}
    </>
  );
}
