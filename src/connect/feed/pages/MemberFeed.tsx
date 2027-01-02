import { useRef } from 'react';
import { VerseOfTheDay } from '../../../common/bible/components/VerseOfTheDay';
import { Modal } from '../../../common/components/Modal';
import { ProfileCompletion } from '../../members/components/ProfileCompletion';
import { TriviaNudge } from '../../trivia/components/TriviaWidgets';
import { FeedComposer } from '../components/FeedComposer';
import { FeedEvents } from '../components/FeedEvents';
import { FeedGreeting } from '../components/FeedGreeting';
import { FeedCelebrations } from '../components/FeedHighlights';
import { FeedPost } from '../components/FeedPost';
import { FeedUpdates } from '../components/FeedUpdates';
import { OwnCelebrationBanner } from '../components/OwnCelebrationBanner';
import { labels } from '../feedFormat';
import { useOwnCelebrations } from '../ownCelebrations';
import { useFeedActions } from '../useFeedActions';
import { useMemberFeed } from '../useMemberFeed';
import './MemberFeed.css';
import { greetingName } from '../../../common/members/titles';

export function MemberFeed() {
  const state = useMemberFeed();
  const actions = useFeedActions(state);
  const { user, hasProfile, openPost } = state;
  const composer = useRef<HTMLTextAreaElement>(null);
  // "Deacon David" for members who asked to be addressed by their title.
  const firstName = user?.profile ? greetingName(user.profile) : undefined;
  const ownCelebrations = useOwnCelebrations(hasProfile);

  return (
    <div className="member-feed">
      <FeedGreeting firstName={firstName} />
      {ownCelebrations.today && (
        <OwnCelebrationBanner celebration={ownCelebrations.today} firstName={firstName} />
      )}
      {hasProfile && <ProfileCompletion />}
      {hasProfile && <TriviaNudge />}
      <div className="member-feed-layout">
        <div className="member-feed-main">
          <FeedComposer state={state} actions={actions} composer={composer} />
          <FeedUpdates
            state={state}
            actions={actions}
            onWriteFirst={() => composer.current?.focus()}
          />
        </div>
        {openPost && (
          <Modal open size="large" title={labels[openPost.type]} onClose={state.closePost}>
            <article className="member-feed-item member-feed-post-detail">
              <FeedPost item={openPost} inModal state={state} actions={actions} />
            </article>
          </Modal>
        )}
        <aside className="member-feed-aside" aria-label="Community highlights">
          <FeedEvents />
          <VerseOfTheDay />
          <FeedCelebrations
            enabled={hasProfile}
            sharing={ownCelebrations.sharing}
            selfMemberId={user?.profile?.id}
            wishedIds={state.wishedIds}
            onSendWishes={(message, mentions) => {
              state.setDraft(message);
              state.setDraftMentions(mentions);
              composer.current?.focus();
              composer.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          />
        </aside>
      </div>
    </div>
  );
}
