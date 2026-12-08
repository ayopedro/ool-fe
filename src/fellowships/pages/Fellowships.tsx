import { useState } from 'react';
import { Loading } from '../../components/Loading';
import { Link } from 'react-router-dom';
import { usePortalPath } from '../../hooks/usePortalPath';
import { listFellowships } from '../api/fellowships';
import './Fellowships.css';
import { ExploreHeading, YourMemberships } from '../../community/components/YourMemberships';
import { useMyMemberships } from '../../community/memberships';
import { usePagedList } from '../../hooks/usePagedList';
import { FellowshipResult } from '../components/FellowshipResult';
import { FellowshipSearch } from '../components/FellowshipSearch';

export function FellowshipDirectory() {
  const portalPath = usePortalPath();
  const isPortal = portalPath('/fellowships') !== '/fellowships';
  const mine = useMyMemberships('fellowships', isPortal);
  const mineIds = new Set(
    (mine.items ?? []).filter((item) => !item.pending).map((item) => item.id),
  );
  const [area, setArea] = useState('');
  const list = usePagedList(
    ['fellowships', 'list', area],
    (cursor: string | null) => listFellowships(area, cursor ?? undefined),
    (page) => page.nextCursor,
    'House fellowships could not be loaded.',
  );
  const fellowships = list.items ?? [];
  const loading = !list.items && !list.error;
  const { error } = list;
  const [moreError, setMoreError] = useState<{ area: string; message: string } | null>(null);

  async function loadMore() {
    setMoreError(null);
    const failure = await list.loadMore('More fellowships could not be loaded.');
    if (failure) setMoreError({ area, message: failure });
  }

  return (
    <div className="fellowships page-top">
      <header className="fellowships-heading">
        <div>
          <h1>House fellowships</h1>
          <p>Find a nearby group to share faith, friendship and the week ahead.</p>
          <p className="fellowship-manual-link">
            <Link className="link" to="/fellowship-manual">
              Read the shared fellowship manual
            </Link>
          </p>
        </div>
      </header>

      {isPortal && (
        <>
          <YourMemberships
            kind="fellowships"
            items={mine.items}
            error={mine.error}
            onRetry={mine.retry}
            hrefFor={(item) => portalPath(`/fellowships/${encodeURIComponent(item.id)}`)}
          />
          <ExploreHeading kind="fellowships" />
        </>
      )}
      <FellowshipSearch area={area} onArea={setArea} />

      {loading && <Loading className="fellowship-status">Finding house fellowships…</Loading>}
      {error && (
        <div className="fellowship-message fellowship-message-error" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={list.reload}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && fellowships.length === 0 && (
        <div className="fellowship-empty">
          <h2>
            {area ? 'No fellowships found in this area yet' : 'No house fellowships listed yet'}
          </h2>
          <p>
            {area
              ? 'Try another neighbourhood or town.'
              : 'Please check back later for a fellowship near you.'}
          </p>
        </div>
      )}
      {!loading && !error && fellowships.length > 0 && (
        <div className="fellowship-results" aria-live="polite">
          <p className="fellowship-result-count">
            {fellowships.length - fellowships.filter((item) => mineIds.has(item.id)).length}{' '}
            {isPortal ? 'more ' : ''}
            {fellowships.length - fellowships.filter((item) => mineIds.has(item.id)).length === 1
              ? 'fellowship'
              : 'fellowships'}{' '}
            shown
          </p>
          {fellowships
            .filter((fellowship) => !mineIds.has(fellowship.id))
            .map((fellowship) => (
              <FellowshipResult
                key={fellowship.id}
                fellowship={fellowship}
                href={portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`)}
              />
            ))}
          {moreError?.area === area && (
            <p className="fellowship-error" role="alert">
              {moreError.message}
            </p>
          )}
          {list.hasMore && (
            <button
              className="btn btn-ghost"
              type="button"
              disabled={list.loadingMore}
              onClick={() => {
                void loadMore();
              }}
            >
              {list.loadingMore ? 'Loading…' : 'Load more'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
