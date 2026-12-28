import type { Profile } from '../types';
import { type Scope, groupScopes, effectiveScopeIds } from '../scopes';
import { roleAccent } from '../accessOptions';
import { useState } from 'react';
import { Modal } from '../../../common/components/Modal';
import { Pencil, ShieldAlert, ShieldCheck, Eye, Trash2 } from 'lucide-react';
import { EmptyState } from '../../../common/components/StateMessage';

export function RoleCard({
  profile,
  allScopes,
  canManage,
  canDelete,
  busy,
  onEdit,
  onDelete,
}: {
  profile: Profile;
  allScopes: Scope[];
  canManage: boolean;
  canDelete: boolean;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const groups = groupScopes(profile.scopes);
  const effective = effectiveScopeIds(allScopes, new Set(profile.scopes.map((scope) => scope.id)));
  const count = Math.max(profile.scopes.length, effective.size);
  const totalScopes = allScopes.length;
  const share = totalScopes ? Math.min(1, count / totalScopes) : 0;
  const sensitive = allScopes.some((scope) => scope.sensitive && effective.has(scope.id));
  const [from, to] = roleAccent(profile.name);
  const [viewing, setViewing] = useState(false);
  const included = groupScopes(allScopes.filter((scope) => effective.has(scope.id)));
  return (
    <li
      className="access-role-card"
      style={{ '--role-from': from, '--role-to': to } as React.CSSProperties}
    >
      {viewing && (
        <Modal
          open
          title={profile.name}
          description={profile.description || undefined}
          onClose={() => setViewing(false)}
          footer={
            <>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => setViewing(false)}
              >
                Close
              </button>
              {canManage && (
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => {
                    setViewing(false);
                    onEdit();
                  }}
                >
                  <Pencil size={16} aria-hidden="true" />
                  Edit role
                </button>
              )}
            </>
          }
        >
          {included.length === 0 ? (
            <EmptyState size="inline">This role has no permissions yet.</EmptyState>
          ) : (
            <div className="access-role-view">
              {included.map((group) => (
                <section key={group.category}>
                  <h3>{group.category}</h3>
                  <ul>
                    {group.scopes.map((scope) => (
                      <li key={scope.id}>
                        <strong>{scope.label}</strong>
                        {scope.sensitive && (
                          <span className="access-role-flag">
                            <ShieldAlert size={16} aria-hidden="true" />
                            Private data
                          </span>
                        )}
                        <span>{scope.description}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Modal>
      )}
      <div className="access-role-banner">
        <span className="access-role-icon" aria-hidden="true">
          <ShieldCheck size={20} />
        </span>
        <div className="access-role-actions">
          <button
            className="access-icon-button"
            type="button"
            aria-label={`View ${profile.name} permissions`}
            title="View permissions"
            onClick={() => setViewing(true)}
          >
            <Eye size={16} aria-hidden="true" />
          </button>
        </div>
        {(canManage || canDelete) && (
          <div className="access-role-actions">
            {canManage && (
              <button
                className="access-icon-button"
                type="button"
                disabled={busy}
                aria-label={`Edit ${profile.name}`}
                title="Edit role"
                onClick={onEdit}
              >
                <Pencil size={16} aria-hidden="true" />
              </button>
            )}
            {canDelete && (
              <button
                className="access-icon-button danger"
                type="button"
                disabled={busy}
                aria-label={`Delete ${profile.name}`}
                title="Delete role"
                onClick={onDelete}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="access-role-content">
        <div className="access-role-title">
          <h3>{profile.name}</h3>
          {sensitive && (
            <span className="access-role-flag" title="This role can see private information">
              <ShieldAlert size={16} aria-hidden="true" />
              Private data
            </span>
          )}
        </div>
        <p className="access-role-description">{profile.description || 'No description yet.'}</p>
        <div
          className="access-role-meter"
          role="img"
          aria-label={`${count} of ${totalScopes} permissions`}
        >
          <span className="access-role-meter-track">
            <span style={{ width: `${Math.max(share * 100, count ? 4 : 0)}%` }} />
          </span>
          <span className="access-role-meta">
            <strong>{count}</strong> of {totalScopes} permissions
          </span>
        </div>
        {groups.length > 0 ? (
          <ul className="access-role-chips" aria-label={`${profile.name} permission areas`}>
            {groups.map((group) => (
              <li key={group.category} title={group.scopes.map((scope) => scope.label).join(', ')}>
                {group.category}
                <span>{group.scopes.length}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState size="inline">No permissions yet. Edit the role to add some.</EmptyState>
        )}
      </div>
    </li>
  );
}
