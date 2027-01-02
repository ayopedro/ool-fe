import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { type FeedReaction, type ReactableType, setFeedReaction } from '../api/feed';
import { ReactionPicker } from './ReactionPicker';
import { emptyCounts } from '../reactionCounts';
// The picker's styles live with the feed, where it started.
import '../pages/MemberFeed.css';

type ReactablePost = {
  id: string;
  reactionCounts?: Record<FeedReaction, number>;
  myReaction?: FeedReaction | null;
};

/**
 * Reactions on a post on a fellowship, group or department wall: the same ones as on the feed
 * (they're one record), shown straight away and put back if saving fails.
 */
export function WallPostReactions({ type, post }: { type: ReactableType; post: ReactablePost }) {
  const [state, setState] = useState({
    reactionCounts: post.reactionCounts ?? emptyCounts(),
    myReaction: post.myReaction ?? null,
  });
  const [busy, setBusy] = useState(false);
  const item = { type, sourceId: post.id, ...state };

  async function react(selected: FeedReaction) {
    if (busy) return;
    const before = state;
    const reaction = state.myReaction === selected ? null : selected;
    const reactionCounts = { ...state.reactionCounts };
    if (state.myReaction)
      reactionCounts[state.myReaction] = Math.max(0, reactionCounts[state.myReaction] - 1);
    if (reaction) reactionCounts[reaction] += 1;
    setState({ reactionCounts, myReaction: reaction });
    setBusy(true);
    try {
      await setFeedReaction(item, reaction);
    } catch (failure) {
      setState(before);
      toast.error(errorMessage(failure, 'Your reaction could not be saved. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="member-feed-actions wall-post-reactions">
      <ReactionPicker item={item} busy={busy} onReact={(reaction) => void react(reaction)} />
    </div>
  );
}
