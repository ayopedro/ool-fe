import { useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Pagination } from '../components/Pagination';
import { PAGE_SIZE } from '../components/pageSize';
import { Loading } from '../components/Loading';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import type { MemberPage } from './types';

export function LivePeople() {
  const { user, loading, request } = useAuth();
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<MemberPage | null>(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    if (loading || !userId) return;
    let active = true;
    // Reset the current page while a different query is loading.
    // oxlint-disable-next-line react/set-state-in-effect
    setFetching(true);
    setError(null);
    setResult(null);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (search) params.set('search', search);
    request<MemberPage>(`members?${params}`, 'GET')
      .then((value) => {
        if (active) setResult(value);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load the directory.');
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [loading, userId, request, search, page, attempt]);

  return (
    <div className="people-directory">
      <h1>People</h1>
      <p>Find people in your church community.</p>
      {loading ? (
        <Loading>Checking your session…</Loading>
      ) : !user ? null : (
        <>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setSearch(query.trim());
            }}
          >
            <label>
              Search people
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={100}
                placeholder="Search by name"
              />
            </label>
            <button className="btn btn-small" type="submit">
              Search
            </button>
          </form>
          {fetching && <Loading>Loading people…</Loading>}
          {error && (
            <p className="profile-notice" role="alert">
              {error}{' '}
              <button
                className="btn btn-small"
                type="button"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Try again
              </button>
            </p>
          )}
          {result && (
            <>
              <p role="status">
                {result.total} {result.total === 1 ? 'person' : 'people'} found
              </p>
              {result.data.length ? (
                <div className="people-list">
                  {result.data.map((person) => (
                    <Link key={person.id} to={`/portal/people/${encodeURIComponent(person.id)}`}>
                      <Avatar
                        className="wall-avatar"
                        name={person.name}
                        photoUrl={person.photoUrl}
                        initials={`${person.firstName[0] ?? ''}${person.lastName[0] ?? ''}`}
                      />
                      <span>
                        <strong>{person.name}</strong>
                        {(person.email || person.phone) && (
                          <small>{[person.email, person.phone].filter(Boolean).join(' · ')}</small>
                        )}
                      </span>
                      <ChevronRight size={18} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="people-empty">No members match your search.</p>
              )}
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                total={result.total}
                label="Member pages"
                onPage={setPage}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
