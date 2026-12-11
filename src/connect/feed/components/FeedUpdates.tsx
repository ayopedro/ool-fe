import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import type { FeedItem } from '../api/feed';
import type { FeedActions } from '../useFeedActions';
import type { MemberFeedState } from '../useMemberFeed';
import { FeedPost } from './FeedPost';
import { FeedSkeleton } from './FeedSkeleton';

/** The list of posts, everyone's or only the member's own, with its empty and error states. */
export function FeedUpdates({
  state,
  actions,
  onWriteFirst,
}: {
  state: MemberFeedState;
  actions: FeedActions;
  onWriteFirst: () => void;
}) {
  const { mine, switchView, actionError, hasProfile, loading, error, items, feed, busy } = state;

  // Opening the post sits on the whole card, except where people press something else (reactions, links, delete).
  function openFromCard(event: MouseEvent<HTMLElement>, item: FeedItem) {
    const target = event.target as HTMLElement;
    if (target.closest('a, button, input, textarea, select, label, [role="menu"]')) return;
    if (window.getSelection()?.toString()) return;
    state.showPost(item);
  }

  return (
    <section className="member-feed-updates" aria-labelledby="feed-updates-heading">
      <div className="member-feed-updates-header">
        <h2 id="feed-updates-heading">{mine ? 'Your posts' : 'Your community feed'}</h2>
        <div className="member-feed-tabs" role="group" aria-label="Show">
          <button type="button" aria-pressed={!mine} onClick={() => switchView('all')}>
            Everyone
          </button>
          <button type="button" aria-pressed={mine} onClick={() => switchView('mine')}>
            My posts
          </button>
        </div>
      </div>
      {actionError && (
        <p className="member-feed-error" role="alert">
          {actionError}
        </p>
      )}
      {!hasProfile ? (
        <div className="member-feed-state">
          <h3>Your profile is needed</h3>
          <p>
            Complete your <Link to="/portal/profile">profile</Link> to see your community feed.
          </p>
        </div>
      ) : loading ? (
        <FeedSkeleton />
      ) : error ? (
        <div className="member-feed-state" role="alert">
          <p>{error}</p>
          <button type="button" onClick={feed.reload}>
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        mine ? (
          <div className="member-feed-state">
            <h3>You haven&rsquo;t posted yet</h3>
            <p>Posts you share here and on your fellowship wall will show up in this list.</p>
            <button type="button" onClick={onWriteFirst}>
              Write your first post
            </button>
          </div>
        ) : (
          <div className="member-feed-state">
            <h3>Nothing here yet</h3>
            <p>
              Church news and posts from your community will appear here. Why not share the first
              encouragement?
            </p>
          </div>
        )
      ) : (
        <div className="member-feed-list">
          {items.map((item) => (
            <article
              className={`member-feed-item member-feed-item-${item.type.toLowerCase().replace('_', '-')}`}
              key={item.id}
              id={`feed-item-${item.sourceId}`}
              onClick={(event) => openFromCard(event, item)}
            >
              <FeedPost item={item} inModal={false} state={state} actions={actions} />
            </article>
          ))}
        </div>
      )}
      {feed.hasMore && !error && !loading && (
        <button
          className="member-feed-more"
          type="button"
          disabled={Boolean(busy)}
          onClick={() => {
            void actions.loadMore();
          }}
        >
          {busy === 'more' ? 'Loading…' : 'Load more updates'}
        </button>
      )}
    </section>
  );
}
