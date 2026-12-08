import { useConfirmation } from '../../components/useConfirmation';
import { useContent } from '../../content/ContentContext';
import { useLoad } from '../../hooks/useLoad';
import { listGroups, type Group, archiveGroup, deleteGroup } from '../api/groups';
import { useState } from 'react';
import { toast } from 'sonner';
import { message } from '../groupForm';
import { Link } from 'react-router-dom';
import { Plus, Users, CalendarDays, Pencil, Archive, Trash2 } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { GroupEditor } from './GroupEditor';
import { Loading } from '../../components/Loading';
import { RequestBadge } from './RequestBadge';
import { RowActions } from '../../components/RowActions';
import { GroupMembers } from './GroupMembers';

export function GroupManager({
  canWrite,
  canDelete,
  canReadMembers,
  canWriteMembers,
}: {
  canWrite: boolean;
  canDelete: boolean;
  canReadMembers: boolean;
  canWriteMembers: boolean;
}) {
  const confirm = useConfirmation();
  const { retryDirectory } = useContent();
  const {
    data: groups,
    error,
    reload,
    setData: setGroups,
  } = useLoad(['groups', 'admin'], listGroups, 'Could not load groups.');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Group | 'new' | null>(null);
  const [selected, setSelected] = useState<Group | null>(null);

  async function archive(group: Group) {
    if (
      busy ||
      !(await confirm({
        message: `Archive “${group.name}”? It will no longer appear in the directory.`,
        confirmLabel: 'Archive group',
      }))
    )
      return;
    setBusy(true);
    try {
      await archiveGroup(group.id);
      setGroups((previous) => previous?.filter((item) => item.id !== group.id));
      if (selected?.id === group.id) setSelected(null);
      if (editing !== 'new' && editing?.id === group.id) setEditing(null);
      toast.success('Group archived.');
      retryDirectory('groups');
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }

  async function remove(group: Group) {
    if (
      busy ||
      !(await confirm({
        message: `Permanently delete “${group.name}”? Its posts, members, requests and rotas will be removed. This cannot be undone.`,
        confirmLabel: 'Delete group',
      }))
    )
      return;
    setBusy(true);
    try {
      await deleteGroup(group.id);
      setGroups((previous) => previous?.filter((item) => item.id !== group.id));
      if (selected?.id === group.id) setSelected(null);
      if (editing !== 'new' && editing?.id === group.id) setEditing(null);
      toast.success('Group deleted.');
      retryDirectory('groups');
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-groups">
      <div className="admin-toolbar">
        <p className="admin-toolbar-count">
          {groups ? `${groups.length} group${groups.length === 1 ? '' : 's'}` : ''}
        </p>
        <Link className="admin-outline-button" to="/groups">
          View public directory
        </Link>
        {canWrite && (
          <button
            className="btn btn-small"
            type="button"
            disabled={busy}
            onClick={() => setEditing('new')}
          >
            <Plus size={16} aria-hidden="true" />
            Create group
          </button>
        )}
      </div>
      {error && (
        <div role="alert">
          <p className="error">{error}</p>
          <button className="newsletter-text-button" type="button" onClick={reload}>
            Reload groups
          </button>
        </div>
      )}
      {editing && (
        <Modal
          open
          size="large"
          title={editing === 'new' ? 'Create group' : `Edit ${editing.name}`}
          description="Public groups appear in the church groups directory; private groups are visible to their members."
          onClose={() => setEditing(null)}
        >
          <GroupEditor
            key={editing === 'new' ? 'new' : editing.id}
            group={editing === 'new' ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={(saved) => {
              setGroups((previous) =>
                [...(previous ?? []).filter((item) => item.id !== saved.id), saved].sort((a, b) =>
                  a.name.localeCompare(b.name),
                ),
              );
              if (selected?.id === saved.id) setSelected(saved);
              setEditing(null);
              toast.success('Group saved.');
              retryDirectory('groups');
            }}
          />
        </Modal>
      )}
      {!groups && !error && <Loading>Loading groups…</Loading>}
      {groups?.length === 0 && (
        <div className="admin-empty-state">
          <h2>No groups yet</h2>
          <p>Create a public or private group to get started.</p>
        </div>
      )}
      {groups && groups.length > 0 && (
        <div className="cms-list">
          {groups.map((group) => (
            <article className="cms-row" key={group.id}>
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
                    hidden: !(canReadMembers || canWriteMembers),
                    onSelect: () => setSelected(group),
                  },
                  {
                    label: 'Events & rota',
                    icon: CalendarDays,
                    hidden: !canReadMembers,
                    to: `/portal/groups/${encodeURIComponent(group.slug ?? group.id)}`,
                  },
                  {
                    label: 'Edit',
                    icon: Pencil,
                    hidden: !canWrite,
                    onSelect: () => setEditing(group),
                  },
                  {
                    label: 'Archive',
                    icon: Archive,
                    hidden: !canWrite,
                    onSelect: () => {
                      void archive(group);
                    },
                  },
                  {
                    label: 'Delete',
                    icon: Trash2,
                    danger: true,
                    hidden: !canDelete,
                    onSelect: () => {
                      void remove(group);
                    },
                  },
                ]}
              />
            </article>
          ))}
        </div>
      )}
      {selected && (
        <Modal
          open
          size="large"
          title={`Members of ${selected.name}`}
          description="Review join requests and add or remove members."
          onClose={() => {
            setSelected(null);
            reload();
          }}
        >
          <GroupMembers
            key={selected.id}
            group={selected}
            canRead={canReadMembers}
            canWrite={canWriteMembers}
          />
        </Modal>
      )}
    </div>
  );
}
