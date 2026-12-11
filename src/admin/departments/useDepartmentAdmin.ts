import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { useConfirmation } from '../../common/components/useConfirmation';
import { useContent } from '../../common/content/ContentContext';
import { errorMessage } from '../../common/lib/errors';
import { useAdminDepartments } from '../../common/departments/queries';
import type { Department } from '../../common/departments/types';

export function useDepartmentAdmin() {
  const { request } = useAuth();
  const { retryDirectory } = useContent();
  const confirm = useConfirmation();
  const [archived, setArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [selected, setSelected] = useState<Department | null>(null);
  const { data: departments, error, reload } = useAdminDepartments(archived);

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

  const showArchived = (value: boolean) => {
    setArchived(value);
    setSelected(null);
    setEditing(null);
  };

  return {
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
  };
}
