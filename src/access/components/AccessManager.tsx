import { useAuth } from '../../auth/useAuth';
import { useConfirmation } from '../../components/useConfirmation';
import { useLoad } from '../../hooks/useLoad';
import type { Profile, AccountTypeCounts } from '../types';
import type { Scope } from '../scopes';
import { queryClient } from '../../lib/queryClient';
import { useState } from 'react';
import { ACCOUNT_TYPES } from '../accessOptions';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { AccessHeading } from './AccessHeading';
import { Plus, UserCog, Search, ShieldCheck } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { RoleCard } from './RoleCard';
import { RoleEditorModal } from './RoleEditorModal';
import { AccountTypeModal } from './AccountTypeModal';
import { AssignAccessModal } from './AssignAccessModal';

export function AccessManager({
  canManage,
  canDelete,
}: {
  canManage: boolean;
  canDelete: boolean;
}) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const settings = useLoad(
    ['access', 'settings'],
    async () => {
      const [profiles, scopes] = await Promise.all([
        request<Profile[]>('access/profiles'),
        request<Scope[]>('access/scopes'),
      ]);
      return { profiles, scopes };
    },
    'Could not load access settings.',
  );
  const profiles = settings.data?.profiles ?? null;
  const scopes = settings.data?.scopes ?? [];
  const { error } = settings;
  const counts = useLoad(
    ['access', 'account-types'],
    () => request<AccountTypeCounts>('access/account-types'),
    'Could not load account types.',
  );
  const accountCounts = counts.data;
  const accountError = counts.error;
  // Roles and who holds them change together.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['access'] });
  };
  const [busy, setBusy] = useState(false);
  const [editorProfile, setEditorProfile] = useState<Profile | 'new' | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [openType, setOpenType] = useState<(typeof ACCOUNT_TYPES)[number] | null>(null);

  async function remove(profile: Profile) {
    if (
      busy ||
      !(await confirm({
        message: `Delete the “${profile.name}” role? Anyone assigned to it will lose these permissions.`,
        confirmLabel: 'Delete role',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`access/profiles/${encodeURIComponent(profile.id)}`, 'DELETE');
      toast.success('Role deleted.');
      refresh();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not delete the role.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page access-page">
      <AccessHeading>
        {profiles && (
          <>
            {canManage && (
              <button
                className="admin-outline-button"
                type="button"
                onClick={() => setEditorProfile('new')}
              >
                <Plus size={16} aria-hidden="true" />
                New role
              </button>
            )}
            <button className="btn btn-small" type="button" onClick={() => setAssignOpen(true)}>
              {canManage ? (
                <>
                  <UserCog size={16} aria-hidden="true" />
                  Assign access
                </>
              ) : (
                <>
                  <Search size={16} aria-hidden="true" />
                  Look up user
                </>
              )}
            </button>
          </>
        )}
      </AccessHeading>

      {error && (
        <p className="access-notice error" role="alert">
          {error}{' '}
          {!profiles && (
            <button className="access-link-button" type="button" onClick={settings.reload}>
              Try again
            </button>
          )}
        </p>
      )}
      {accountError && (
        <p className="access-notice error" role="alert">
          {accountError}{' '}
          <button className="access-link-button" type="button" onClick={counts.reload}>
            Try again
          </button>
        </p>
      )}
      {!profiles && !error && <Loading>Loading access settings…</Loading>}

      {accountCounts && (
        <section aria-labelledby="access-account-types-title">
          <div className="access-section-heading">
            <h2 id="access-account-types-title">Account types</h2>
            <span className="access-count">{ACCOUNT_TYPES.length}</span>
          </div>
          <ul className="access-account-types">
            {ACCOUNT_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.type}>
                  <button
                    className={`access-account-card is-${item.type}`}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setOpenType(item)}
                  >
                    <span className="access-account-card-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="access-account-card-count">
                      {accountCounts[item.type].toLocaleString('en-GB')}
                    </span>
                    <span className="access-account-card-label">{item.label}</span>
                    <span className="access-account-card-text">{item.description}</span>
                    <span className="access-account-card-more">
                      See who<span aria-hidden="true"> →</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {profiles && (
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
            <div className="access-empty">
              <span className="access-empty-icon" aria-hidden="true">
                <ShieldCheck size={22} />
              </span>
              <h3>No roles yet</h3>
              <p>
                Roles group permissions together so you can give someone exactly the access they
                need.
              </p>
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
            </div>
          )}
        </section>
      )}

      {profiles && canManage && editorProfile && (
        <RoleEditorModal
          key={editorProfile === 'new' ? 'new' : editorProfile.id}
          profile={editorProfile === 'new' ? null : editorProfile}
          scopes={scopes}
          onClose={() => setEditorProfile(null)}
          onSaved={() => {
            setEditorProfile(null);
            refresh();
          }}
        />
      )}
      {openType && (
        <AccountTypeModal
          key={openType.type}
          type={openType.type}
          label={openType.label}
          description={openType.description}
          count={accountCounts?.[openType.type] ?? 0}
          request={request}
          onClose={() => setOpenType(null)}
        />
      )}
      {profiles && assignOpen && (
        <AssignAccessModal
          profiles={profiles}
          canManage={canManage}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </div>
  );
}
