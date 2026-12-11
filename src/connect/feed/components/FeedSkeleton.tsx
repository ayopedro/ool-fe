export function FeedSkeleton() {
  return (
    <div className="member-feed-list" role="status" aria-label="Loading your feed">
      {[0, 1, 2].map((index) => (
        <div className="member-feed-item member-feed-skeleton" key={index} aria-hidden="true">
          <div className="member-feed-item-header">
            <span className="member-feed-avatar" />
            <div className="member-feed-meta">
              <span className="skeleton-line short" />
              <span className="skeleton-line tiny" />
            </div>
          </div>
          <span className="skeleton-line" />
          <span className="skeleton-line medium" />
        </div>
      ))}
      <span className="sr-only">Loading your feed…</span>
    </div>
  );
}
