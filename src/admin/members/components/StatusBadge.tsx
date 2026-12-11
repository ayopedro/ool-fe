import type { AdminMember } from '../../../common/members/types';
import { statusLabels } from '../memberStatus';

export function StatusBadge({ status }: { status: AdminMember['status'] }) {
  return (
    <span className={`admin-status admin-status-${status.toLowerCase()}`}>
      <span aria-hidden="true" className="admin-status-dot" />
      {statusLabels[status]}
    </span>
  );
}
