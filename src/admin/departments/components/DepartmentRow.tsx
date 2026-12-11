import { Archive, ArchiveRestore, Pencil, Trash2, Users } from 'lucide-react';
import { TableActions } from '../../components/TableActions';
import { RequestBadge } from '../../groups/components/RequestBadge';
import type { Department } from '../../../common/departments/types';

/** One department in the admin table, with its actions. */
export function DepartmentRow({
  item,
  busy,
  can,
  onMembers,
  onEdit,
  onArchive,
  onDelete,
}: {
  item: Department;
  busy: boolean;
  can: { manageMembers: boolean; edit: boolean; archive: boolean; delete: boolean };
  onMembers: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  return (
    <tr>
      <th scope="row">
        <span className="table-title">
          {item.name}
          {item.archived && <span className="admin-status">Archived</span>}
          <RequestBadge count={item.pendingRequests} />
        </span>
        {item.tagline && <span className="table-subtitle">{item.tagline}</span>}
      </th>
      <td>{item.isPublic ? 'Public' : 'Internal'}</td>
      <td>{item.leaderName || <span className="table-muted">No leader</span>}</td>
      <td className="table-actions-cell">
        <TableActions
          label={item.name}
          disabled={busy}
          actions={[
            {
              label: 'Members',
              icon: Users,
              hidden: !(can.manageMembers && !item.archived),
              onSelect: onMembers,
            },
            {
              label: 'Edit',
              icon: Pencil,
              hidden: !(can.edit && !item.archived),
              onSelect: onEdit,
            },
            {
              label: item.archived ? 'Restore' : 'Archive',
              icon: item.archived ? ArchiveRestore : Archive,
              hidden: !can.archive,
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
