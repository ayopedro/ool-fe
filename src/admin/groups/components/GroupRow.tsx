import { Archive, CalendarDays, Pencil, Trash2, Users } from 'lucide-react';
import { TableActions } from '../../components/TableActions';
import { accessFilters } from '../../../common/groups/accessFilters';
import type { Group } from '../../../common/groups/api/groups';
import { RequestBadge } from './RequestBadge';

const accessLabel = (access: Group['access']) =>
  accessFilters.find((filter) => filter.value === access)?.label ?? 'Not set';

/** One group in the admin table, with its actions. */
export function GroupRow({
  group,
  busy,
  can,
  onMembers,
  onEdit,
  onArchive,
  onDelete,
}: {
  group: Group;
  busy: boolean;
  can: { readMembers: boolean; writeMembers: boolean; write: boolean; delete: boolean };
  onMembers: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  // No members, so no members list, events or rota.
  const informationOnly = !group.isPrivate && group.access === 'information-only';
  return (
    <tr>
      <th scope="row">
        <span className="table-title">
          {group.name}
          {group.isPrivate && <span className="admin-status">Private</span>}
          <RequestBadge count={group.pendingRequests} />
        </span>
        {group.tagline && <span className="table-subtitle">{group.tagline}</span>}
      </th>
      <td>{accessLabel(group.access)}</td>
      <td>{group.leader || <span className="table-muted">No leader</span>}</td>
      <td className="table-actions-cell">
        <TableActions
          label={group.name}
          disabled={busy}
          actions={[
            {
              label: 'Members',
              icon: Users,
              hidden: informationOnly || !(can.readMembers || can.writeMembers),
              onSelect: onMembers,
            },
            {
              label: 'Events & rota',
              icon: CalendarDays,
              hidden: informationOnly || !can.readMembers,
              to: `/portal/groups/${encodeURIComponent(group.slug ?? group.id)}`,
            },
            {
              label: 'Edit',
              icon: Pencil,
              hidden: !can.write,
              onSelect: onEdit,
            },
            {
              label: 'Archive',
              icon: Archive,
              hidden: !can.write,
              onSelect: onArchive,
            },
            {
              label: 'Delete',
              icon: Trash2,
              danger: true,
              hidden: !can.delete,
              onSelect: onDelete,
            },
          ]}
        />
      </td>
    </tr>
  );
}
