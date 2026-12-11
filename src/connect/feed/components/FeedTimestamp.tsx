import type { FeedItem } from '../api/feed';
import { dateLabel } from '../feedFormat';

export function FeedTimestamp({ item }: { item: Pick<FeedItem, 'type' | 'createdAt'> }) {
  return item.createdAt ? (
    <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
  ) : (
    <span>Publication date unavailable</span>
  );
}
