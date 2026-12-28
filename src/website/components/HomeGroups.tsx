import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { useContent } from '../../common/content/ContentContext';
import { EmptyState, ErrorState } from '../../common/components/StateMessage';

/** Chips linking to every group. */
export function HomeGroups() {
  const {
    content: { groups },
    directoryStatus,
    retryDirectory,
  } = useContent();
  return (
    <section className="section">
      <div className="row" data-reveal>
        <h2>Find your people</h2>
        <Link to="/groups" className="link">
          All groups
        </Link>
      </div>
      {directoryStatus.groups === 'loading' && <Loading>Loading groups…</Loading>}
      {directoryStatus.groups === 'error' && (
        <ErrorState title="Groups could not be loaded" onRetry={() => retryDirectory('groups')}>
          Check your connection, then try again.
        </ErrorState>
      )}
      {directoryStatus.groups === 'ready' && groups.length === 0 && (
        <EmptyState size="inline">No groups are listed yet.</EmptyState>
      )}
      <div className="chips" data-stagger>
        {groups.map((g) => (
          <Link
            key={g.id}
            to={`/groups/${encodeURIComponent(g.id)}`}
            className="chip"
            style={{ '--hue': g.hue || '40' } as React.CSSProperties}
          >
            {g.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
