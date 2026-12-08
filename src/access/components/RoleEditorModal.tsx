import type { Profile } from '../types';
import {
  type Scope,
  groupScopes,
  matchesScope,
  includedBy,
  effectiveScopeIds,
  scopeIdsToSave,
} from '../scopes';
import { useAuth } from '../../auth/useAuth';
import { useConfirmation } from '../../components/useConfirmation';
import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { Modal } from '../../components/Modal';
import { Search, Lock, Check, ShieldAlert } from 'lucide-react';

export function RoleEditorModal({
  profile,
  scopes,
  onClose,
  onSaved,
}: {
  profile: Profile | null;
  scopes: Scope[];
  onClose: () => void;
  onSaved: () => void;
}) {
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

  return (
    <Modal
      open
      size="large"
      title={profile ? `Edit ${profile.name}` : 'New role'}
      description="Name the role and choose what people with it can do."
      onClose={onClose}
      footer={
        <>
          <span className="access-footer-note">
            {effective.size} permission{effective.size === 1 ? '' : 's'} selected
          </span>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="submit"
            form="access-role-form"
            disabled={busy || !name.trim()}
          >
            {busy ? 'Saving…' : profile ? 'Save changes' : 'Create role'}
          </button>
        </>
      }
    >
      <form
        id="access-role-form"
        className="access-form"
        onSubmit={(event) => {
          void save(event);
        }}
      >
        <div className="access-form-row">
          <label>
            Role name
            <input
              required
              maxLength={100}
              value={name}
              placeholder="e.g. Content editor"
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
          </label>
          <label>
            Description <span className="access-optional">Optional</span>
            <textarea
              maxLength={500}
              rows={2}
              value={description}
              placeholder="What is this role for?"
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
        <fieldset className="access-permissions">
          <legend>Permissions</legend>
          {scopes.length > 8 && (
            <label className="access-search-field access-filter">
              <span className="sr-only">Filter permissions</span>
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Filter permissions"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              />
            </label>
          )}
          {scopes.length === 0 && <p className="access-muted">No permissions are available.</p>}
          {scopes.length > 0 && groups.length === 0 && (
            <p className="access-muted">No permissions match “{filter}”.</p>
          )}
          <div className="access-permission-groups">
            {groups.map((group, index) => {
              const selectable = group.scopes.filter((scope) => !included.has(scope.name));
              const chosen = group.scopes.filter((scope) => effective.has(scope.id)).length;
              const all = selectable.every((scope) => selected.has(scope.id));
              return (
                <div
                  className="access-permission-group"
                  key={group.category}
                  role="group"
                  aria-labelledby={`access-group-${index}`}
                >
                  <div className="access-permission-group-heading">
                    <strong id={`access-group-${index}`}>{group.category}</strong>
                    <span className="access-muted">
                      {chosen}/{group.scopes.length}
                    </span>
                    {selectable.length > 0 && (
                      <button
                        className="access-link-button"
                        type="button"
                        onClick={() => {
                          void toggle(selectable, !all);
                        }}
                      >
                        {all ? 'Clear' : 'Select all'}
                      </button>
                    )}
                  </div>
                  <ul className="access-scope-list">
                    {group.scopes.map((scope) => {
                      const grantedBy = included.get(scope.name);
                      const describedBy = `access-scope-${scope.id}-description`;
                      return (
                        <li key={scope.id}>
                          <label
                            className={`access-scope${grantedBy ? ' included' : ''}`}
                            title={scope.name}
                          >
                            <input
                              type="checkbox"
                              checked={effective.has(scope.id)}
                              disabled={Boolean(grantedBy)}
                              aria-describedby={describedBy}
                              onChange={(event) => {
                                void toggle([scope], event.target.checked);
                              }}
                            />
                            <span className="access-scope-box" aria-hidden="true">
                              {grantedBy ? <Lock size={11} /> : <Check size={13} />}
                            </span>
                            <span className="access-scope-text">
                              <span className="access-scope-label">
                                {scope.label}
                                {scope.sensitive && (
                                  <span className="access-sensitive">
                                    <ShieldAlert size={12} aria-hidden="true" />
                                    Private data
                                  </span>
                                )}
                              </span>
                              <span className="access-scope-description" id={describedBy}>
                                {grantedBy
                                  ? `Included in “${grantedBy.map((item) => item.label).join('”, “')}”.`
                                  : scope.description}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
