import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Search, UserCog } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { Loading } from '../../../common/components/Loading';
import { errorMessage } from '../../../common/lib/errors';
import { queryClient } from '../../../common/lib/queryClient';
import { useAccessSettings, useAccountTypeCounts } from '../queries';
import type { Profile } from '../types';
import { AccessHeading } from './AccessHeading';
import { AccountTypeModal } from './AccountTypeModal';
import { type AccountType, AccountTypes } from './AccountTypes';
import { AssignAccessModal } from './AssignAccessModal';
import { RoleEditorModal } from './RoleEditorModal';
import { RoleList } from './RoleList';

export function AccessManager({
  canManage,
  canDelete,
}: {
  canManage: boolean;
  canDelete: boolean;
}) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const settings = useAccessSettings();
  const profiles = settings.data?.profiles ?? null;
  const scopes = settings.data?.scopes ?? [];
  const { error } = settings;
  const counts = useAccountTypeCounts();
  const accountCounts = counts.data;
  const accountError = counts.error;
  // Roles and who holds them change together.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['access'] });
  };
  const [busy, setBusy] = useState(false);
  const [editorProfile, setEditorProfile] = useState<Profile | 'new' | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [openType, setOpenType] = useState<AccountType | null>(null);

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

      {accountCounts && <AccountTypes counts={accountCounts} onOpen={setOpenType} />}

      {profiles && (
        <RoleList
          profiles={profiles}
          scopes={scopes}
          canManage={canManage}
          canDelete={canDelete}
          busy={busy}
          onEdit={setEditorProfile}
          onDelete={remove}
        />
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
