import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { Modal } from '../../../common/components/Modal';
import { useDepartmentAdmin } from '../useDepartmentAdmin';
import { DepartmentCreateModal } from './DepartmentCreateModal';
import { DepartmentEditor } from './DepartmentEditor';
import { DepartmentMembers } from './DepartmentMembers';
import { DepartmentRow } from './DepartmentRow';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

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
  const {
    archived,
    showArchived,
    busy,
    creating,
    setCreating,
    editing,
    setEditing,
    selected,
    setSelected,
    departments,
    error,
    reload,
    retryDirectory,
    toggleArchive,
    remove,
  } = useDepartmentAdmin();
  // A join request notification opens the department's members and requests (?members=id).
  const [params, setParams] = useSearchParams();
  const wanted = params.get('members');
  useEffect(() => {
    if (!wanted || !canManageMembers || !departments) return;
    const match = departments.find((item) => item.id === wanted || item.slug === wanted);
    if (match) setSelected(match);
    setParams(
      (current) => {
        current.delete('members');
        return current;
      },
      { replace: true },
    );
  }, [wanted, canManageMembers, departments, setSelected, setParams]);
  const can = {
    manageMembers: canManageMembers,
    edit: canEdit,
    archive: canArchive,
    delete: canDelete,
  };

  return (
    <div className="admin-groups">
      <div className="admin-toolbar">
        {canView ? (
          <label className="admin-switch">
            <input
              type="checkbox"
              checked={archived}
              onChange={(event) => showArchived(event.target.checked)}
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
        <ErrorState size="inline" onRetry={reload}>
          {error}
        </ErrorState>
      )}
      {!departments && !error && <Loading>Loading departments…</Loading>}
      {departments?.length === 0 && (
        <EmptyState title={archived ? 'No archived departments' : 'No departments yet'}>
          {archived
            ? 'Archived departments will appear here.'
            : 'Create a department to organise teams and their members.'}
        </EmptyState>
      )}
      {departments && departments.length > 0 && (
        <div
          className="admin-panel admin-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Departments"
        >
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Department</th>
                <th scope="col">Visibility</th>
                <th scope="col">Leader</th>
                <th scope="col" className="table-actions-cell">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {departments.map((item) => (
                <DepartmentRow
                  key={item.id}
                  item={item}
                  busy={busy}
                  can={can}
                  onMembers={() => setSelected(item)}
                  onEdit={() => setEditing(item)}
                  onArchive={() => {
                    void toggleArchive(item);
                  }}
                  onDelete={() => {
                    void remove(item);
                  }}
                />
              ))}
            </tbody>
          </table>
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
