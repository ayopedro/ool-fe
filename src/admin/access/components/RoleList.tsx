import { Plus, ShieldCheck } from 'lucide-react';
import type { Scope } from '../scopes';
import type { Profile } from '../types';
import { RoleCard } from './RoleCard';
import { EmptyState } from '../../../common/components/StateMessage';

export function RoleList({
  profiles,
  scopes,
  canManage,
  canDelete,
  busy,
  onEdit: setEditorProfile,
  onDelete: remove,
}: {
  profiles: Profile[];
  scopes: Scope[];
  canManage: boolean;
  canDelete: boolean;
  busy: boolean;
  onEdit: (profile: Profile | 'new') => void;
  onDelete: (profile: Profile) => Promise<void>;
}) {
  return (
    <section aria-labelledby="access-roles-title">
      <div className="access-section-heading">
        <h2 id="access-roles-title">Roles</h2>
        <span className="access-count">{profiles.length}</span>
      </div>
      {profiles.length ? (
        <ul className="access-role-grid">
          {profiles.map((profile) => (
            <RoleCard
              key={profile.id}
              profile={profile}
              allScopes={scopes}
              canManage={canManage}
              canDelete={canDelete}
              busy={busy}
              onEdit={() => setEditorProfile(profile)}
              onDelete={() => {
                void remove(profile);
              }}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No roles yet"
          icon={ShieldCheck}
          action={
            <>
              {canManage && (
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => setEditorProfile('new')}
                >
                  <Plus size={16} aria-hidden="true" />
                  Create your first role
                </button>
              )}
            </>
          }
        >
          Roles group permissions together so you can give someone exactly the access they need.
        </EmptyState>
      )}
    </section>
  );
}
