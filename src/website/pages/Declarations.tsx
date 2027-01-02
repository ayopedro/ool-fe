import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { ErrorState } from '../../common/components/StateMessage';
import { useDeclarations } from '../../common/declarations/api';
import { errorMessage } from '../../common/lib/errors';
import '../../common/site/pages/ChurchPages.css';

/** The church's declarations, to speak over the week. Hymns have their own page, the hymn book. */
export function Declarations() {
  const { data: declarations, error, isPending, refetch } = useDeclarations();
  const [query, setQuery] = useState('');
  const search = query.trim().toLocaleLowerCase();
  const matching = (declarations ?? []).filter((item) =>
    `${item.title} ${item.body}`.toLocaleLowerCase().includes(search),
  );
  return (
    <>
      <div className="church-page-hero">
        <h1>Speak the Word over your week.</h1>
        <p>Declarations to pray aloud at home, at work and on the way.</p>
      </div>
      {declarations && declarations.length > 0 && (
        <div className="section resource-search">
          <label>
            Search declarations
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title or word"
            />
          </label>
          <p className="muted small" role="status">
            {matching.length === 1 ? '1 declaration' : `${matching.length} declarations`} found
          </p>
        </div>
      )}
      <section className="section resource-list">
        {isPending ? (
          <Loading>Loading declarations…</Loading>
        ) : error ? (
          <ErrorState
            title="Declarations couldn’t be loaded"
            size="inline"
            onRetry={() => void refetch()}
          >
            {errorMessage(error, 'Please try again.')}
          </ErrorState>
        ) : matching.length ? (
          matching.map((item) => (
            <article className="resource-item" key={item.id}>
              <h2>{item.title}</h2>
              <p className="resource-text">{item.body}</p>
            </article>
          ))
        ) : (
          <p>
            {declarations.length
              ? 'No declarations match your search.'
              : 'The church’s declarations will appear here once they are added.'}
          </p>
        )}
      </section>
      <section className="section resource-end">
        <p>Looking for a hymn?</p>
        <Link className="link" to="/hymns">
          Open the hymn book
        </Link>
      </section>
    </>
  );
}
