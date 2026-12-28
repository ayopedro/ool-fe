import { useConfirmation } from '../../../common/components/useConfirmation';
import { useContent } from '../../../common/content/ContentContext';
import { type Group, archiveGroup, deleteGroup } from '../../../common/groups/api/groups';
import { useState } from 'react';
import { toast } from 'sonner';
import { message } from '../groupForm';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Modal } from '../../../common/components/Modal';
import { GroupEditor } from './GroupEditor';
import { Loading } from '../../../common/components/Loading';
import { GroupMembers } from './GroupMembers';
import { GroupTable } from './GroupTable';
import { useAdminGroups } from '../../../common/groups/queries';
import { EmptyState } from '../../../common/components/StateMessage';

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
  const { data: groups, error, reload, setData: setGroups } = useAdminGroups();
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
        <EmptyState title="No groups yet">
          Create a public or private group to get started.
        </EmptyState>
      )}
      {groups && groups.length > 0 && (
        <GroupTable
          groups={groups}
          busy={busy}
          can={can}
          setSelected={setSelected}
          setEditing={setEditing}
          archive={archive}
          remove={remove}
        />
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
