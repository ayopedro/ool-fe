import { ExternalLink, Pencil, Users } from 'lucide-react';
import { TableActions } from '../../components/TableActions';
import { RequestBadge } from '../../groups/components/RequestBadge';
import type { Fellowship } from '../../../common/fellowships/api/types';

const days = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const modes = { ONLINE: 'Online', IN_PERSON: 'In person', HYBRID: 'Online and in person' } as const;

/** One house fellowship in the admin table, with its actions. */
export function FellowshipRow({
  item,
  canManage,
  onMembers,
  onEdit,
}: {
  item: Fellowship;
  canManage: boolean;
  onMembers: () => void;
  onEdit: () => void;
}) {
  return (
    <tr>
      <th scope="row">
        <span className="table-title">
          {item.name}
          <RequestBadge count={item.pendingRequests} />
        </span>
        <span className="table-subtitle">{item.area}</span>
      </th>
      <td>
        {days[item.meetingDayOfWeek] ?? 'Weekly'} at {item.meetingStartTime}
        <span className="table-subtitle">{modes[item.meetingMode]}</span>
      </td>
      <td>{item.memberCount}</td>
      <td>{item.leader?.displayName ?? <span className="table-muted">No leader</span>}</td>
      <td className="table-actions-cell">
        <TableActions
          label={item.name}
          actions={[
            { label: 'Members', icon: Users, hidden: !canManage, onSelect: onMembers },
            { label: 'Edit', icon: Pencil, hidden: !canManage, onSelect: onEdit },
            {
              label: 'Open in the portal',
              icon: ExternalLink,
              to: `/portal/fellowships/${encodeURIComponent(item.id)}`,
            },
          ]}
        />
      </td>
    </tr>
  );
}
