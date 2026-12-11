import type { AccountType, AccountTypePage } from '../types';
import { useState, useEffect } from 'react';
import { useLoad } from '../../../common/hooks/useLoad';
import { Modal } from '../../../common/components/Modal';
import { Search } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { initials } from '../initials';

/** Everyone with one account type, in a table, a page at a time. */
export function AccountTypeModal({
  type,
  label,
  description,
  count,
  request,
  onClose,
}: {
  type: AccountType;
  label: string;
  description: string;
  count: number;
  request: <T>(path: string) => Promise<T>;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState('');
  // What's searched: what was typed, once they pause.
  const [search, setSearch] = useState('');

  useEffect(() => {
    const next = typed.trim();
    if (next === search) return;
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(next);
    }, 300);
    return () => clearTimeout(timer);
  }, [typed, search]);

  const query = new URLSearchParams({ page: String(page) });
  if (search) query.set('search', search);
  const { data: result, error } = useLoad(
    ['access', 'account-types', type, page, search],
    () => request<AccountTypePage>(`access/account-types/${type}/users?${query}`),
    `Could not load ${label.toLowerCase()}.`,
  );
  const showRoles = type === 'admin';
  return (
    <Modal
      open
      size="large"
      title={`${label} (${count.toLocaleString('en-GB')})`}
      description={description}
      onClose={onClose}
      footer={
        result && result.totalPages > 1 ? (
          <div className="access-account-pages">
            <button
              className="admin-outline-button"
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </button>
            <span>
              Page {result.page} of {result.totalPages}
            </span>
            <button
              className="admin-outline-button"
              type="button"
              disabled={page >= result.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </div>
        ) : undefined
      }
    >
      <label className="access-account-search">
        <span className="sr-only">Search {label.toLowerCase()}</span>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={typed}
          maxLength={100}
          placeholder="Search by name or email"
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      {search && result && (
        <p className="access-account-matches" role="status">
          {result.total ?? result.data.length}{' '}
          {(result.total ?? result.data.length) === 1 ? 'match' : 'matches'} for “{search}”
        </p>
      )}
      {error ? (
        <p className="access-notice error" role="alert">
          {error}
        </p>
      ) : !result ? (
        <Loading>{search ? 'Searching…' : `Loading ${label.toLowerCase()}…`}</Loading>
      ) : !result.data.length ? (
        <p className="access-muted">
          {search
            ? `No ${label.toLowerCase()} match “${search}”.`
            : `No ${label.toLowerCase()} yet.`}
        </p>
      ) : (
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={label}>
          <table className="admin-table access-account-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                {showRoles && <th scope="col">Roles</th>}
              </tr>
            </thead>
            <tbody>
              {result.data.map((account) => (
                <tr key={account.id}>
                  <th scope="row">
                    <span className="access-account-person">
                      <span className="access-account-initials" aria-hidden="true">
                        {initials(account.name)}
                      </span>
                      {account.name}
                    </span>
                  </th>
                  <td className="access-account-email">{account.email ?? ''}</td>
                  {showRoles && (
                    <td>
                      {account.permissionProfiles.length ? (
                        <span className="access-badges">
                          {account.permissionProfiles.map((profile) => (
                            <span className="access-badge" key={profile}>
                              {profile}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="access-muted">No roles</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
