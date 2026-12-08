import { initials } from '../initials';
import type { UserAccess } from '../types';
import type { AssignAccessState } from '../useAssignAccess';

const roleNames = { admin: 'Admin', worker: 'Worker', member: 'Member' } as const;

/** The person found, with the access they have now. */
export function AccessPerson({ state, target }: { state: AssignAccessState; target: UserAccess }) {
  const { account, displayName, currentRoles } = state;
  return (
    <div className="access-person">
      <span className="access-avatar large" aria-hidden="true">
        {initials(account?.name ?? '', '#')}
      </span>
      <div className="access-account-text">
        <strong>{displayName}</strong>
        {account?.email && <span>{account.email}</span>}
        <span className="access-badges">
          {!target.isSuperAdmin &&
            currentRoles.map((item) => (
              <span key={item} className={`access-badge ${item}`}>
                {roleNames[item]}
              </span>
            ))}
          {target.permissionProfiles.map((profile) => (
            <span key={profile.id} className="access-badge">
              {profile.name}
            </span>
          ))}
          {target.isSuperAdmin && <span className="access-badge super">Account owner</span>}
        </span>
      </div>
      <button className="access-link-button" type="button" onClick={state.reset}>
        Change person
      </button>
    </div>
  );
}
