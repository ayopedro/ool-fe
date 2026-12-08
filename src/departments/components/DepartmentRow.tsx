import { Archive, ArchiveRestore, Pencil, Trash2, Users } from 'lucide-react';
import { RowActions } from '../../components/RowActions';
import { RequestBadge } from '../../groups/components/RequestBadge';
import type { Department } from '../types';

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
    <article className="cms-row">
      <div className="cms-row-main">
        <h2>
          {item.name}
          {!item.isPublic && <span className="admin-status">Internal</span>}
          {item.archived && <span className="admin-status">Archived</span>}
          <RequestBadge count={item.pendingRequests} />
        </h2>
        <p>{item.tagline}</p>
      </div>
      <RowActions
        label={item.name}
        disabled={busy}
        actions={[
          {
            label: 'Manage members',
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
    </article>
  );
}
