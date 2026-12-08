import { useAuth } from '../../auth/useAuth';
import { useContent } from '../../content/ContentContext';
import { useConfirmation } from '../../components/useConfirmation';
import { useState } from 'react';
import type { Department } from '../types';
import { useLoad } from '../../hooks/useLoad';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { Link } from 'react-router-dom';
import { Plus, Users, Pencil, ArchiveRestore, Archive, Trash2 } from 'lucide-react';
import { DepartmentCreateModal } from './DepartmentCreateModal';
import { Loading } from '../../components/Loading';
import { RequestBadge } from '../../groups/components/RequestBadge';
import { RowActions } from '../../components/RowActions';
import { Modal } from '../../components/Modal';
import { DepartmentEditor } from './DepartmentEditor';
import { DepartmentMembers } from './DepartmentMembers';

export function DepartmentManager({
  canCreate,
  canView,
  canEdit,
  canArchive,
  canDelete,
  canManageMembers,
}: {
  canCreate: boolean;
  canView: boolean;
  canEdit: boolean;
  canArchive: boolean;
  canDelete: boolean;
  canManageMembers: boolean;
}) {
  const { request } = useAuth();
  const { retryDirectory } = useContent();
  const confirm = useConfirmation();
  const [archived, setArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [selected, setSelected] = useState<Department | null>(null);
  const {
    data: departments,
    error,
    reload,
  } = useLoad(
    ['departments', 'admin', { archived }],
    () => request<Department[]>(archived ? 'departments?archived=true' : 'departments'),
    'Could not load departments.',
  );

  async function toggleArchive(item: Department) {
    if (
      busy ||
      !(await confirm({
        message: `${item.archived ? 'Restore' : 'Archive'} ${item.name}?`,
        confirmLabel: item.archived ? 'Restore department' : 'Archive department',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(
        `departments/${encodeURIComponent(item.id)}/${item.archived ? 'restore' : 'archive'}`,
        'PUT',
      );
      toast.success(item.archived ? 'Department restored.' : 'Department archived.');
      reload();
      setSelected(null);
      retryDirectory('departments');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not update the department.'));
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: Department) {
    if (
      busy ||
      !(await confirm({
        message: `Permanently delete ${item.name}? Its posts, members, requests and rotas will be removed. This cannot be undone.`,
        confirmLabel: 'Delete department',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`departments/${encodeURIComponent(item.id)}`, 'DELETE');
      toast.success('Department deleted.');
      reload();
      setSelected(null);
      setEditing(null);
      retryDirectory('departments');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not delete the department.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-groups">
      <div className="admin-toolbar">
        {canView ? (
          <label className="admin-switch">
            <input
              type="checkbox"
              checked={archived}
              onChange={(event) => {
                setArchived(event.target.checked);
                setSelected(null);
                setEditing(null);
              }}
            />{' '}
            Show archived departments
          </label>
        ) : (
          <span />
        )}
        <Link className="admin-outline-button" to="/departments">
          View public directory
        </Link>
        {canCreate && (
          <button className="btn btn-small" type="button" onClick={() => setCreating(true)}>
            <Plus size={16} aria-hidden="true" />
            Create department
          </button>
        )}
      </div>
      {creating && (
        <DepartmentCreateModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            reload();
          }}
        />
      )}
      {error && (
        <p role="alert">
          {error}{' '}
          <button type="button" onClick={reload}>
            Try again
          </button>
        </p>
      )}
      {!departments && !error && <Loading>Loading departments…</Loading>}
      {departments?.length === 0 && (
        <div className="admin-empty-state">
          <h2>{archived ? 'No archived departments' : 'No departments yet'}</h2>
          <p>
            {archived
              ? 'Archived departments will appear here.'
              : 'Create a department to organise teams and their members.'}
          </p>
        </div>
      )}
      {departments && (
        <div className="cms-list">
          {departments.map((item) => (
            <article className="cms-row" key={item.id}>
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
                    hidden: !(canManageMembers && !item.archived),
                    onSelect: () => setSelected(item),
                  },
                  {
                    label: 'Edit',
                    icon: Pencil,
                    hidden: !(canEdit && !item.archived),
                    onSelect: () => setEditing(item),
                  },
                  {
                    label: item.archived ? 'Restore' : 'Archive',
                    icon: item.archived ? ArchiveRestore : Archive,
                    hidden: !canArchive,
                    onSelect: () => {
                      void toggleArchive(item);
                    },
                  },
                  {
                    label: 'Delete',
                    icon: Trash2,
                    danger: true,
                    hidden: !canDelete,
                    onSelect: () => {
                      void remove(item);
                    },
                  },
                ]}
              />
            </article>
          ))}
        </div>
      )}
      {editing && (
        <Modal open size="large" title={`Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <DepartmentEditor
            key={editing.id}
            department={editing}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
              retryDirectory('departments');
            }}
          />
        </Modal>
      )}
      {selected && (
        <Modal
          open
          size="large"
          title={`Members of ${selected.name}`}
          description="Approve join requests, add active members, or remove existing ones."
          onClose={() => {
            setSelected(null);
            reload();
          }}
        >
          <DepartmentMembers key={selected.id} department={selected} />
        </Modal>
      )}
    </div>
  );
}
