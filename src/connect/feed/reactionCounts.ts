import type { FeedReaction } from './api/feed';

/** No reactions yet: every kind at zero. */
export function emptyCounts(): Record<FeedReaction, number> {
  return { LIKE: 0, LOVE: 0, PRAY: 0, CELEBRATE: 0, LAUGH: 0 };
}
