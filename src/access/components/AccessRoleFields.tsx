import { KeyRound, User } from 'lucide-react';
import type { AccessRole, Profile } from '../types';
import type { AssignAccessState } from '../useAssignAccess';

const accountTypes: { role: AccessRole; title: string; note: string; icon: typeof User }[] = [
  { role: 'member', title: 'Member', note: 'Uses Oasis Connect only.', icon: User },
  {
    role: 'worker',
    title: 'Worker',
    note: 'Can request to join departments and private groups, and plan rotas for teams they belong to.',
    icon: User,
  },
  {
    role: 'admin',
    title: 'Admin',
    note: 'Can use admin tools allowed by their role.',
    icon: KeyRound,
  },
];

type Props = { state: AssignAccessState; profiles: Profile[] };

/** The account type, and for admins the permission roles they hold. */
export function AccessRoleFields({ state, profiles }: Props) {
  const { roles, profileIds, isAdminTarget } = state;
  return (
    <form
      id="access-assign-form"
      className="access-form"
      onSubmit={(event) => {
        void state.assign(event);
      }}
    >
      <fieldset className="access-option-group">
        <legend>Account types</legend>
        <div className="access-option-grid">
          {accountTypes.map(({ role, title, note, icon: Icon }) => (
            <label className="access-option" key={role}>
              <input
                type="radio"
                name="access-role"
                value={role}
                checked={roles.includes(role)}
                onChange={() => state.selectAccountType(role)}
              />
              <span className="access-option-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{note}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {isAdminTarget && (
        <fieldset className="access-option-group">
          <legend>Permission roles</legend>
          {profiles.length === 0 ? (
            <p className="access-muted">Create a role first, then come back to assign it.</p>
          ) : (
            <div className="access-profile-list">
              {profiles.map((profile) => (
                <label className="access-option compact" key={profile.id}>
                  <input
                    type="checkbox"
                    name="access-profile"
                    value={profile.id}
                    checked={profileIds.includes(profile.id)}
                    onChange={(event) => state.toggleProfile(profile.id, event.target.checked)}
                  />
                  <span>
                    <strong>{profile.name}</strong>
                    <small>
                      {profile.description ||
                        `${profile.scopes.length} permission${profile.scopes.length === 1 ? '' : 's'}`}
                    </small>
                  </span>
                  <span className="access-option-count">{profile.scopes.length}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}
    </form>
  );
}
