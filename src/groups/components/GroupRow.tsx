import { Archive, CalendarDays, Pencil, Trash2, Users } from 'lucide-react';
import { RowActions } from '../../components/RowActions';
import type { Group } from '../api/groups';
import { RequestBadge } from './RequestBadge';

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
  return (
    <article className="cms-row">
      <div className="cms-row-main">
        <h2>
          {group.name}
          {group.isPrivate ? ' (Private)' : ''}
          <RequestBadge count={group.pendingRequests} />
        </h2>
        <p>{group.tagline}</p>
      </div>
      <RowActions
        label={group.name}
        disabled={busy}
        actions={[
          {
            label: 'Manage members',
            icon: Users,
            hidden: !(can.readMembers || can.writeMembers),
            onSelect: onMembers,
          },
          {
            label: 'Events & rota',
            icon: CalendarDays,
            hidden: !can.readMembers,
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
    </article>
  );
}
