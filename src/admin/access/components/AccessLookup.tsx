import { useState } from 'react';
import { Search } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { searchAccessAccounts } from '../api/access';
import type { AssignAccessState } from '../useAssignAccess';
import { AccessAccountSearch } from './AccessAccountSearch';

/** Finding the person: by search for people who manage access, by user ID for those who only look. */
export function AccessLookup({
  state,
  canManage,
}: {
  state: AssignAccessState;
  canManage: boolean;
}) {
  const [userId, setUserId] = useState('');
  const { busy, lookupError } = state;
  return (
    <>
      {canManage ? (
        <AccessAccountSearch
          searchAccounts={searchAccessAccounts}
          disabled={busy}
          onSelect={(selected) => {
            void state.findUser(selected.id, selected);
          }}
        />
      ) : (
        <form
          className="access-search-bar"
          onSubmit={(event) => {
            event.preventDefault();
            void state.findUser(userId.trim());
          }}
        >
          <label className="access-search-field">
            <span className="sr-only">User ID</span>
            <Search size={18} aria-hidden="true" />
            <input
              required
              placeholder="User ID"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              autoFocus
            />
          </label>
          <button className="btn btn-small" disabled={busy}>
            Find user
          </button>
        </form>
      )}
      {busy && <Loading className="access-search-status">Loading access…</Loading>}
      {lookupError && (
        <p className="access-search-status error" role="alert">
          {lookupError}
        </p>
      )}
    </>
  );
}
