import type { RefObject } from 'react';
import { Send, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { avatarStyle, initial } from '../feedFormat';
import type { FeedActions } from '../useFeedActions';
import type { MemberFeedState } from '../useMemberFeed';
import { MentionTextarea } from './MentionField';

/** Where members write a post for the community, with @mentions. */
export function FeedComposer({
  state,
  actions,
  composer,
}: {
  state: MemberFeedState;
  actions: FeedActions;
  composer: RefObject<HTMLTextAreaElement | null>;
}) {
  const {
    user,
    hasProfile,
    loading,
    error,
    busy,
    draft,
    setDraft,
    draftMentions,
    setDraftMentions,
  } = state;
  const firstName = user?.profile?.firstName;
  const unavailable = !user?.profile || loading || Boolean(error);
  return (
    <form className="member-feed-composer" onSubmit={actions.share}>
      <Avatar
        className="member-feed-avatar"
        name={firstName ?? 'You'}
        photoUrl={user?.profile?.photoUrl}
        style={avatarStyle(firstName ?? 'You')}
        initials={initial(firstName ?? 'You')}
      />
      <div className="member-feed-composer-body">
        <label htmlFor="feed-post" className="sr-only">
          Share with the community
        </label>
        <MentionTextarea
          textareaRef={composer}
          id="feed-post"
          value={draft}
          onValueChange={setDraft}
          mentions={draftMentions}
          onMentionsChange={setDraftMentions}
          rows={draft ? 3 : 2}
          aria-describedby="feed-post-help"
          placeholder={
            firstName ? `What’s on your heart, ${firstName}?` : 'Share an update or encouragement…'
          }
          disabled={unavailable || busy === 'share'}
        />
        {!hasProfile && (
          <p>
            Complete your <Link to="/portal/profile">profile</Link> to read and share updates.
          </p>
        )}
        <div className="member-feed-composer-footer">
          <p id="feed-post-help">
            <Users size={14} aria-hidden="true" />
            Visible to signed-in members · type @ to mention someone
          </p>
          <button
            className="btn btn-small"
            type="submit"
            disabled={unavailable || !draft.trim() || Boolean(busy)}
          >
            <Send size={15} aria-hidden="true" />
            {busy === 'share' ? 'Sharing…' : 'Share post'}
          </button>
        </div>
      </div>
    </form>
  );
}
