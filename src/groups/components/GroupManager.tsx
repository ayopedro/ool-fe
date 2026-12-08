import { useConfirmation } from '../../components/useConfirmation';
import { useContent } from '../../content/ContentContext';
import { useLoad } from '../../hooks/useLoad';
import { listGroups, type Group, archiveGroup, deleteGroup } from '../api/groups';
import { useState } from 'react';
import { toast } from 'sonner';
import { message } from '../groupForm';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { GroupEditor } from './GroupEditor';
import { Loading } from '../../components/Loading';
import { GroupMembers } from './GroupMembers';
import { GroupRow } from './GroupRow';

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

  const can = {
    readMembers: canReadMembers,
    writeMembers: canWriteMembers,
    write: canWrite,
    delete: canDelete,
  };

  /** Archive or delete a group after confirming, then take it off the list. */
  async function drop(
    group: Group,
    question: { message: string; confirmLabel: string },
    action: (id: string) => Promise<unknown>,
    done: string,
  ) {
    if (busy || !(await confirm(question))) return;
    setBusy(true);
    try {
      await action(group.id);
      setGroups((previous) => previous?.filter((item) => item.id !== group.id));
      if (selected?.id === group.id) setSelected(null);
      if (editing !== 'new' && editing?.id === group.id) setEditing(null);
      toast.success(done);
      retryDirectory('groups');
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }

  const archive = (group: Group) =>
    drop(
      group,
      {
        message: `Archive “${group.name}”? It will no longer appear in the directory.`,
        confirmLabel: 'Archive group',
      },
      archiveGroup,
      'Group archived.',
    );
  const remove = (group: Group) =>
    drop(
      group,
      {
        message: `Permanently delete “${group.name}”? Its posts, members, requests and rotas will be removed. This cannot be undone.`,
        confirmLabel: 'Delete group',
      },
      deleteGroup,
      'Group deleted.',
    );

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
            <GroupRow
              key={group.id}
              group={group}
              busy={busy}
              can={can}
              onMembers={() => setSelected(group)}
              onEdit={() => setEditing(group)}
              onArchive={() => {
                void archive(group);
              }}
              onDelete={() => {
                void remove(group);
              }}
            />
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
