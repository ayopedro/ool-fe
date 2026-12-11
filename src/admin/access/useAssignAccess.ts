import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import { accessRoles } from './accessOptions';
import type { AccessAccount } from './components/AccessAccountSearch';
import type { AccessRole, Profile, UserAccess } from './types';

/** Someone already chosen, such as a new department leader, so there's no need to search. */
export type AccessStart = { account: AccessAccount; target: UserAccess };

/** Finding a person and changing their account type and permission roles. */
export function useAssignAccess(profiles: Profile[], onDone: () => void, start?: AccessStart) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [busy, setBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [account, setAccount] = useState<AccessAccount | null>(start?.account ?? null);
  const [target, setTarget] = useState<UserAccess | null>(start?.target ?? null);
  const [roles, setRoles] = useState<AccessRole[]>(start ? accessRoles(start.target) : ['member']);
  const [profileIds, setProfileIds] = useState<string[]>(
    start?.target.permissionProfiles.map(({ id }) => id) ?? [],
  );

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
  const cannotSave =
    busy || unchanged || roles.length !== 1 || (isAdminTarget && !profileIds.length);
  const displayName = account?.name ?? (target ? `User ${target.id}` : '');

  function selectAccountType(item: AccessRole) {
    setRoles([item]);
    if (item !== 'admin') setProfileIds([]);
  }

  function toggleProfile(id: string, selected: boolean) {
    setProfileIds((current) =>
      selected ? [...new Set([...current, id])] : current.filter((profileId) => profileId !== id),
    );
  }

  async function assign(event: FormEvent) {
    event.preventDefault();
    if (!target || cannotSave) return;
    const assignedProfiles = profiles.filter((item) => profileIds.includes(item.id));
    const summary = `${roles[0]} account${isAdminTarget ? ` with ${assignedProfiles.map((profile) => `“${profile.name}”`).join(', ')}` : ''}`;
    if (
      !(await confirm({
        message: `Make ${account ? `${account.name}${account.email ? ` (${account.email})` : ''}` : `user ${target.id}`} ${summary}?`,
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
      onDone();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not change user access.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    lookupError,
    account,
    target,
    roles,
    profileIds,
    currentRoles,
    isAdminTarget,
    cannotSave,
    displayName,
    findUser,
    reset,
    selectAccountType,
    toggleProfile,
    assign,
  };
}

export type AssignAccessState = ReturnType<typeof useAssignAccess>;
