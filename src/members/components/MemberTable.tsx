import { columns, cellLabels } from '../memberColumns';
import type { MemberTableProps, MemberTableMeta } from '../memberTableMeta';
import { useState } from 'react';
import type { AdminMember, Member } from '../types';
import { useAuth } from '../../auth/useAuth';
import { useConfirmation } from '../../components/useConfirmation';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { firstNameField, lastNameField, optionalPhoneField } from '../../auth/formSchemas';
import { RowActions } from '../../components/RowActions';
import { Eye, Pencil, CalendarDays, RotateCcw, Ban, Trash2 } from 'lucide-react';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import { Modal } from '../../components/Modal';
import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import { formatDateTime } from '../../lib/dates';
import { sortDirection, nameOrders, loginOrders } from '../memberSort';

/** The member directory. Searching, filtering and sorting happen on the server; their controls sit in the column headers. */
export function MemberTable({
  members,
  filters,
  onFilters,
  fetching,
  notice,
  canEdit,
  canEditDates,
  canSuspend,
  canDelete,
  onChanged,
}: MemberTableProps) {
  const [viewing, setViewing] = useState<AdminMember | null>(null);
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [editing, setEditing] = useState<AdminMember | null>(null);
  const [editingDates, setEditingDates] = useState<AdminMember | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<Member['gender']>('UNSPECIFIED');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [originalDates, setOriginalDates] = useState({ dateOfBirth: '', weddingDate: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function edit(member: AdminMember) {
    setViewing(null);
    setEditing(member);
    setFirstName(member.firstName);
    setLastName(member.lastName);
    setPhone(member.phone ?? '');
    setGender(member.gender);
    setError(null);
  }
  async function editDates(member: AdminMember) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const dates = await request<{ dateOfBirth: string | null; weddingDate: string | null }>(
        `members/admin/${encodeURIComponent(member.id)}/dates`,
        'GET',
      );
      setViewing(null);
      setEditingDates(member);
      setDateOfBirth(dates.dateOfBirth ?? '');
      setWeddingDate(dates.weddingDate ?? '');
      setOriginalDates({
        dateOfBirth: dates.dateOfBirth ?? '',
        weddingDate: dates.weddingDate ?? '',
      });
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not load member dates.'));
    } finally {
      setBusy(false);
    }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || busy) return;
    const invalid = [
      firstNameField.safeParse(firstName),
      lastNameField.safeParse(lastName),
      optionalPhoneField.safeParse(phone),
    ].find((result) => !result.success);
    if (invalid && !invalid.success) {
      setError(invalid.error.issues[0]?.message ?? 'Check the member details.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await request(`members/admin/${encodeURIComponent(editing.id)}`, 'PATCH', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || null,
        gender,
      });
      setEditing(null);
      toast.success('Member saved.');
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save this member.'));
    } finally {
      setBusy(false);
    }
  }
  async function saveDates(event: React.FormEvent) {
    event.preventDefault();
    if (!editingDates || busy) return;
    setBusy(true);
    try {
      await request(`members/admin/${encodeURIComponent(editingDates.id)}/dates`, 'PATCH', {
        ...(dateOfBirth !== originalDates.dateOfBirth ? { dateOfBirth: dateOfBirth || null } : {}),
        ...(weddingDate !== originalDates.weddingDate ? { weddingDate: weddingDate || null } : {}),
      });
      setEditingDates(null);
      toast.success('Profile dates saved.');
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save profile dates.'));
    } finally {
      setBusy(false);
    }
  }
  async function remove(member: AdminMember) {
    if (
      busy ||
      !(await confirm({
        message: `Permanently delete ${member.name}'s account? Their details and memberships are removed and their posts stay as a deactivated account. This is destructive and cannot be undone.`,
        confirmLabel: 'Delete member',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`members/admin/${encodeURIComponent(member.id)}`, 'DELETE');
      toast.success('Member deleted.');
      setViewing(null);
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not delete this member.'));
    } finally {
      setBusy(false);
    }
  }
  async function suspend(member: AdminMember) {
    const isSuspended = member.status !== 'SUSPENDED';
    if (
      busy ||
      !(await confirm({
        message: `${isSuspended ? 'Suspend' : 'Restore'} ${member.name}'s account?`,
        confirmLabel: isSuspended ? 'Suspend account' : 'Restore account',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await request(`members/admin/${encodeURIComponent(member.id)}/suspension`, 'PATCH', {
        isSuspended,
      });
      toast.success(isSuspended ? 'Account suspended.' : 'Account restored.');
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not change suspension.'));
    } finally {
      setBusy(false);
    }
  }
  const actions = (member: AdminMember) => (
    <RowActions
      label={member.name}
      disabled={busy}
      actions={[
        { label: 'View', icon: Eye, onSelect: () => setViewing(member) },
        { label: 'Edit', icon: Pencil, hidden: !canEdit, onSelect: () => edit(member) },
        {
          label: 'Correct profile dates',
          icon: CalendarDays,
          hidden: !canEditDates,
          onSelect: () => {
            void editDates(member);
          },
        },
        {
          label: member.status === 'SUSPENDED' ? 'Restore account' : 'Suspend account',
          icon: member.status === 'SUSPENDED' ? RotateCcw : Ban,
          hidden: !canSuspend,
          onSelect: () => {
            void suspend(member);
          },
        },
        {
          label: 'Delete',
          icon: Trash2,
          danger: true,
          hidden: !canDelete,
          onSelect: () => {
            void remove(member);
          },
        },
      ]}
    />
  );
  // The server pages, filters and sorts, so the table only lays out the rows it is given.
  // TanStack Table v8 is not compatible with React Compiler, which is not enabled here.
  const meta: MemberTableMeta = { filters, onFilters, actions };
  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data: members,
    columns,
    meta,
    getRowId: (member) => member.id,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
  });

  return (
    <>
      {error && !editing && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {viewing && (
        <Modal
          open
          title={viewing.name}
          description={viewing.email}
          onClose={() => setViewing(null)}
          footer={
            <>
              <Link
                className="admin-outline-button"
                to={`/portal/people/${encodeURIComponent(viewing.id)}`}
              >
                Open member profile
              </Link>
              {canEditDates && (
                <button
                  className="btn btn-small"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void editDates(viewing);
                  }}
                >
                  <CalendarDays size={15} aria-hidden="true" />
                  Correct dates
                </button>
              )}
              {canEdit && (
                <button
                  className="btn btn-small"
                  type="button"
                  disabled={busy}
                  onClick={() => edit(viewing)}
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit
                </button>
              )}
            </>
          }
        >
          <dl className="admin-member-view">
            <div>
              <dt>First name</dt>
              <dd>{viewing.firstName}</dd>
            </div>
            <div>
              <dt>Last name</dt>
              <dd>{viewing.lastName}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{viewing.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{viewing.phone ?? 'Not provided'}</dd>
            </div>
            <div>
              <dt>Gender</dt>
              <dd>
                {viewing.gender === 'UNSPECIFIED'
                  ? 'Not specified'
                  : viewing.gender === 'FEMALE'
                    ? 'Female'
                    : 'Male'}
              </dd>
            </div>
            {viewing.ageBand && (
              <div>
                <dt>Age band</dt>
                <dd>{viewing.ageBand.replaceAll('_', ' ')}</dd>
              </div>
            )}
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={viewing.status} />
              </dd>
            </div>
            <div>
              <dt>Last signed in</dt>
              <dd>{viewing.lastLogin ? formatDateTime(viewing.lastLogin) : 'Never'}</dd>
            </div>
          </dl>
        </Modal>
      )}
      {editing && (
        <Modal
          open
          title={`Edit ${editing.name}`}
          description={editing.email}
          onClose={() => {
            if (!busy) setEditing(null);
          }}
          footer={
            <>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                disabled={busy}
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-small"
                type="submit"
                form="admin-member-form"
                disabled={busy}
              >
                {busy ? 'Saving…' : 'Save member'}
              </button>
            </>
          }
        >
          <form
            id="admin-member-form"
            className="cms-editor admin-modal-form"
            onSubmit={(event) => {
              void save(event);
            }}
          >
            <label>
              First name
              <input
                value={firstName}
                required
                maxLength={100}
                onChange={(event) => setFirstName(event.target.value)}
                autoFocus
              />
            </label>
            <label>
              Last name
              <input
                value={lastName}
                required
                maxLength={100}
                onChange={(event) => setLastName(event.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                value={phone}
                type="tel"
                maxLength={40}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Not provided"
              />
            </label>
            <label>
              Gender
              <select
                value={gender}
                onChange={(event) => setGender(event.target.value as Member['gender'])}
              >
                <option value="UNSPECIFIED">Not specified</option>
                <option value="FEMALE">Female</option>
                <option value="MALE">Male</option>
              </select>
            </label>
            <p className="admin-member-modal-status">
              Account status <StatusBadge status={editing.status} />
            </p>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
          </form>
        </Modal>
      )}
      {editingDates && (
        <Modal
          open
          title={`Correct dates for ${editingDates.name}`}
          description="Only change these dates when a correction is needed."
          onClose={() => {
            if (!busy) setEditingDates(null);
          }}
          footer={
            <>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                disabled={busy}
                onClick={() => setEditingDates(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-small"
                type="submit"
                form="admin-member-dates-form"
                disabled={busy}
              >
                {busy ? 'Saving…' : 'Save dates'}
              </button>
            </>
          }
        >
          <form
            id="admin-member-dates-form"
            className="cms-editor admin-modal-form"
            onSubmit={(event) => {
              void saveDates(event);
            }}
          >
            <label>
              Date of birth
              <input
                type="date"
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
              />
            </label>
            <label>
              Wedding date
              <input
                type="date"
                value={weddingDate}
                onChange={(event) => setWeddingDate(event.target.value)}
              />
            </label>
          </form>
        </Modal>
      )}
      <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Member directory">
        <table className="admin-table admin-table-detailed" aria-busy={fetching}>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    className={
                      header.column.id === 'actions'
                        ? 'row-actions-cell'
                        : ['name', 'status', 'lastLogin'].includes(header.column.id)
                          ? 'admin-column-control'
                          : undefined
                    }
                    aria-sort={
                      header.column.id === 'name'
                        ? sortDirection(nameOrders, filters.sort)
                        : header.column.id === 'lastLogin'
                          ? sortDirection(loginOrders, filters.sort)
                          : undefined
                    }
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) =>
                  cell.column.id === 'name' ? (
                    <th key={cell.id} scope="row">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </th>
                  ) : (
                    <td
                      key={cell.id}
                      className={cell.column.id === 'actions' ? 'row-actions-cell' : undefined}
                      data-label={cellLabels[cell.column.id]}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {notice ??
          (!members.length && <p className="admin-empty">No members match these filters.</p>)}
      </div>
    </>
  );
}
