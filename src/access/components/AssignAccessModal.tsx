import type { Profile, UserAccess, AccessRole } from '../types';
import { useAuth } from '../../auth/useAuth';
import { useConfirmation } from '../../components/useConfirmation';
import { useState } from 'react';
import { type AccessAccount, AccessAccountSearch } from './AccessAccountSearch';
import { accessRoles } from '../accessOptions';
import { errorMessage } from '../../lib/errors';
import { toast } from 'sonner';
import { Modal } from '../../components/Modal';
import { searchAccessAccounts } from '../api/access';
import { Search, User, KeyRound } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { initials } from '../initials';

export function AssignAccessModal({
  profiles,
  canManage,
  onClose,
}: {
  profiles: Profile[];
  canManage: boolean;
  onClose: () => void;
}) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [busy, setBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const [account, setAccount] = useState<AccessAccount | null>(null);
  const [target, setTarget] = useState<UserAccess | null>(null);
  const [roles, setRoles] = useState<AccessRole[]>(['member']);
  const [profileIds, setProfileIds] = useState<string[]>([]);

  async function findUser(id: string, selected: AccessAccount | null = null) {
    if (busy || !id) return;
    setBusy(true);
    setLookupError(null);
    try {
      const result = await request<UserAccess>(`access/users/${encodeURIComponent(id)}`);
      setAccount(selected);
      setTarget(result);
      setRoles(accessRoles(result));
      setProfileIds(result.permissionProfiles.map(({ id }) => id));
    } catch (failure) {
      setLookupError(errorMessage(failure, 'Could not find this user.'));
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setTarget(null);
    setAccount(null);
    setLookupError(null);
  }

  const currentRoles = target ? accessRoles(target) : [];
  const isAdminTarget = roles.includes('admin');
  const unchanged =
    target !== null &&
    roles.length === currentRoles.length &&
    roles.every((item) => currentRoles.includes(item)) &&
    (!isAdminTarget ||
      (profileIds.length === target.permissionProfiles.length &&
        profileIds.every((id) => target.permissionProfiles.some((profile) => profile.id === id))));
  const selectAccountType = (item: AccessRole) => {
    setRoles([item]);
    if (item !== 'admin') setProfileIds([]);
  };
  const toggleProfile = (id: string, selected: boolean) =>
    setProfileIds((current) =>
      selected ? [...new Set([...current, id])] : current.filter((profileId) => profileId !== id),
    );
  const displayName = account?.name ?? (target ? `User ${target.id}` : '');

  async function assign(event: React.FormEvent) {
    event.preventDefault();
    if (!target || busy || unchanged || roles.length !== 1 || (isAdminTarget && !profileIds.length))
      return;
    const assignedProfiles = profiles.filter((item) => profileIds.includes(item.id));
    const summary = `${roles[0]} account${isAdminTarget ? ` with ${assignedProfiles.map((profile) => `“${profile.name}”`).join(', ')}` : ''}`;
    if (
      !(await confirm({
        message: `Make ${account ? `${account.name} (${account.email})` : `user ${target.id}`} ${summary}?`,
        confirmLabel: 'Change access',
      }))
    )
      return;
    setBusy(true);
    try {
      await request<UserAccess>(`access/users/${encodeURIComponent(target.id)}/role`, 'PATCH', {
        roles,
        permissionProfileIds: isAdminTarget ? profileIds : [],
      });
      toast.success(`Access updated for ${displayName}.`);
      onClose();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not change user access.'));
    } finally {
      setBusy(false);
    }
  }

  const editing = target && canManage && !target.isSuperAdmin;
  return (
    <Modal
      open
      title={canManage ? 'Assign access' : 'Look up user'}
      description={
        target
          ? undefined
          : canManage
            ? 'Find a person, then choose what they can access.'
            : 'Check the role and permissions someone has.'
      }
      onClose={onClose}
      footer={
        editing ? (
          <>
            <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn btn-small"
              type="submit"
              form="access-assign-form"
              disabled={
                busy || unchanged || roles.length !== 1 || (isAdminTarget && !profileIds.length)
              }
            >
              {busy ? 'Saving…' : 'Save access'}
            </button>
          </>
        ) : target ? (
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Done
          </button>
        ) : undefined
      }
    >
      {!target && (
        <>
          {canManage ? (
            <AccessAccountSearch
              searchAccounts={searchAccessAccounts}
              disabled={busy}
              onSelect={(selected) => {
                void findUser(selected.id, selected);
              }}
            />
          ) : (
            <form
              className="access-search-bar"
              onSubmit={(event) => {
                event.preventDefault();
                void findUser(userId.trim());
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
      )}

      {target && (
        <div className="access-assign">
          <div className="access-person">
            <span className="access-avatar large" aria-hidden="true">
              {initials(account?.name ?? '', '#')}
            </span>
            <div className="access-account-text">
              <strong>{displayName}</strong>
              {account && <span>{account.email}</span>}
              <span className="access-badges">
                {!target.isSuperAdmin &&
                  currentRoles.map((item) => (
                    <span key={item} className={`access-badge ${item}`}>
                      {item === 'admin' ? 'Admin' : item === 'worker' ? 'Worker' : 'Member'}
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
            <button className="access-link-button" type="button" onClick={reset}>
              Change person
            </button>
          </div>

          {editing && (
            <form
              id="access-assign-form"
              className="access-form"
              onSubmit={(event) => {
                void assign(event);
              }}
            >
              <fieldset className="access-option-group">
                <legend>Account types</legend>
                <div className="access-option-grid">
                  <label className="access-option">
                    <input
                      type="radio"
                      name="access-role"
                      value="member"
                      checked={roles.includes('member')}
                      onChange={() => selectAccountType('member')}
                    />
                    <span className="access-option-icon" aria-hidden="true">
                      <User size={18} />
                    </span>
                    <span>
                      <strong>Member</strong>
                      <small>Uses Oasis Connect only.</small>
                    </span>
                  </label>
                  <label className="access-option">
                    <input
                      type="radio"
                      name="access-role"
                      value="worker"
                      checked={roles.includes('worker')}
                      onChange={() => selectAccountType('worker')}
                    />
                    <span className="access-option-icon" aria-hidden="true">
                      <User size={18} />
                    </span>
                    <span>
                      <strong>Worker</strong>
                      <small>
                        Can request to join departments and private groups, and plan rotas for teams
                        they belong to.
                      </small>
                    </span>
                  </label>
                  <label className="access-option">
                    <input
                      type="radio"
                      name="access-role"
                      value="admin"
                      checked={isAdminTarget}
                      onChange={() => selectAccountType('admin')}
                    />
                    <span className="access-option-icon" aria-hidden="true">
                      <KeyRound size={18} />
                    </span>
                    <span>
                      <strong>Admin</strong>
                      <small>Can use admin tools allowed by their role.</small>
                    </span>
                  </label>
                </div>
              </fieldset>

              {isAdminTarget && (
                <fieldset className="access-option-group">
                  <legend>Permission roles</legend>
                  {profiles.length === 0 ? (
                    <p className="access-muted">
                      Create a role first, then come back to assign it.
                    </p>
                  ) : (
                    <div className="access-profile-list">
                      {profiles.map((profile) => (
                        <label className="access-option compact" key={profile.id}>
                          <input
                            type="checkbox"
                            name="access-profile"
                            value={profile.id}
                            checked={profileIds.includes(profile.id)}
                            onChange={(event) => toggleProfile(profile.id, event.target.checked)}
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
          )}
        </div>
      )}
    </Modal>
  );
}
