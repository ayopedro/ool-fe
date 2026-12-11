import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { useContent } from '../../common/content/ContentContext';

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
        <div role="alert">
          <p>Unable to load groups. Please try again.</p>
          <button className="btn" type="button" onClick={() => retryDirectory('groups')}>
            Try again
          </button>
        </div>
      )}
      {directoryStatus.groups === 'ready' && groups.length === 0 && (
        <p className="muted">No groups are listed yet.</p>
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
