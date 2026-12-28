import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { Pagination } from '../../../common/components/Pagination';
import { PAGE_SIZE } from '../../../common/components/pageSize';
import { Loading } from '../../../common/components/Loading';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { useMemberDirectory } from '../../../common/members/queries';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

export function LivePeople() {
  const { user, loading } = useAuth();
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (search) params.set('search', search);
  const {
    data: result,
    error,
    reload,
    query: people,
  } = useMemberDirectory(search, page, params, !loading && Boolean(user));
  const fetching = people.isLoading;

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
            <ErrorState size="inline" onRetry={reload}>
              {error}
            </ErrorState>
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
                      <ChevronRight size={20} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState size="inline">No members match your search.</EmptyState>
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
