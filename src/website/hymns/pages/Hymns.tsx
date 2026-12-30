import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loading } from '../../../common/components/Loading';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { useDebouncedValue } from '../../../common/hooks/useDebouncedValue';
import { bySection, MAX_HYMN_SEARCH, RIGHTS_NOTE } from '../../../common/hymns/api/hymns';
import type { HymnSummary } from '../../../common/hymns/api/types';
import { useHymns } from '../../../common/hymns/queries';
import { errorMessage } from '../../../common/lib/errors';
import '../../../common/site/pages/ChurchPages.css';
import './Hymns.css';

function HymnList({ hymns }: { hymns: HymnSummary[] }) {
  return (
    <ol className="hymn-list">
      {hymns.map(({ number, title }) => (
        <li key={number}>
          <Link to={`/hymns/${number}`}>
            <span className="hymn-number">{number}</span>
            {title}
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** The hymn book: its sections, or the hymns matching a search. */
export function Hymns() {
  const [params, setParams] = useSearchParams();
  const saved = params.get('q') ?? '';
  const [query, setQuery] = useState(saved);
  const search = useDebouncedValue(query.trim(), 300);
  const { data, error, isPending, isPlaceholderData, refetch } = useHymns(search);

  // Kept in the address, so coming back from a hymn shows the same results.
  useEffect(() => {
    if (search !== saved) setParams(search ? { q: search } : {}, { replace: true });
  }, [search, saved, setParams]);

  return (
    <>
      <div className="church-page-hero">
        <h1>Hymn book</h1>
        <p>Hymns from Sacred Songs and Solos, with the numbers from the printed book.</p>
      </div>
      <div className="section resource-search">
        <label>
          Search the hymns
          <input
            type="search"
            value={query}
            maxLength={MAX_HYMN_SEARCH}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Number, title or words"
          />
        </label>
        <p className="muted small" role="status">
          {data && !isPlaceholderData
            ? `${data.length} ${data.length === 1 ? 'hymn' : 'hymns'}${search ? ' found' : ''}`
            : ''}
        </p>
      </div>
      <section className="section hymn-book" aria-label="Hymns">
        {isPending ? (
          <Loading>Loading the hymns…</Loading>
        ) : error ? (
          <ErrorState
            title="The hymns could not be loaded"
            onRetry={() => {
              void refetch();
            }}
          >
            {errorMessage(error, 'Please try again.')}
          </ErrorState>
        ) : !data.length ? (
          <EmptyState title={search ? 'No hymns match your search' : 'There are no hymns yet'}>
            {search
              ? 'Try fewer words. Some numbers from the printed book are not included, because their words are still in copyright.'
              : 'The hymn book will appear here once it is added.'}
          </EmptyState>
        ) : search ? (
          <HymnList hymns={data} />
        ) : (
          bySection(data).map(([section, hymns]) => (
            <details key={section} className="hymn-section">
              <summary>
                <h2>{section}</h2>
                <span className="muted small">
                  {hymns[0].number} to {hymns[hymns.length - 1].number}
                </span>
              </summary>
              <HymnList hymns={hymns} />
            </details>
          ))
        )}
        {data?.length ? <p className="muted small hymn-rights">{RIGHTS_NOTE}</p> : null}
      </section>
    </>
  );
}
