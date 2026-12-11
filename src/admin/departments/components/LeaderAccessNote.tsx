import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AssignAccessModal } from '../../access/components/AssignAccessModal';
import { useAccessSettings, useUserAccess } from '../../access/queries';
import '../../access/pages/AdminAccess.css';

type Leader = { userId: string; name: string };

/**
 * After someone is made a leader, offers whoever manages access a way to review theirs.
 * Leading needs no particular account type, so this is only a suggestion.
 */
export function LeaderAccessNote({
  leader,
  departmentName,
  onDismiss,
}: {
  leader: Leader | null;
  departmentName: string;
  onDismiss: () => void;
}) {
  const { user } = useAuth();
  if (!leader || !hasAdminScope(user, 'access:manage')) return null;
  return (
    <LeaderAccess
      key={leader.userId}
      leader={leader}
      departmentName={departmentName}
      onDismiss={onDismiss}
    />
  );
}

function LeaderAccess({
  leader,
  departmentName,
  onDismiss,
}: {
  leader: Leader;
  departmentName: string;
  onDismiss: () => void;
}) {
  const [open, setOpen] = useState(false);
  const settings = useAccessSettings();
  const access = useUserAccess(open ? leader.userId : null);
  const profiles = settings.data?.profiles;
  const target = access.data;
  const error = settings.error ?? access.error;
  const loading = open && !(profiles && target) && !error;
  return (
    <div className="roster-status leader-access-note" role="status">
      {leader.name} now leads {departmentName}. Give them admin access?
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          if (!open) setOpen(true);
          else if (settings.error) settings.reload();
          else access.reload();
        }}
      >
        {loading ? 'Loading…' : error && open ? 'Try again' : 'Review access'}
      </button>
      <button type="button" aria-label="Dismiss" title="Dismiss" onClick={onDismiss}>
        <X size={15} aria-hidden="true" />
      </button>
      {open && error && <span role="alert">{error}</span>}
      {open && profiles && target && (
        <AssignAccessModal
          profiles={profiles}
          canManage
          start={{ account: { id: leader.userId, name: leader.name, email: '' }, target }}
          onClose={() => {
            setOpen(false);
            onDismiss();
          }}
        />
      )}
    </div>
  );
}
