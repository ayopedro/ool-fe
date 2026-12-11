import { useEffect, useState } from 'react';
import { Pagination } from '../../../common/components/Pagination';
import { Loading } from '../../../common/components/Loading';
import { ChevronRight, Search } from 'lucide-react';
import { initials } from '../initials';
import { useLoad } from '../../../common/hooks/useLoad';

export type AccessAccount = {
  id: string;
  name: string;
  email: string;
  role?: string;
  roles?: string[];
  permissionProfiles?: string[];
};
const accountIsAdmin = (account: AccessAccount) =>
  account.roles ? account.roles.includes('admin') : account.role === 'admin';
export type AccessAccountPage = { accounts: AccessAccount[]; page: number; totalPages: number };

/** Lists members straight away, then narrows the list as you type a name or email. */
export function AccessAccountSearch({
  searchAccounts,
  onSelect,
  disabled,
}: {
  searchAccounts: (query: string, page: number) => Promise<AccessAccountPage>;
  onSelect: (account: AccessAccount) => void;
  disabled: boolean;
}) {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = query.trim();
      if (next !== search) {
        setPage(1);
        setSearch(next);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, search]);

  const {
    data: results,
    error,
    reload,
  } = useLoad(
    ['access', 'accounts', search, page],
    () => searchAccounts(search, page),
    'Could not load accounts.',
  );

  return (
    <div className="access-search">
      <form
        className="access-search-bar"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearch(query.trim());
          reload();
        }}
      >
        <label className="access-search-field">
          <span className="sr-only">Search accounts by name or email</span>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            maxLength={100}
            placeholder="Search by name or email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoFocus
          />
        </label>
      </form>
      <p className="access-search-caption">
        {search ? `Results for “${search}”` : 'Members, A to Z'}
      </p>
      {!results && !error && <Loading className="access-search-status">Loading accounts…</Loading>}
      {error && (
        <p className="access-search-status error" role="alert">
          {error}{' '}
          <button className="access-link-button" type="button" onClick={reload}>
            Try again
          </button>
        </p>
      )}
      {results &&
        (results.accounts.length === 0 ? (
          <p className="access-search-status">
            {search ? `No accounts match “${search}”.` : 'No members yet.'}
          </p>
        ) : (
          <ul className="access-account-list" aria-label="Accounts">
            {results.accounts.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Manage access for ${account.name}, ${account.email}`}
                  onClick={() => onSelect(account)}
                >
                  <span className="access-avatar" aria-hidden="true">
                    {initials(account.name)}
                  </span>
                  <span className="access-account-text">
                    <strong>{account.name}</strong>
                    <span>{account.email}</span>
                  </span>
                  {account.role && (
                    <span className={`access-badge ${accountIsAdmin(account) ? 'admin' : ''}`}>
                      {accountIsAdmin(account)
                        ? `Admin${account.permissionProfiles?.length ? ` · ${account.permissionProfiles.join(', ')}` : ''}`
                        : account.role}
                    </span>
                  )}
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ))}
      {results && (
        <Pagination
          page={results.page}
          totalPages={results.totalPages}
          disabled={disabled}
          label="Account pages"
          onPage={setPage}
        />
      )}
    </div>
  );
}
