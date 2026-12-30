import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../../../common/auth/api/auth';
import { Loading } from '../../../common/components/Loading';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { numbered, wordsBy } from '../../../common/hymns/api/hymns';
import { useHymn } from '../../../common/hymns/queries';
import { errorMessage } from '../../../common/lib/errors';
import './Hymns.css';

/** One hymn, with its verses. */
export function HymnReader() {
  const { number = '' } = useParams();
  const { data: hymn, error, isPending, refetch } = useHymn(number);
  const missing = error instanceof ApiError && [400, 404].includes(error.status);

  if (!hymn)
    return (
      <div className="section page-top hymn-page">
        <Link className="link" to="/hymns">
          Back to the hymn book
        </Link>
        {isPending ? (
          <Loading>Loading the hymn…</Loading>
        ) : missing ? (
          <EmptyState title="That hymn is not in this book">
            Some numbers from the printed book are not included, because their words may still be in
            copyright.
          </EmptyState>
        ) : (
          <ErrorState
            title="The hymn could not be loaded"
            onRetry={() => {
              void refetch();
            }}
          >
            {errorMessage(error, 'Please try again.')}
          </ErrorState>
        )}
      </div>
    );

  const { previousNumber, nextNumber } = hymn;
  return (
    <article className="section page-top hymn-page" aria-labelledby="hymn-title">
      <Link className="link" to="/hymns">
        Back to the hymn book
      </Link>
      <header>
        <p className="muted">
          Hymn {hymn.number}, {hymn.section}
        </p>
        <h1 id="hymn-title">{hymn.title}</h1>
      </header>
      {numbered(hymn.verses).map(({ label, refrain, lines }, index) => (
        <section key={index} className={refrain ? 'hymn-verse hymn-chorus' : 'hymn-verse'}>
          <h2>{label}</h2>
          <p>
            {lines.map((line, at) => (
              <span key={at}>{line} </span>
            ))}
          </p>
        </section>
      ))}
      <footer>
        <p className="muted small">Words: {wordsBy(hymn.writers)}. Out of copyright in the UK.</p>
        <nav className="hymn-nav" aria-label="Other hymns">
          {previousNumber && (
            <Link className="btn btn-ghost" to={`/hymns/${previousNumber}`}>
              <ChevronLeft size={20} aria-hidden="true" /> Hymn {previousNumber}
            </Link>
          )}
          {nextNumber && (
            <Link className="btn btn-ghost hymn-next" to={`/hymns/${nextNumber}`}>
              Hymn {nextNumber} <ChevronRight size={20} aria-hidden="true" />
            </Link>
          )}
        </nav>
      </footer>
    </article>
  );
}
