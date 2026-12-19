import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { birthdayCountdown, birthdayDate } from '../../../common/children/birthday';
import { CHILDREN_KEY } from '../../../common/children/queries';
import type { Child } from '../../../common/children/types';
import { errorMessage } from '../../../common/lib/errors';
import { queryClient } from '../../../common/lib/queryClient';
import { ChildEditor } from '../../../connect/children/components/ChildEditor';
import type { ChildValues } from '../../../connect/children/childForm';

const born = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** One child in the admin list. Editing and removing need "Edit children". */
export function AdminChildCard({ child, canEdit }: { child: Child; canEdit: boolean }) {
  const { request } = useAuth();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: CHILDREN_KEY });

  async function save(values: ChildValues) {
    await request(`children/admin/${child.id}`, 'PATCH', values);
    await refresh();
    toast.success(`${values.firstName}'s details were saved.`);
    setEditing(false);
  }

  async function remove() {
    if (!window.confirm(`Delete ${child.name} from every parent's profile? This can't be undone.`))
      return;
    setRemoving(true);
    try {
      await request(`children/admin/${child.id}`, 'DELETE');
      await refresh();
      toast.success(`${child.name} was deleted.`);
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not delete them.'));
      setRemoving(false);
    }
  }

  if (editing)
    return (
      <li className="child-card">
        <ChildEditor
          child={child}
          canShare={false}
          onSave={save}
          onCancel={() => setEditing(false)}
        />
      </li>
    );

  return (
    <li className="child-card">
      <div>
        <strong>{child.name}</strong>
        <p className="report-meta">
          Born {born(child.dateOfBirth)} · {child.age} years old ·{' '}
          {birthdayDate(child.nextBirthday.date)} ({birthdayCountdown(child)})
        </p>
        <p className="report-meta">
          Parents: {child.guardians.map((guardian) => guardian.name).join(', ') || 'none'}
        </p>
        {child.account && (
          <p className="report-meta">
            {child.account.status === 'joined'
              ? 'Has their own account, which holds their details'
              : 'Invited to their own account'}
          </p>
        )}
        {child.grownUp && <p className="report-meta">18 or over with no account of their own</p>}
      </div>
      {canEdit && (
        <div className="child-actions">
          {!child.account && (
            <button
              className="btn btn-small btn-ghost"
              type="button"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          )}
          <button
            className="btn btn-small btn-ghost"
            type="button"
            disabled={removing}
            onClick={() => {
              void remove();
            }}
          >
            {removing ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      )}
    </li>
  );
}
