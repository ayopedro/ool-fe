import { useEffect, useState } from 'react';
import { ImageUpload } from '../components/ImageUpload';
import { PAGE_SIZE } from '../components/pageSize';
import { Loading } from '../components/Loading';
import { DepartmentRequests } from '../departments/DepartmentRequests';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  Pencil,
  Plus,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { RowActions } from '../components/RowActions';
import { RequestBadge } from '../components/RequestBadge';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { useConfirmation } from '../components/Confirmation';
import { useContent } from '../content/ContentContext';
import { departmentSchema } from '../departments/create';
import './AdminContent.css';
import './Newsletter.css';
import './AdminGroups.css';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Modal } from '../components/Modal';
import {
  RosterButton,
  RosterList,
  RosterPager,
  RosterSearch,
  RosterSection,
} from '../components/MemberRoster';
import { DepartmentCreateModal } from '../components/DepartmentCreateModal';

export function AdminDepartments() {
  const { user, loading } = useAuth();
  const canCreate = hasAdminScope(user, 'departments:create');
  const canView = hasAdminScope(user, 'departments:view');
  const canEdit = hasAdminScope(user, 'departments:edit');
  const canArchive = hasAdminScope(user, 'departments:archive');
  const canDelete = hasAdminScope(user, 'departments:delete');
  const canManageMembers = hasAdminScope(user, 'departments:manage-members');
  const allowed = canCreate || canView || canEdit || canArchive || canDelete || canManageMembers;
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
        title="Departments"
        description="Manage departments, their leaders and their members."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {!loading && !allowed && (
        <p className="newsletter-feedback">A department management permission is required.</p>
      )}
      {!loading && allowed && user && (
        <DepartmentManager
          key={user.id}
          canCreate={canCreate}
          canView={canView}
          canEdit={canEdit}
          canArchive={canArchive}
          canDelete={canDelete}
          canManageMembers={canManageMembers}
        />
      )}
    </div>
  );
}

type Department = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  leaderName: string;
  leaderMemberId: string | null;
  activities: string[];
  image: string | null;
  hue: string | null;
  isPublic: boolean;
  archived: boolean;
  pendingRequests?: number;
};
type DepartmentMember = { id: string; firstName: string; lastName: string };

function DepartmentManager({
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
  const [departments, setDepartments] = useState<Department[] | null>(null);
  const [archived, setArchived] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [selected, setSelected] = useState<Department | null>(null);
  useEffect(() => {
    let active = true;
    request<Department[]>(archived ? 'departments?archived=true' : 'departments')
      .then((items) => {
        if (active) {
          setDepartments(items);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load departments.');
      });
    return () => {
      active = false;
    };
  }, [request, archived, attempt]);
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
    setError(null);
    try {
      await request(
        `departments/${encodeURIComponent(item.id)}/${item.archived ? 'restore' : 'archive'}`,
        'PUT',
      );
      toast.success(item.archived ? 'Department restored.' : 'Department archived.');
      setAttempt((n) => n + 1);
      setSelected(null);
      retryDirectory('departments');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not update the department.');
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
    setError(null);
    try {
      await request(`departments/${encodeURIComponent(item.id)}`, 'DELETE');
      toast.success('Department deleted.');
      setAttempt((n) => n + 1);
      setSelected(null);
      setEditing(null);
      retryDirectory('departments');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not delete the department.');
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
                setDepartments(null);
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
            setAttempt((n) => n + 1);
          }}
        />
      )}
      {error && (
        <p role="alert">
          {error}{' '}
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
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
              setAttempt((n) => n + 1);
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
            setAttempt((n) => n + 1);
          }}
        >
          <DepartmentMembers key={selected.id} department={selected} />
        </Modal>
      )}
    </div>
  );
}

function DepartmentEditor({
  department,
  onClose,
  onSaved,
}: {
  department: Department;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { request } = useAuth();
  const [values, setValues] = useState({
    slug: department.slug,
    name: department.name,
    tagline: department.tagline,
    description: department.description,
    activities: department.activities.join('\n'),
    image: department.image ?? '',
    hue: department.hue ?? '',
    isPublic: department.isPublic,
  });
  // Only members can lead: the choice is from the department's own members.
  const [members, setMembers] = useState<DepartmentMember[] | null>(null);
  const [membersFailed, setMembersFailed] = useState(false);
  const [leaderId, setLeaderId] = useState(department.leaderMemberId ?? '');
  // Only send the leader when it changed, so other edits never clear a name-only leader.
  const leaderChanged = leaderId !== (department.leaderMemberId ?? '');
  useEffect(() => {
    let active = true;
    request<{ members: DepartmentMember[] }>(`departments/${encodeURIComponent(department.id)}`)
      .then((data) => {
        if (active) setMembers(data.members);
      })
      .catch(() => {
        if (active) setMembersFailed(true);
      });
    return () => {
      active = false;
    };
  }, [request, department.id]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const parsed = departmentSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the department details.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await request(`departments/${encodeURIComponent(department.id)}`, 'PATCH', {
        ...parsed.data,
        ...(leaderChanged ? { leaderMemberId: leaderId || null } : {}),
        activities: parsed.data.activities
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        image: parsed.data.image || null,
        hue: parsed.data.hue || null,
      });
      toast.success('Department saved.');
      onSaved();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not save the department.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="cms-editor newsletter-form admin-modal-form"
      onSubmit={(event) => {
        void save(event);
      }}
    >
      {(['name', 'slug', 'tagline', 'hue'] as const).map((field) => (
        <label key={field}>
          {{ name: 'Name', slug: 'Slug', tagline: 'Tagline', hue: 'Hue' }[field]}
          <input
            value={values[field]}
            required={['name', 'slug', 'tagline'].includes(field)}
            onChange={(event) => setValues({ ...values, [field]: event.target.value })}
          />
        </label>
      ))}
      <ImageUpload
        label="Banner picture (optional)"
        folder="departments"
        value={values.image}
        disabled={busy}
        hint="Shown on the department’s card and page. Without one, the hue is used."
        onChange={(url) => setValues((current) => ({ ...current, image: url }))}
      />
      <div className="dept-leader-field">
        <label className="dept-leader-label" htmlFor={`leader-${department.id}`}>
          Leader
        </label>
        <select
          id={`leader-${department.id}`}
          value={leaderId}
          disabled={busy || !members}
          aria-describedby={`leader-hint-${department.id}`}
          onChange={(event) => setLeaderId(event.target.value)}
        >
          <option value="">
            {!department.leaderMemberId && department.leaderName
              ? `“${department.leaderName}” (not linked to a member)`
              : 'No leader'}
          </option>
          {department.leaderMemberId &&
            !members?.some((member) => member.id === department.leaderMemberId) && (
              <option value={department.leaderMemberId}>
                {department.leaderName || 'Current leader'}
              </option>
            )}
          {members?.map((member) => (
            <option key={member.id} value={member.id}>
              {member.firstName} {member.lastName}
            </option>
          ))}
        </select>
        <small id={`leader-hint-${department.id}`} className="dept-leader-hint">
          {membersFailed
            ? 'Members couldn’t be loaded, so the leader can’t be changed right now.'
            : members?.length === 0
              ? 'Add members to the department first, under Manage members; then choose one of them to lead it.'
              : 'Only members of the department can lead it. To choose someone else, add them under Manage members first. The leader can moderate its wall, add events, plan the rota and approve requests.'}
        </small>
      </div>
      <label>
        Description
        <textarea
          required
          value={values.description}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
        />
      </label>
      <label>
        Activities (one per line)
        <textarea
          value={values.activities}
          onChange={(event) => setValues({ ...values, activities: event.target.value })}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="cms-actions">
        <button className="btn btn-small" disabled={busy}>
          Save department
        </button>
        <button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function DepartmentMembers({ department }: { department: Department }) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [members, setMembers] = useState<DepartmentMember[] | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ id: string; name: string }[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState<string | null>(null);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    request<{ members: DepartmentMember[] }>(`departments/${encodeURIComponent(department.id)}`)
      .then((data) => {
        if (active) {
          setMembers(data.members);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load members.');
      });
    return () => {
      active = false;
    };
  }, [request, department.id, attempt]);
  useEffect(() => {
    if (search === null) return;
    let active = true;
    request<{ data: { id: string; name: string }[]; totalPages: number }>(
      `members?${new URLSearchParams({ search, page: String(page), pageSize: String(PAGE_SIZE) })}`,
    )
      .then((data) => {
        if (active) {
          setResults(data.data);
          setTotalPages(data.totalPages);
          setSearchError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setSearchError(failure instanceof Error ? failure.message : 'Could not search members.');
      });
    return () => {
      active = false;
    };
  }, [request, search, page, searchAttempt]);
  async function change(memberId: string, adding: boolean, name: string) {
    if (
      busy ||
      (!adding &&
        !(await confirm({
          message: `Remove ${name} from ${department.name}?`,
          confirmLabel: 'Remove member',
        })))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await request(
        `departments/${encodeURIComponent(department.id)}/members/${encodeURIComponent(memberId)}`,
        adding ? 'PUT' : 'DELETE',
      );
      toast.success(adding ? 'Member added.' : 'Member removed.');
      setAttempt((n) => n + 1);
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not update membership.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-group-members">
      {error && (
        <p className="roster-status" role="alert">
          {error}
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Reload members
          </button>
        </p>
      )}
      <DepartmentRequests
        departmentId={department.id}
        onResolved={() => setAttempt((n) => n + 1)}
      />
      <RosterSection title="Members" count={members?.length}>
        {!members && !error ? (
          <Loading className="roster-status">Loading members…</Loading>
        ) : (
          members && (
            <RosterList
              label="Department members"
              empty="No members yet. Search below to add people."
              people={members.map((member) => ({
                id: member.id,
                name: `${member.firstName} ${member.lastName}`,
              }))}
              actions={(person) => (
                <RosterButton
                  label={`Remove ${person.name}`}
                  tone="danger"
                  disabled={busy}
                  onClick={() => {
                    void change(person.id, false, person.name);
                  }}
                >
                  <UserMinus size={17} aria-hidden="true" />
                </RosterButton>
              )}
            />
          )
        )}
      </RosterSection>
      <RosterSection title="Add a member">
        <RosterSearch
          label="Search active members"
          value={query}
          onChange={setQuery}
          onSubmit={() => {
            setResults(null);
            setSearchError(null);
            setPage(1);
            setSearch(query.trim());
            setSearchAttempt((n) => n + 1);
          }}
        />
        {searchError && (
          <p className="roster-status" role="alert">
            {searchError}
            <button
              type="button"
              onClick={() => {
                setSearchError(null);
                setSearchAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
          </p>
        )}
        {search !== null && !results && !searchError && (
          <Loading className="roster-status">Searching…</Loading>
        )}
        {results && (
          <>
            <RosterList
              label="Member search results"
              empty="No members found."
              people={results.map((member) => ({
                id: member.id,
                name: member.name,
                note: members?.some((item) => item.id === member.id)
                  ? 'Already a member'
                  : undefined,
              }))}
              actions={(person) => {
                const isMember = Boolean(members?.some((item) => item.id === person.id));
                return (
                  <RosterButton
                    label={isMember ? `${person.name} is already a member` : `Add ${person.name}`}
                    tone="add"
                    disabled={busy || isMember}
                    onClick={() => {
                      void change(person.id, true, person.name);
                    }}
                  >
                    <UserPlus size={17} aria-hidden="true" />
                  </RosterButton>
                );
              }}
            />
            <RosterPager
              page={page}
              totalPages={totalPages}
              onPage={(next) => {
                setResults(null);
                setPage(next);
              }}
            />
          </>
        )}
      </RosterSection>
    </div>
  );
}
