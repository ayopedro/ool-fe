import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import {
  type Scope,
  effectiveScopeIds,
  groupScopes,
  includedBy,
  matchesScope,
  scopeIdsToSave,
} from './scopes';
import type { Profile } from './types';

export function useRoleEditor(profile: Profile | null, scopes: Scope[], onSaved: () => void) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [name, setName] = useState(profile?.name ?? '');
  const [description, setDescription] = useState(profile?.description ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(profile?.scopes.map((scope) => scope.id) ?? []),
  );
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const groups = useMemo(
    () => groupScopes(scopes.filter((scope) => matchesScope(scope, filter))),
    [scopes, filter],
  );
  const included = useMemo(() => includedBy(scopes, selected), [scopes, selected]);
  const effective = useMemo(() => effectiveScopeIds(scopes, selected), [scopes, selected]);
  const granted = useMemo(() => new Set(profile?.scopes.map((scope) => scope.id) ?? []), [profile]);

  async function toggle(targets: Scope[], on: boolean) {
    if (on) {
      const sensitive = targets.filter(
        (scope) => scope.sensitive && !selected.has(scope.id) && !granted.has(scope.id),
      );
      if (
        sensitive.length &&
        !(await confirm({
          message: `${sensitive.map((scope) => `“${scope.label}”`).join(' and ')} ${sensitive.length === 1 ? 'gives' : 'give'} access to private information. Only grant ${sensitive.length === 1 ? 'it' : 'them'} to people who need it, such as pastoral staff.`,
          confirmLabel: sensitive.length === 1 ? 'Grant permission' : 'Grant permissions',
        }))
      )
        return;
    }
    setSelected((previous) => {
      const next = new Set(previous);
      for (const scope of targets) {
        if (on) next.add(scope.id);
        else next.delete(scope.id);
      }
      return next;
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    try {
      await request(
        profile ? `access/profiles/${encodeURIComponent(profile.id)}` : 'access/profiles',
        profile ? 'PATCH' : 'POST',
        {
          name: name.trim(),
          description: description.trim() || null,
          scopeIds: scopeIdsToSave(scopes, selected),
        },
      );
      toast.success(profile ? 'Role updated.' : 'Role created.');
      onSaved();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save the role.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    name,
    setName,
    description,
    setDescription,
    selected,
    filter,
    setFilter,
    busy,
    groups,
    included,
    effective,
    toggle,
    save,
  };
}

export type RoleEditorState = ReturnType<typeof useRoleEditor>;
