import { useState } from 'react';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import './Fellowships.css';
import { ExploreHeading, YourMemberships } from '../../community/components/YourMemberships';
import { useMyMemberships } from '../../community/memberships';
import { FellowshipResult } from '../components/FellowshipResult';
import { DirectoryTabs } from '../../groups/components/DirectoryTabs';
import { useFellowshipList } from '../queries';
import { EmptyState, ErrorState } from '../../components/StateMessage';

export function FellowshipDirectory() {
  const portalPath = usePortalPath();
  const isPortal = portalPath('/fellowships') !== '/fellowships';
  const mine = useMyMemberships('fellowships', isPortal);
  const mineIds = new Set(
    (mine.items ?? []).filter((item) => !item.pending).map((item) => item.id),
  );
  const list = useFellowshipList();
  const fellowships = list.items ?? [];
  const loading = !list.items && !list.error;
  const { error } = list;
  const [moreError, setMoreError] = useState<string | null>(null);

  async function loadMore() {
    setMoreError(null);
    const failure = await list.loadMore('More fellowships could not be loaded.');
    if (failure) setMoreError(failure);
  }

  const intro = 'Find a nearby group to share faith, friendship and the week ahead.';
  const results = (
    <>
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

      {loading && <Loading className="fellowship-status">Finding house fellowships…</Loading>}
      {error && <ErrorState onRetry={list.reload}>{error}</ErrorState>}
      {!loading && !error && fellowships.length === 0 && (
        <EmptyState title="No house fellowships listed yet">
          Please check back later for a fellowship near you.
        </EmptyState>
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
          <div
            className="group-grid"
            {...(isPortal ? { 'data-stagger': '' } : { 'data-stack': '' })}
          >
            {fellowships
              .filter((fellowship) => !mineIds.has(fellowship.id))
              .map((fellowship) => (
                <FellowshipResult
                  key={fellowship.id}
                  fellowship={fellowship}
                  href={portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`)}
                  inPortal={isPortal}
                />
              ))}
          </div>
          {moreError && (
            <p className="fellowship-error" role="alert">
              {moreError}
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
    </>
  );

  // The website shows the same header and tabs as groups and departments.
  if (!isPortal)
    return (
      <div className="directory-page">
        <header className="church-page-hero directory-hero">
          <h1>House fellowships</h1>
          <p>{intro}</p>
          <DirectoryTabs current="fellowships" />
        </header>
        <section className="section directory-body fellowships-directory">{results}</section>
      </div>
    );
  return (
    <div className="fellowships page-top">
      <header className="fellowships-heading">
        <div>
          <h1>House fellowships</h1>
          <p>{intro}</p>
        </div>
      </header>
      {results}
    </div>
  );
}
