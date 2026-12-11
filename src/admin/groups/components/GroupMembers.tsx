import type { Group } from '../../../common/groups/api/groups';
import { useGroupMembers } from '../useGroupMembers';
import { GroupJoinRequests } from './GroupJoinRequests';
import { GroupMemberList } from './GroupMemberList';
import { GroupMemberSearch } from './GroupMemberSearch';

export function GroupMembers({
  group,
  canRead,
  canWrite,
}: {
  group: Group;
  canRead: boolean;
  canWrite: boolean;
}) {
  const state = useGroupMembers(group, canRead, canWrite);
  const { roster, loadError } = state;

  return (
    <div className="admin-group-members">
      {loadError && (
        <p className="roster-status" role="alert">
          {loadError}
          <button type="button" onClick={roster.reload}>
            Try again
          </button>
        </p>
      )}
      {canWrite && <GroupJoinRequests state={state} />}
      {canRead && <GroupMemberList state={state} />}
      {canWrite && group.access !== 'information-only' && <GroupMemberSearch state={state} />}
    </div>
  );
}
