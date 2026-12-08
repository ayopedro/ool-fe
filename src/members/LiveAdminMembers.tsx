import { useEffect, useState } from 'react';
import { Pagination } from '../components/Pagination';
import { PAGE_SIZE } from '../components/pageSize';
import { Loading } from '../components/Loading';
import { formatDateTime } from '../lib/dates';
import { toast } from 'sonner';
import { Ban, CalendarDays, Eye, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { RowActions } from '../components/RowActions';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { firstNameField, lastNameField, optionalPhoneField } from '../auth/formSchemas';
import { useConfirmation } from '../components/Confirmation';
import { Modal } from '../components/Modal';
import type { Member, MemberPage } from './types';
import '../pages/AdminGroups.css';
import '../pages/AdminContent.css';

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

function useMemberData<T>(path: string) {
  const { user, loading, request } = useAuth();
  const userId = user?.id;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (loading || !userId) return;
    let active = true;
    // Hide the previous query while loading a different page or filter.
    // oxlint-disable-next-line react/set-state-in-effect
    setPending(true);
    setData(null);
    setError(null);
    request<T>(path, 'GET')
      .then((value) => {
        if (active) setData(value);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load members.');
      })
      .finally(() => {
        if (active) setPending(false);
      });
    return () => {
      active = false;
    };
  }, [loading, userId, request, path, attempt]);
  return {
    data,
    error,
    pending,
    loading,
    user,
    retry: () => setAttempt((value) => value + 1),
  };
}

function LoadState({ state }: { state: ReturnType<typeof useMemberData<unknown>> }) {
  if (state.loading) return <Loading>Checking your session…</Loading>;
  if (!state.user) return null;
  if (state.pending) return <Loading>Loading member data…</Loading>;
  if (state.error)
    return (
      <p role="alert">
        {state.error}{' '}
        <button className="admin-outline-button" type="button" onClick={state.retry}>
          Try again
        </button>
      </p>
    );
  return null;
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
function MemberRows({
  members,
  canEdit,
  canEditDates,
  canSuspend,
  canDelete,
  onChanged,
}: {
  members: AdminMember[];
  canEdit: boolean;
  canEditDates: boolean;
  canSuspend: boolean;
  canDelete: boolean;
  onChanged: () => void;
}) {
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
  const [originalDates, setOriginalDates] = useState({
    dateOfBirth: '',
    weddingDate: '',
  });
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
      const dates = await request<{
        dateOfBirth: string | null;
        weddingDate: string | null;
      }>(`members/admin/${encodeURIComponent(member.id)}/dates`, 'GET');
      setViewing(null);
      setEditingDates(member);
      setDateOfBirth(dates.dateOfBirth ?? '');
      setWeddingDate(dates.weddingDate ?? '');
      setOriginalDates({
        dateOfBirth: dates.dateOfBirth ?? '',
        weddingDate: dates.weddingDate ?? '',
      });
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not load member dates.');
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
      toast.error(failure instanceof Error ? failure.message : 'Could not save this member.');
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
      toast.error(failure instanceof Error ? failure.message : 'Could not save profile dates.');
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
      toast.error(failure instanceof Error ? failure.message : 'Could not delete this member.');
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
      toast.error(failure instanceof Error ? failure.message : 'Could not change suspension.');
    } finally {
      setBusy(false);
    }
  }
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
        <table className="admin-table admin-table-detailed">
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Last login</th>
              <th className="row-actions-cell">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <th scope="row">{member.name}</th>
                <td data-label="Email">{member.email}</td>
                <td data-label="Phone">{member.phone ?? 'Not provided'}</td>
                <td data-label="Status">
                  <StatusBadge status={member.status} />
                </td>
                <td data-label="Last login">
                  {member.lastLogin ? formatDateTime(member.lastLogin) : 'Not available'}
                </td>
                <td className="row-actions-cell">
                  <RowActions
                    label={member.name}
                    disabled={busy}
                    actions={[
                      {
                        label: 'View',
                        icon: Eye,
                        onSelect: () => setViewing(member),
                      },
                      {
                        label: 'Edit',
                        icon: Pencil,
                        hidden: !canEdit,
                        onSelect: () => edit(member),
                      },
                      {
                        label: 'Correct profile dates',
                        icon: CalendarDays,
                        hidden: !canEditDates,
                        onSelect: () => {
                          void editDates(member);
                        },
                      },
                      {
                        label:
                          member.status === 'SUSPENDED' ? 'Restore account' : 'Suspend account',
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!members.length && <p className="admin-empty">No members match these filters.</p>}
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
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('last-name');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  if (sort !== 'last-name') params.set('sort', sort);
  const state = useMemberData<AdminPage>(`members/admin?${params}`);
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
        <form
          className="admin-table-tools"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearch(query.trim());
          }}
        >
          <label>
            Search members
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={100}
              placeholder="Name or email"
            />
          </label>
          <label>
            Status
            <select
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </label>
          <label>
            Sort by
            <select
              value={sort}
              onChange={(event) => {
                setPage(1);
                setSort(event.target.value);
              }}
            >
              <option value="last-name">Last name (A–Z)</option>
              <option value="first-name">First name (A–Z)</option>
              <option value="name-desc">Last name (Z–A)</option>
              <option value="recent-login">Signed in most recently</option>
              <option value="least-recent-login">Not signed in for longest</option>
            </select>
          </label>
          <button className="admin-outline-button" type="submit">
            Search
          </button>
        </form>
        <LoadState state={state} />
        {state.data && (
          <>
            <p className="admin-members-count" role="status">
              {state.data.total} {state.data.total === 1 ? 'member' : 'members'} found
            </p>
            <MemberRows
              members={state.data.data}
              canEdit={
                hasAdminScope(state.user, 'member:edit') ||
                hasAdminScope(state.user, 'member:manage')
              }
              canEditDates={hasAdminScope(state.user, 'member:dates:edit')}
              canSuspend={
                hasAdminScope(state.user, 'member:suspend') ||
                hasAdminScope(state.user, 'member:manage')
              }
              canDelete={hasAdminScope(state.user, 'member:delete')}
              onChanged={state.retry}
            />
            <Pagination
              page={state.data.page}
              totalPages={state.data.totalPages}
              total={state.data.total}
              label="Member pages"
              onPage={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
