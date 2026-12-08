import { useState, type ReactNode } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  type Table,
} from '@tanstack/react-table';
import { Pagination } from '../../components/Pagination';
import { PAGE_SIZE } from '../../components/pageSize';
import { Loading } from '../../components/Loading';
import { formatDateTime } from '../../lib/dates';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Ban,
  CalendarDays,
  Eye,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { RowActions } from '../../components/RowActions';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { firstNameField, lastNameField, optionalPhoneField } from '../../auth/formSchemas';
import { useConfirmation } from '../../components/useConfirmation';
import { Modal } from '../../components/Modal';
import type { Member, MemberPage } from '../types';
import { errorMessage } from '../../lib/errors';
import { useLoad } from '../../hooks/useLoad';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { queryClient } from '../../lib/queryClient';
import '../../groups/pages/AdminGroups.css';
import '../../admin/pages/AdminContent.css';

// Admins always see contact details.
type AdminMember = Omit<Member, 'email'> & {
  email: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  lastLogin: string | null;
};
type AdminPage = Omit<MemberPage, 'data'> & { data: AdminMember[] };
type Overview = {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  gender: { gender: string; _count: { _all: number } }[];
  ageBands: { ageBand: string; _count: { _all: number } }[];
};

type MemberFilters = { query: string; status: string; sort: string };
type SortOrder = { value: string; label: string; direction: 'ascending' | 'descending' };
const nameOrders: SortOrder[] = [
  { value: 'last-name', label: 'Last name A–Z', direction: 'ascending' },
  { value: 'name-desc', label: 'Last name Z–A', direction: 'descending' },
  { value: 'first-name', label: 'First name A–Z', direction: 'ascending' },
];
const loginOrders: SortOrder[] = [
  { value: 'recent-login', label: 'Most recent first', direction: 'descending' },
  { value: 'least-recent-login', label: 'Longest ago first', direction: 'ascending' },
];
const DEFAULT_SORT = 'last-name';
const sortDirection = (orders: SortOrder[], sort: string) =>
  orders.find((order) => order.value === sort)?.direction;

/** A column title that steps through its sort orders; after the last one the table goes back to the default order. */
function SortButton({
  title,
  orders,
  sort,
  onSort,
}: {
  title: string;
  orders: SortOrder[];
  sort: string;
  onSort: (next: string) => void;
}) {
  const index = orders.findIndex((order) => order.value === sort);
  const current = orders[index];
  const next =
    index === -1
      ? orders[0].value
      : (orders[index + 1]?.value ??
        (orders.some((order) => order.value === DEFAULT_SORT) ? orders[0].value : DEFAULT_SORT));
  const Icon = !current ? ArrowUpDown : current.direction === 'ascending' ? ArrowUp : ArrowDown;
  return (
    <button
      className="admin-sort"
      type="button"
      onClick={() => onSort(next)}
      aria-label={`${title}, ${current ? `sorted ${current.label}` : 'not sorted'}. Change the order.`}
    >
      {title}
      <Icon size={14} aria-hidden="true" />
      {current && <small className="admin-sort-order">{current.label}</small>}
    </button>
  );
}

const statusLabels: Record<AdminMember['status'], string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended',
};

function StatusBadge({ status }: { status: AdminMember['status'] }) {
  return (
    <span className={`admin-status admin-status-${status.toLowerCase()}`}>
      <span aria-hidden="true" className="admin-status-dot" />
      {statusLabels[status]}
    </span>
  );
}

/** Everyone with access can view a member; editing and suspending need their own permissions. */
type MemberTableProps = {
  members: AdminMember[];
  filters: MemberFilters;
  onFilters: (next: Partial<MemberFilters>) => void;
  fetching: boolean;
  /** Shown under the headers instead of "no matches" while loading or after an error. */
  notice: ReactNode;
  canEdit: boolean;
  canEditDates: boolean;
  canSuspend: boolean;
  canDelete: boolean;
  onChanged: () => void;
};

const cellLabels: Record<string, string> = {
  email: 'Email',
  phone: 'Phone',
  status: 'Status',
  lastLogin: 'Last login',
};

// Columns live outside the component so their headers and cells keep the same
// identity between renders: the search box keeps focus while someone types.
// What changes (the filters and row actions) reaches them through the table's meta.
type MemberTableMeta = {
  filters: MemberFilters;
  onFilters: (next: Partial<MemberFilters>) => void;
  actions: (member: AdminMember) => ReactNode;
};
type Context = { table: Table<AdminMember> };
const metaOf = (table: Table<AdminMember>) => table.options.meta as MemberTableMeta;

function MemberHeader({ table }: Context) {
  const { filters, onFilters } = metaOf(table);
  return (
    <>
      <SortButton
        title="Member"
        orders={nameOrders}
        sort={filters.sort}
        onSort={(sort) => onFilters({ sort })}
      />
      <input
        className="admin-column-filter"
        type="search"
        value={filters.query}
        onChange={(event) => onFilters({ query: event.target.value })}
        maxLength={100}
        placeholder="Name or email"
        aria-label="Search members by name or email"
      />
    </>
  );
}

function StatusHeader({ table }: Context) {
  const { filters, onFilters } = metaOf(table);
  return (
    <label className="admin-column-label">
      Status
      <select
        className="admin-column-filter"
        value={filters.status}
        onChange={(event) => onFilters({ status: event.target.value })}
      >
        <option value="">All</option>
        {Object.entries(statusLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

function LoginHeader({ table }: Context) {
  const { filters, onFilters } = metaOf(table);
  return (
    <SortButton
      title="Last login"
      orders={loginOrders}
      sort={filters.sort}
      onSort={(sort) => onFilters({ sort })}
    />
  );
}

const column = createColumnHelper<AdminMember>();
const columns = [
  column.accessor('name', { header: MemberHeader }),
  column.accessor('email', { header: 'Email' }),
  column.accessor('phone', { header: 'Phone', cell: (info) => info.getValue() ?? 'Not provided' }),
  column.accessor('status', {
    header: StatusHeader,
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  column.accessor('lastLogin', {
    header: LoginHeader,
    cell: (info) => {
      const value = info.getValue();
      return value ? formatDateTime(value) : 'Not available';
    },
  }),
  column.display({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row, table }) => metaOf(table).actions(row.original),
  }),
];

/** The member directory. Searching, filtering and sorting happen on the server; their controls sit in the column headers. */
function MemberTable({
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

export function OverviewDemographics({ gender, ageBands }: Pick<Overview, 'gender' | 'ageBands'>) {
  return (
    <section
      className="admin-panel admin-demographics-overview"
      aria-labelledby="community-demographics-heading"
    >
      <div className="admin-panel-heading">
        <div>
          <h2 id="community-demographics-heading">Community demographics</h2>
          <p>Age counts include every member who has added a date of birth.</p>
        </div>
      </div>
      <div className="admin-demographics-overview-grid">
        <section>
          <h3>Gender</h3>
          {gender.length ? (
            <ul>
              {gender.map((item) => (
                <li key={item.gender}>
                  <span>{item.gender.replaceAll('_', ' ')}</span>
                  <strong>{item._count._all}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p>No gender data available.</p>
          )}
        </section>
        <section>
          <h3>Age bands</h3>
          {ageBands.length ? (
            <ul>
              {ageBands.map((item) => (
                <li key={item.ageBand}>
                  <span>{item.ageBand.replaceAll('_', ' ')}</span>
                  <strong>{item._count._all}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p>No dates of birth added yet.</p>
          )}
        </section>
      </div>
    </section>
  );
}

export function LiveAdminDirectory() {
  const { user, loading, request } = useAuth();
  const [filters, setFilters] = useState<MemberFilters>({
    query: '',
    status: '',
    sort: DEFAULT_SORT,
  });
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(filters.query.trim(), 300);
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (search) params.set('search', search);
  if (filters.status) params.set('status', filters.status);
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort);
  // The last page stays on screen while the next loads, so the header controls keep focus.
  const members = useLoad(
    ['members', 'admin', params.toString()],
    () => request<AdminPage>(`members/admin?${params}`, 'GET'),
    'Could not load members.',
    { enabled: Boolean(user) && !loading, placeholderData: keepPreviousData },
  );
  const data = members.data;
  const changeFilters = (next: Partial<MemberFilters>) => {
    setPage(1);
    setFilters((current) => ({ ...current, ...next }));
  };
  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: ['members', 'admin'] });
  };
  const notice = members.error ? (
    <p className="admin-empty" role="alert">
      {members.error}{' '}
      <button className="admin-outline-button" type="button" onClick={members.reload}>
        Try again
      </button>
    </p>
  ) : !data ? (
    <Loading className="admin-empty">Loading member data…</Loading>
  ) : null;
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">COMMUNITY</p>
          <h1>Members</h1>
          <p>Find your church community.</p>
        </div>
      </div>
      <section className="admin-panel admin-members-panel">
        {loading ? (
          <Loading className="admin-empty">Checking your session…</Loading>
        ) : (
          user && (
            <>
              <p className="admin-members-count" role="status">
                {data ? `${data.total} ${data.total === 1 ? 'member' : 'members'} found` : ''}
              </p>
              <MemberTable
                members={data?.data ?? []}
                filters={filters}
                onFilters={changeFilters}
                fetching={members.query.isFetching}
                notice={notice}
                canEdit={hasAdminScope(user, 'member:edit') || hasAdminScope(user, 'member:manage')}
                canEditDates={hasAdminScope(user, 'member:dates:edit')}
                canSuspend={
                  hasAdminScope(user, 'member:suspend') || hasAdminScope(user, 'member:manage')
                }
                canDelete={hasAdminScope(user, 'member:delete')}
                onChanged={reload}
              />
              {data && (
                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  total={data.total}
                  label="Member pages"
                  onPage={setPage}
                />
              )}
            </>
          )
        )}
      </section>
    </div>
  );
}
