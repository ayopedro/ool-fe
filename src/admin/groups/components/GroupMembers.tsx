import type { Group } from '../../../common/groups/api/groups';
import { useGroupMembers } from '../useGroupMembers';
import { GroupJoinRequests } from './GroupJoinRequests';
import { GroupMemberList } from './GroupMemberList';
import { GroupMemberSearch } from './GroupMemberSearch';
import { ErrorState } from '../../../common/components/StateMessage';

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
        <ErrorState size="inline" onRetry={roster.reload}>
          {loadError}
        </ErrorState>
      )}
      {canWrite && <GroupJoinRequests state={state} />}
      {canRead && <GroupMemberList state={state} />}
      {canWrite && group.access !== 'information-only' && <GroupMemberSearch state={state} />}
    </div>
  );
}
