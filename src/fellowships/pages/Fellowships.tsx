import { useState } from 'react';
import { Loading } from '../../components/Loading';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, MonitorPlay, UsersRound } from 'lucide-react';
import { usePortalPath } from '../../hooks/usePortalPath';
import { listFellowships } from '../api/fellowships';
import './Fellowships.css';
import { ExploreHeading, YourMemberships } from '../../community/components/YourMemberships';
import { useMyMemberships } from '../../community/memberships';
import { usePagedList } from '../../hooks/usePagedList';
import { leaderName, meetingLabel } from '../format';

export function FellowshipDirectory() {
  const portalPath = usePortalPath();
  const isPortal = portalPath('/fellowships') !== '/fellowships';
  const mine = useMyMemberships('fellowships', isPortal);
  const mineIds = new Set(
    (mine.items ?? []).filter((item) => !item.pending).map((item) => item.id),
  );
  const [area, setArea] = useState('');
  const [search, setSearch] = useState('');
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

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setArea(search.trim());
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
      <form className="fellowship-search" onSubmit={submitSearch}>
        <label htmlFor="fellowship-area">Search by area</label>
        <div>
          <input
            id="fellowship-area"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Enter a neighbourhood or town"
          />
          <button className="btn" type="submit">
            Search
          </button>
          {area && (
            <button
              className="fellowship-clear"
              type="button"
              onClick={() => {
                setSearch('');
                setArea('');
              }}
            >
              Clear
            </button>
          )}
        </div>
        {area && <p className="fellowship-search-caption">Showing fellowships near “{area}”.</p>}
      </form>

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
              <article className="fellowship-result" key={fellowship.id}>
                <div className="fellowship-result-main">
                  <p className="fellowship-area">
                    <MapPin size={16} aria-hidden="true" />
                    {fellowship.area}
                  </p>
                  <h2>
                    <Link to={portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`)}>
                      {fellowship.name}
                    </Link>
                  </h2>
                  <p>{fellowship.description}</p>
                  <p className="fellowship-leader">Led by {leaderName(fellowship)}</p>
                </div>
                <div className="fellowship-result-meta">
                  <span className="fellowship-fact">
                    <Clock size={16} aria-hidden="true" />
                    <span className="sr-only">Meets </span>
                    {meetingLabel(fellowship)}
                  </span>
                  {fellowship.meetingMode !== 'IN_PERSON' && (
                    <span className="fellowship-fact">
                      <MonitorPlay size={16} aria-hidden="true" />
                      {fellowship.meetingMode === 'HYBRID' ? 'Also online' : 'Online'}
                    </span>
                  )}
                  {fellowship.meetingMode !== 'ONLINE' && (
                    <span className="fellowship-fact">
                      <MapPin size={16} aria-hidden="true" />
                      {fellowship.venueName
                        ? `${fellowship.venueName}, ${fellowship.area}`
                        : fellowship.area}
                    </span>
                  )}
                  <span className="fellowship-fact">
                    <UsersRound size={16} aria-hidden="true" />
                    {fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}
                  </span>
                  <Link
                    className="fellowship-open-link"
                    to={portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`)}
                  >
                    Visit fellowship <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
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
