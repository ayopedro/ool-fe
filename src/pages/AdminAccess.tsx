import { useEffect, useMemo, useState } from 'react';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import {
  Eye,
  Check,
  HandHeart,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User,
  UserCog,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { useConfirmation } from '../components/Confirmation';
import { Modal } from '../components/Modal';
import { AccessAccountSearch } from '../components/AccessAccountSearch';
import { initials } from '../access/initials';
import type { AccessAccount } from '../components/AccessAccountSearch';
import { searchAccessAccounts } from '../access/api';
import {
  effectiveScopeIds,
  groupScopes,
  includedBy,
  matchesScope,
  scopeIdsToSave,
} from '../access/scopes';
import type { Scope } from '../access/scopes';
import './AdminDashboard.css';
import './AdminAccess.css';

type Profile = {
  id: string;
  name: string;
  description: string | null;
  scopes: Scope[];
};
type UserAccess = {
  id: string;
  role: string;
  roles?: string[];
  isSuperAdmin: boolean;
  permissionProfiles: { id: string; name: string }[];
};
type AccountType = 'member' | 'worker' | 'admin' | 'owner';
type AccountTypeCounts = Record<AccountType, number>;
type AccountTypePage = {
  data: {
    id: string;
    name: string;
    email?: string;
    permissionProfiles: string[];
  }[];
  page: number;
  totalPages: number;
  total?: number;
};

const ACCOUNT_TYPES: {
  type: AccountType;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    type: 'member',
    label: 'Members',
    description: 'Everyone with an Oasis Connect account.',
    icon: UsersRound,
  },
  {
    type: 'worker',
    label: 'Workers',
    description: 'Members who serve. They can join departments and private groups, and plan rotas.',
    icon: HandHeart,
  },
  {
    type: 'admin',
    label: 'Admins',
    description: 'Can open the church workspace, with the permissions of their roles.',
    icon: ShieldCheck,
  },
  {
    type: 'owner',
    label: 'Account owner',
    description: 'Has full administrative access. This account type cannot be assigned here.',
    icon: ShieldCheck,
  },
];

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

export function AdminAccess() {
  const { user, loading } = useAuth();
  const canRead = hasAdminScope(user, 'access:read');
  const canManage = hasAdminScope(user, 'access:manage');
  const canDelete = hasAdminScope(user, 'access:delete');
  if (loading || !canRead)
    return (
      <div className="admin-page access-page">
        <AccessHeading />
        {loading ? (
          <Loading>Checking your access…</Loading>
        ) : (
          <p className="access-notice" role="alert">
            The access:read permission is required to view profiles and assignments.
          </p>
        )}
      </div>
    );
  return <AccessManager canManage={canManage} canDelete={canDelete} />;
}

function AccessHeading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-overline">ADMINISTRATION</p>
        <h1>Access and roles</h1>
        <p>
          Each person has one account type. Admins can also hold multiple permission roles, so they
          only receive the access they need.
        </p>
      </div>
      {children && <div className="access-heading-actions">{children}</div>}
    </div>
  );
}

function AccessManager({ canManage, canDelete }: { canManage: boolean; canDelete: boolean }) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [accountCounts, setAccountCounts] = useState<AccountTypeCounts | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [scopes, setScopes] = useState<Scope[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editorProfile, setEditorProfile] = useState<Profile | 'new' | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [openType, setOpenType] = useState<(typeof ACCOUNT_TYPES)[number] | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([request<Profile[]>('access/profiles'), request<Scope[]>('access/scopes')])
      .then(([profiles, scopes]) => {
        if (active) {
          setProfiles(profiles);
          setScopes(scopes);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Could not load access settings.'));
      });
    return () => {
      active = false;
    };
  }, [request, attempt]);

  useEffect(() => {
    let active = true;
    request<AccountTypeCounts>('access/account-types')
      .then((counts) => {
        if (active) {
          setAccountCounts(counts);
          setAccountError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setAccountError(message(failure, 'Could not load account types.'));
      });
    return () => {
      active = false;
    };
  }, [request, attempt]);

  async function remove(profile: Profile) {
    if (
      busy ||
      !(await confirm({
        message: `Delete the “${profile.name}” role? Anyone assigned to it will lose these permissions.`,
        confirmLabel: 'Delete role',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`access/profiles/${encodeURIComponent(profile.id)}`, 'DELETE');
      toast.success('Role deleted.');
      setAttempt((n) => n + 1);
    } catch (failure) {
      toast.error(message(failure, 'Could not delete the role.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page access-page">
      <AccessHeading>
        {profiles && (
          <>
            {canManage && (
              <button
                className="admin-outline-button"
                type="button"
                onClick={() => setEditorProfile('new')}
              >
                <Plus size={16} aria-hidden="true" />
                New role
              </button>
            )}
            <button className="btn btn-small" type="button" onClick={() => setAssignOpen(true)}>
              {canManage ? (
                <>
                  <UserCog size={16} aria-hidden="true" />
                  Assign access
                </>
              ) : (
                <>
                  <Search size={16} aria-hidden="true" />
                  Look up user
                </>
              )}
            </button>
          </>
        )}
      </AccessHeading>

      {error && (
        <p className="access-notice error" role="alert">
          {error}{' '}
          {!profiles && (
            <button
              className="access-link-button"
              type="button"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
          )}
        </p>
      )}
      {accountError && (
        <p className="access-notice error" role="alert">
          {accountError}{' '}
          <button
            className="access-link-button"
            type="button"
            onClick={() => {
              setAccountError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      )}
      {!profiles && !error && <Loading>Loading access settings…</Loading>}

      {accountCounts && (
        <section aria-labelledby="access-account-types-title">
          <div className="access-section-heading">
            <h2 id="access-account-types-title">Account types</h2>
            <span className="access-count">{ACCOUNT_TYPES.length}</span>
          </div>
          <ul className="access-account-types">
            {ACCOUNT_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.type}>
                  <button
                    className={`access-account-card is-${item.type}`}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setOpenType(item)}
                  >
                    <span className="access-account-card-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="access-account-card-count">
                      {accountCounts[item.type].toLocaleString('en-GB')}
                    </span>
                    <span className="access-account-card-label">{item.label}</span>
                    <span className="access-account-card-text">{item.description}</span>
                    <span className="access-account-card-more">
                      See who<span aria-hidden="true"> →</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {profiles && (
        <section aria-labelledby="access-roles-title">
          <div className="access-section-heading">
            <h2 id="access-roles-title">Roles</h2>
            <span className="access-count">{profiles.length}</span>
          </div>
          {profiles.length ? (
            <ul className="access-role-grid">
              {profiles.map((profile) => (
                <RoleCard
                  key={profile.id}
                  profile={profile}
                  allScopes={scopes}
                  canManage={canManage}
                  canDelete={canDelete}
                  busy={busy}
                  onEdit={() => setEditorProfile(profile)}
                  onDelete={() => {
                    void remove(profile);
                  }}
                />
              ))}
            </ul>
          ) : (
            <div className="access-empty">
              <span className="access-empty-icon" aria-hidden="true">
                <ShieldCheck size={22} />
              </span>
              <h3>No roles yet</h3>
              <p>
                Roles group permissions together so you can give someone exactly the access they
                need.
              </p>
              {canManage && (
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => setEditorProfile('new')}
                >
                  <Plus size={16} aria-hidden="true" />
                  Create your first role
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {profiles && canManage && editorProfile && (
        <RoleEditorModal
          key={editorProfile === 'new' ? 'new' : editorProfile.id}
          profile={editorProfile === 'new' ? null : editorProfile}
          scopes={scopes}
          onClose={() => setEditorProfile(null)}
          onSaved={() => {
            setEditorProfile(null);
            setAttempt((n) => n + 1);
          }}
        />
      )}
      {openType && (
        <AccountTypeModal
          key={openType.type}
          type={openType.type}
          label={openType.label}
          description={openType.description}
          count={accountCounts?.[openType.type] ?? 0}
          request={request}
          onClose={() => setOpenType(null)}
        />
      )}
      {profiles && assignOpen && (
        <AssignAccessModal
          profiles={profiles}
          canManage={canManage}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </div>
  );
}

/** Everyone with one account type, in a table, a page at a time. */
function AccountTypeModal({
  type,
  label,
  description,
  count,
  request,
  onClose,
}: {
  type: AccountType;
  label: string;
  description: string;
  count: number;
  request: <T>(path: string) => Promise<T>;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState('');
  // What's searched: what was typed, once they pause.
  const [search, setSearch] = useState('');
  const [state, setState] = useState<{
    key: string;
    result: AccountTypePage | null;
    error: string | null;
  }>({ key: '', result: null, error: null });
  const key = `${page}:${search}`;

  useEffect(() => {
    const next = typed.trim();
    if (next === search) return;
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(next);
    }, 300);
    return () => clearTimeout(timer);
  }, [typed, search]);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ page: String(page) });
    if (search) query.set('search', search);
    request<AccountTypePage>(`access/account-types/${type}/users?${query}`)
      .then((result) => {
        if (active) setState({ key, result, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            key,
            result: null,
            error: message(failure, `Could not load ${label.toLowerCase()}.`),
          });
      });
    return () => {
      active = false;
    };
  }, [key, label, page, request, search, type]);

  const result = state.key === key ? state.result : null;
  const error = state.key === key ? state.error : null;
  const showRoles = type === 'admin';
  return (
    <Modal
      open
      size="large"
      title={`${label} (${count.toLocaleString('en-GB')})`}
      description={description}
      onClose={onClose}
      footer={
        result && result.totalPages > 1 ? (
          <div className="access-account-pages">
            <button
              className="admin-outline-button"
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </button>
            <span>
              Page {result.page} of {result.totalPages}
            </span>
            <button
              className="admin-outline-button"
              type="button"
              disabled={page >= result.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </div>
        ) : undefined
      }
    >
      <label className="access-account-search">
        <span className="sr-only">Search {label.toLowerCase()}</span>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={typed}
          maxLength={100}
          placeholder="Search by name or email"
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      {search && result && (
        <p className="access-account-matches" role="status">
          {result.total ?? result.data.length}{' '}
          {(result.total ?? result.data.length) === 1 ? 'match' : 'matches'} for “{search}”
        </p>
      )}
      {error ? (
        <p className="access-notice error" role="alert">
          {error}
        </p>
      ) : !result ? (
        <Loading>{search ? 'Searching…' : `Loading ${label.toLowerCase()}…`}</Loading>
      ) : !result.data.length ? (
        <p className="access-muted">
          {search
            ? `No ${label.toLowerCase()} match “${search}”.`
            : `No ${label.toLowerCase()} yet.`}
        </p>
      ) : (
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={label}>
          <table className="admin-table access-account-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                {showRoles && <th scope="col">Roles</th>}
              </tr>
            </thead>
            <tbody>
              {result.data.map((account) => (
                <tr key={account.id}>
                  <th scope="row">
                    <span className="access-account-person">
                      <span className="access-account-initials" aria-hidden="true">
                        {initials(account.name)}
                      </span>
                      {account.name}
                    </span>
                  </th>
                  <td className="access-account-email">{account.email ?? ''}</td>
                  {showRoles && (
                    <td>
                      {account.permissionProfiles.length ? (
                        <span className="access-badges">
                          {account.permissionProfiles.map((profile) => (
                            <span className="access-badge" key={profile}>
                              {profile}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="access-muted">No roles</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}

const roleAccents = [
  ['#180d32', '#3c1076'],
  ['#2a1c6e', '#5a46b5'],
  ['#7a3d12', '#c27a22'],
  ['#0e3a52', '#2b7fa8'],
  ['#5b1f3c', '#b5376b'],
];

function roleAccent(name: string) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return roleAccents[Math.abs(hash) % roleAccents.length];
}

function RoleCard({
  profile,
  allScopes,
  canManage,
  canDelete,
  busy,
  onEdit,
  onDelete,
}: {
  profile: Profile;
  allScopes: Scope[];
  canManage: boolean;
  canDelete: boolean;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const groups = groupScopes(profile.scopes);
  const effective = effectiveScopeIds(allScopes, new Set(profile.scopes.map((scope) => scope.id)));
  const count = Math.max(profile.scopes.length, effective.size);
  const totalScopes = allScopes.length;
  const share = totalScopes ? Math.min(1, count / totalScopes) : 0;
  const sensitive = allScopes.some((scope) => scope.sensitive && effective.has(scope.id));
  const [from, to] = roleAccent(profile.name);
  const [viewing, setViewing] = useState(false);
  const included = groupScopes(allScopes.filter((scope) => effective.has(scope.id)));
  return (
    <li
      className="access-role-card"
      style={{ '--role-from': from, '--role-to': to } as React.CSSProperties}
    >
      {viewing && (
        <Modal
          open
          title={profile.name}
          description={profile.description || undefined}
          onClose={() => setViewing(false)}
          footer={
            <>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => setViewing(false)}
              >
                Close
              </button>
              {canManage && (
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => {
                    setViewing(false);
                    onEdit();
                  }}
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit role
                </button>
              )}
            </>
          }
        >
          {included.length === 0 ? (
            <p className="access-role-empty">This role has no permissions yet.</p>
          ) : (
            <div className="access-role-view">
              {included.map((group) => (
                <section key={group.category}>
                  <h3>{group.category}</h3>
                  <ul>
                    {group.scopes.map((scope) => (
                      <li key={scope.id}>
                        <strong>{scope.label}</strong>
                        {scope.sensitive && (
                          <span className="access-role-flag">
                            <ShieldAlert size={12} aria-hidden="true" />
                            Private data
                          </span>
                        )}
                        <span>{scope.description}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Modal>
      )}
      <div className="access-role-banner">
        <span className="access-role-icon" aria-hidden="true">
          <ShieldCheck size={20} />
        </span>
        <div className="access-role-actions">
          <button
            className="access-icon-button"
            type="button"
            aria-label={`View ${profile.name} permissions`}
            title="View permissions"
            onClick={() => setViewing(true)}
          >
            <Eye size={16} aria-hidden="true" />
          </button>
        </div>
        {(canManage || canDelete) && (
          <div className="access-role-actions">
            {canManage && (
              <button
                className="access-icon-button"
                type="button"
                disabled={busy}
                aria-label={`Edit ${profile.name}`}
                title="Edit role"
                onClick={onEdit}
              >
                <Pencil size={16} aria-hidden="true" />
              </button>
            )}
            {canDelete && (
              <button
                className="access-icon-button danger"
                type="button"
                disabled={busy}
                aria-label={`Delete ${profile.name}`}
                title="Delete role"
                onClick={onDelete}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="access-role-content">
        <div className="access-role-title">
          <h3>{profile.name}</h3>
          {sensitive && (
            <span className="access-role-flag" title="This role can see private information">
              <ShieldAlert size={13} aria-hidden="true" />
              Private data
            </span>
          )}
        </div>
        <p className="access-role-description">{profile.description || 'No description yet.'}</p>
        <div
          className="access-role-meter"
          role="img"
          aria-label={`${count} of ${totalScopes} permissions`}
        >
          <span className="access-role-meter-track">
            <span style={{ width: `${Math.max(share * 100, count ? 4 : 0)}%` }} />
          </span>
          <span className="access-role-meta">
            <strong>{count}</strong> of {totalScopes} permissions
          </span>
        </div>
        {groups.length > 0 ? (
          <ul className="access-role-chips" aria-label={`${profile.name} permission areas`}>
            {groups.map((group) => (
              <li key={group.category} title={group.scopes.map((scope) => scope.label).join(', ')}>
                {group.category}
                <span>{group.scopes.length}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="access-role-empty">No permissions yet. Edit the role to add some.</p>
        )}
      </div>
    </li>
  );
}

function RoleEditorModal({
  profile,
  scopes,
  onClose,
  onSaved,
}: {
  profile: Profile | null;
  scopes: Scope[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [name, setName] = useState(profile?.name ?? '');
  const [description, setDescription] = useState(profile?.description ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(profile?.scopes.map((scope) => scope.id) ?? []),
  );
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const groups = useMemo(
    () => groupScopes(scopes.filter((scope) => matchesScope(scope, filter))),
    [scopes, filter],
  );
  const included = useMemo(() => includedBy(scopes, selected), [scopes, selected]);
  const effective = useMemo(() => effectiveScopeIds(scopes, selected), [scopes, selected]);
  const granted = useMemo(() => new Set(profile?.scopes.map((scope) => scope.id) ?? []), [profile]);

  async function toggle(targets: Scope[], on: boolean) {
    if (on) {
      const sensitive = targets.filter(
        (scope) => scope.sensitive && !selected.has(scope.id) && !granted.has(scope.id),
      );
      if (
        sensitive.length &&
        !(await confirm({
          message: `${sensitive.map((scope) => `“${scope.label}”`).join(' and ')} ${sensitive.length === 1 ? 'gives' : 'give'} access to private information. Only grant ${sensitive.length === 1 ? 'it' : 'them'} to people who need it, such as pastoral staff.`,
          confirmLabel: sensitive.length === 1 ? 'Grant permission' : 'Grant permissions',
        }))
      )
        return;
    }
    setSelected((previous) => {
      const next = new Set(previous);
      for (const scope of targets) {
        if (on) next.add(scope.id);
        else next.delete(scope.id);
      }
      return next;
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    try {
      await request(
        profile ? `access/profiles/${encodeURIComponent(profile.id)}` : 'access/profiles',
        profile ? 'PATCH' : 'POST',
        {
          name: name.trim(),
          description: description.trim() || null,
          scopeIds: scopeIdsToSave(scopes, selected),
        },
      );
      toast.success(profile ? 'Role updated.' : 'Role created.');
      onSaved();
    } catch (failure) {
      toast.error(message(failure, 'Could not save the role.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      size="large"
      title={profile ? `Edit ${profile.name}` : 'New role'}
      description="Name the role and choose what people with it can do."
      onClose={onClose}
      footer={
        <>
          <span className="access-footer-note">
            {effective.size} permission{effective.size === 1 ? '' : 's'} selected
          </span>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="submit"
            form="access-role-form"
            disabled={busy || !name.trim()}
          >
            {busy ? 'Saving…' : profile ? 'Save changes' : 'Create role'}
          </button>
        </>
      }
    >
      <form
        id="access-role-form"
        className="access-form"
        onSubmit={(event) => {
          void save(event);
        }}
      >
        <div className="access-form-row">
          <label>
            Role name
            <input
              required
              maxLength={100}
              value={name}
              placeholder="e.g. Content editor"
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
          </label>
          <label>
            Description <span className="access-optional">Optional</span>
            <textarea
              maxLength={500}
              rows={2}
              value={description}
              placeholder="What is this role for?"
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
        <fieldset className="access-permissions">
          <legend>Permissions</legend>
          {scopes.length > 8 && (
            <label className="access-search-field access-filter">
              <span className="sr-only">Filter permissions</span>
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Filter permissions"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              />
            </label>
          )}
          {scopes.length === 0 && <p className="access-muted">No permissions are available.</p>}
          {scopes.length > 0 && groups.length === 0 && (
            <p className="access-muted">No permissions match “{filter}”.</p>
          )}
          <div className="access-permission-groups">
            {groups.map((group, index) => {
              const selectable = group.scopes.filter((scope) => !included.has(scope.name));
              const chosen = group.scopes.filter((scope) => effective.has(scope.id)).length;
              const all = selectable.every((scope) => selected.has(scope.id));
              return (
                <div
                  className="access-permission-group"
                  key={group.category}
                  role="group"
                  aria-labelledby={`access-group-${index}`}
                >
                  <div className="access-permission-group-heading">
                    <strong id={`access-group-${index}`}>{group.category}</strong>
                    <span className="access-muted">
                      {chosen}/{group.scopes.length}
                    </span>
                    {selectable.length > 0 && (
                      <button
                        className="access-link-button"
                        type="button"
                        onClick={() => {
                          void toggle(selectable, !all);
                        }}
                      >
                        {all ? 'Clear' : 'Select all'}
                      </button>
                    )}
                  </div>
                  <ul className="access-scope-list">
                    {group.scopes.map((scope) => {
                      const grantedBy = included.get(scope.name);
                      const describedBy = `access-scope-${scope.id}-description`;
                      return (
                        <li key={scope.id}>
                          <label
                            className={`access-scope${grantedBy ? ' included' : ''}`}
                            title={scope.name}
                          >
                            <input
                              type="checkbox"
                              checked={effective.has(scope.id)}
                              disabled={Boolean(grantedBy)}
                              aria-describedby={describedBy}
                              onChange={(event) => {
                                void toggle([scope], event.target.checked);
                              }}
                            />
                            <span className="access-scope-box" aria-hidden="true">
                              {grantedBy ? <Lock size={11} /> : <Check size={13} />}
                            </span>
                            <span className="access-scope-text">
                              <span className="access-scope-label">
                                {scope.label}
                                {scope.sensitive && (
                                  <span className="access-sensitive">
                                    <ShieldAlert size={12} aria-hidden="true" />
                                    Private data
                                  </span>
                                )}
                              </span>
                              <span className="access-scope-description" id={describedBy}>
                                {grantedBy
                                  ? `Included in “${grantedBy.map((item) => item.label).join('”, “')}”.`
                                  : scope.description}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}

type AccessRole = 'member' | 'worker' | 'admin';
const accessRoles = (access: UserAccess): AccessRole[] =>
  (access.roles ?? [access.role]).filter(
    (item): item is AccessRole => item === 'member' || item === 'worker' || item === 'admin',
  );

function AssignAccessModal({
  profiles,
  canManage,
  onClose,
}: {
  profiles: Profile[];
  canManage: boolean;
  onClose: () => void;
}) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [busy, setBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const [account, setAccount] = useState<AccessAccount | null>(null);
  const [target, setTarget] = useState<UserAccess | null>(null);
  const [roles, setRoles] = useState<AccessRole[]>(['member']);
  const [profileIds, setProfileIds] = useState<string[]>([]);

  async function findUser(id: string, selected: AccessAccount | null = null) {
    if (busy || !id) return;
    setBusy(true);
    setLookupError(null);
    try {
      const result = await request<UserAccess>(`access/users/${encodeURIComponent(id)}`);
      setAccount(selected);
      setTarget(result);
      setRoles(accessRoles(result));
      setProfileIds(result.permissionProfiles.map(({ id }) => id));
    } catch (failure) {
      setLookupError(message(failure, 'Could not find this user.'));
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setTarget(null);
    setAccount(null);
    setLookupError(null);
  }

  const currentRoles = target ? accessRoles(target) : [];
  const isAdminTarget = roles.includes('admin');
  const unchanged =
    target !== null &&
    roles.length === currentRoles.length &&
    roles.every((item) => currentRoles.includes(item)) &&
    (!isAdminTarget ||
      (profileIds.length === target.permissionProfiles.length &&
        profileIds.every((id) => target.permissionProfiles.some((profile) => profile.id === id))));
  const selectAccountType = (item: AccessRole) => {
    setRoles([item]);
    if (item !== 'admin') setProfileIds([]);
  };
  const toggleProfile = (id: string, selected: boolean) =>
    setProfileIds((current) =>
      selected ? [...new Set([...current, id])] : current.filter((profileId) => profileId !== id),
    );
  const displayName = account?.name ?? (target ? `User ${target.id}` : '');

  async function assign(event: React.FormEvent) {
    event.preventDefault();
    if (!target || busy || unchanged || roles.length !== 1 || (isAdminTarget && !profileIds.length))
      return;
    const assignedProfiles = profiles.filter((item) => profileIds.includes(item.id));
    const summary = `${roles[0]} account${isAdminTarget ? ` with ${assignedProfiles.map((profile) => `“${profile.name}”`).join(', ')}` : ''}`;
    if (
      !(await confirm({
        message: `Make ${account ? `${account.name} (${account.email})` : `user ${target.id}`} ${summary}?`,
        confirmLabel: 'Change access',
      }))
    )
      return;
    setBusy(true);
    try {
      await request<UserAccess>(`access/users/${encodeURIComponent(target.id)}/role`, 'PATCH', {
        roles,
        permissionProfileIds: isAdminTarget ? profileIds : [],
      });
      toast.success(`Access updated for ${displayName}.`);
      onClose();
    } catch (failure) {
      toast.error(message(failure, 'Could not change user access.'));
    } finally {
      setBusy(false);
    }
  }

  const editing = target && canManage && !target.isSuperAdmin;
  return (
    <Modal
      open
      title={canManage ? 'Assign access' : 'Look up user'}
      description={
        target
          ? undefined
          : canManage
            ? 'Find a person, then choose what they can access.'
            : 'Check the role and permissions someone has.'
      }
      onClose={onClose}
      footer={
        editing ? (
          <>
            <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn btn-small"
              type="submit"
              form="access-assign-form"
              disabled={
                busy || unchanged || roles.length !== 1 || (isAdminTarget && !profileIds.length)
              }
            >
              {busy ? 'Saving…' : 'Save access'}
            </button>
          </>
        ) : target ? (
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Done
          </button>
        ) : undefined
      }
    >
      {!target && (
        <>
          {canManage ? (
            <AccessAccountSearch
              searchAccounts={searchAccessAccounts}
              disabled={busy}
              onSelect={(selected) => {
                void findUser(selected.id, selected);
              }}
            />
          ) : (
            <form
              className="access-search-bar"
              onSubmit={(event) => {
                event.preventDefault();
                void findUser(userId.trim());
              }}
            >
              <label className="access-search-field">
                <span className="sr-only">User ID</span>
                <Search size={18} aria-hidden="true" />
                <input
                  required
                  placeholder="User ID"
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                  autoFocus
                />
              </label>
              <button className="btn btn-small" disabled={busy}>
                Find user
              </button>
            </form>
          )}
          {busy && <Loading className="access-search-status">Loading access…</Loading>}
          {lookupError && (
            <p className="access-search-status error" role="alert">
              {lookupError}
            </p>
          )}
        </>
      )}

      {target && (
        <div className="access-assign">
          <div className="access-person">
            <span className="access-avatar large" aria-hidden="true">
              {initials(account?.name ?? '', '#')}
            </span>
            <div className="access-account-text">
              <strong>{displayName}</strong>
              {account && <span>{account.email}</span>}
              <span className="access-badges">
                {!target.isSuperAdmin &&
                  currentRoles.map((item) => (
                    <span key={item} className={`access-badge ${item}`}>
                      {item === 'admin' ? 'Admin' : item === 'worker' ? 'Worker' : 'Member'}
                    </span>
                  ))}
                {target.permissionProfiles.map((profile) => (
                  <span key={profile.id} className="access-badge">
                    {profile.name}
                  </span>
                ))}
                {target.isSuperAdmin && <span className="access-badge super">Account owner</span>}
              </span>
            </div>
            <button className="access-link-button" type="button" onClick={reset}>
              Change person
            </button>
          </div>

          {editing && (
            <form
              id="access-assign-form"
              className="access-form"
              onSubmit={(event) => {
                void assign(event);
              }}
            >
              <fieldset className="access-option-group">
                <legend>Account types</legend>
                <div className="access-option-grid">
                  <label className="access-option">
                    <input
                      type="radio"
                      name="access-role"
                      value="member"
                      checked={roles.includes('member')}
                      onChange={() => selectAccountType('member')}
                    />
                    <span className="access-option-icon" aria-hidden="true">
                      <User size={18} />
                    </span>
                    <span>
                      <strong>Member</strong>
                      <small>Uses Oasis Connect only.</small>
                    </span>
                  </label>
                  <label className="access-option">
                    <input
                      type="radio"
                      name="access-role"
                      value="worker"
                      checked={roles.includes('worker')}
                      onChange={() => selectAccountType('worker')}
                    />
                    <span className="access-option-icon" aria-hidden="true">
                      <User size={18} />
                    </span>
                    <span>
                      <strong>Worker</strong>
                      <small>
                        Can request to join departments and private groups, and plan rotas for teams
                        they belong to.
                      </small>
                    </span>
                  </label>
                  <label className="access-option">
                    <input
                      type="radio"
                      name="access-role"
                      value="admin"
                      checked={isAdminTarget}
                      onChange={() => selectAccountType('admin')}
                    />
                    <span className="access-option-icon" aria-hidden="true">
                      <KeyRound size={18} />
                    </span>
                    <span>
                      <strong>Admin</strong>
                      <small>Can use admin tools allowed by their role.</small>
                    </span>
                  </label>
                </div>
              </fieldset>

              {isAdminTarget && (
                <fieldset className="access-option-group">
                  <legend>Permission roles</legend>
                  {profiles.length === 0 ? (
                    <p className="access-muted">
                      Create a role first, then come back to assign it.
                    </p>
                  ) : (
                    <div className="access-profile-list">
                      {profiles.map((profile) => (
                        <label className="access-option compact" key={profile.id}>
                          <input
                            type="checkbox"
                            name="access-profile"
                            value={profile.id}
                            checked={profileIds.includes(profile.id)}
                            onChange={(event) => toggleProfile(profile.id, event.target.checked)}
                          />
                          <span>
                            <strong>{profile.name}</strong>
                            <small>
                              {profile.description ||
                                `${profile.scopes.length} permission${profile.scopes.length === 1 ? '' : 's'}`}
                            </small>
                          </span>
                          <span className="access-option-count">{profile.scopes.length}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </fieldset>
              )}
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
