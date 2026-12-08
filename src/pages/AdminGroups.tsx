import { useEffect, useState } from 'react';
import { ImageUpload } from '../components/ImageUpload';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import {
  Archive,
  CalendarDays,
  Check,
  Crown,
  Pencil,
  Plus,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { RowActions } from '../components/RowActions';
import { RequestBadge } from '../components/RequestBadge';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { useContent } from '../content/ContentContext';
import { useConfirmation } from '../components/Confirmation';
import { FormError } from '../components/FormError';
import {
  addGroupMember,
  archiveGroup,
  deleteGroup,
  groupFormSchema,
  listGroupMembers,
  listGroupRequests,
  listGroups,
  removeGroupMember,
  resolveGroupRequest,
  saveGroup,
  searchMembers,
  setGroupLeader,
} from '../groups/api';
import type { Group, GroupPerson, GroupValues } from '../groups/api';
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

const empty: GroupValues = {
  name: '',
  tagline: '',
  description: '',
  leader: '',
  activities: '',
  image: '',
  audience: '',
  hue: '',
  access: 'open',
  allowRota: false,
  isPrivate: false,
  gender: '',
};
const fields = [
  'name',
  'tagline',
  'description',
  'leader',
  'activities',
  'image',
  'audience',
  'hue',
  'access',
  'allowRota',
  'isPrivate',
  'gender',
] as const;
const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';

export function AdminGroups() {
  const { user, loading } = useAuth();
  const canWrite = hasAdminScope(user, 'groups:write');
  const canDelete = hasAdminScope(user, 'groups:delete');
  const canReadMembers = hasAdminScope(user, 'groups:members:read');
  const canWriteMembers = hasAdminScope(user, 'groups:members:write');
  const allowed = canWrite || canDelete || canReadMembers || canWriteMembers;
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
        title="Groups"
        description="Manage the groups in the church directory and their members."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {!loading && !allowed && (
        <p className="newsletter-feedback">
          An administrator account with a group management permission is required.
        </p>
      )}
      {!loading && allowed && user && (
        <GroupManager
          key={user.id}
          canWrite={canWrite}
          canDelete={canDelete}
          canReadMembers={canReadMembers}
          canWriteMembers={canWriteMembers}
        />
      )}
    </div>
  );
}

function GroupManager({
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
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Group | 'new' | null>(null);
  const [selected, setSelected] = useState<Group | null>(null);

  useEffect(() => {
    let active = true;
    listGroups()
      .then((items) => {
        if (active) {
          setGroups(items);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure));
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  async function archive(group: Group) {
    if (
      busy ||
      !(await confirm({
        message: `Archive “${group.name}”? It will no longer appear in the directory.`,
        confirmLabel: 'Archive group',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await archiveGroup(group.id);
      setGroups((previous) => previous?.filter((item) => item.id !== group.id) ?? null);
      if (selected?.id === group.id) setSelected(null);
      if (editing !== 'new' && editing?.id === group.id) setEditing(null);
      toast.success('Group archived.');
      retryDirectory('groups');
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }

  async function remove(group: Group) {
    if (
      busy ||
      !(await confirm({
        message: `Permanently delete “${group.name}”? Its posts, members, requests and rotas will be removed. This cannot be undone.`,
        confirmLabel: 'Delete group',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await deleteGroup(group.id);
      setGroups((previous) => previous?.filter((item) => item.id !== group.id) ?? null);
      if (selected?.id === group.id) setSelected(null);
      if (editing !== 'new' && editing?.id === group.id) setEditing(null);
      toast.success('Group deleted.');
      retryDirectory('groups');
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }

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
          <button
            className="newsletter-text-button"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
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
        <div className="admin-empty-state">
          <h2>No groups yet</h2>
          <p>Create a public or private group to get started.</p>
        </div>
      )}
      {groups && groups.length > 0 && (
        <div className="cms-list">
          {groups.map((group) => (
            <article className="cms-row" key={group.id}>
              <div className="cms-row-main">
                <h2>
                  {group.name}
                  {group.isPrivate ? ' (Private)' : ''}
                  <RequestBadge count={group.pendingRequests} />
                </h2>
                <p>{group.tagline}</p>
              </div>
              <RowActions
                label={group.name}
                disabled={busy}
                actions={[
                  {
                    label: 'Manage members',
                    icon: Users,
                    hidden: !(canReadMembers || canWriteMembers),
                    onSelect: () => setSelected(group),
                  },
                  {
                    label: 'Events & rota',
                    icon: CalendarDays,
                    hidden: !canReadMembers,
                    to: `/portal/groups/${encodeURIComponent(group.slug ?? group.id)}`,
                  },
                  {
                    label: 'Edit',
                    icon: Pencil,
                    hidden: !canWrite,
                    onSelect: () => setEditing(group),
                  },
                  {
                    label: 'Archive',
                    icon: Archive,
                    hidden: !canWrite,
                    onSelect: () => {
                      void archive(group);
                    },
                  },
                  {
                    label: 'Delete',
                    icon: Trash2,
                    danger: true,
                    hidden: !canDelete,
                    onSelect: () => {
                      void remove(group);
                    },
                  },
                ]}
              />
            </article>
          ))}
        </div>
      )}
      {selected && (
        <Modal
          open
          size="large"
          title={`Members of ${selected.name}`}
          description="Review join requests and add or remove members."
          onClose={() => {
            setSelected(null);
            setAttempt((n) => n + 1);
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

function GroupEditor({
  group,
  onCancel,
  onSaved,
}: {
  group: Group | null;
  onCancel: () => void;
  onSaved: (group: Group) => void;
}) {
  const confirm = useConfirmation();
  const defaults: GroupValues = group
    ? {
        name: group.name,
        tagline: group.tagline,
        description: group.description,
        leader: group.leader,
        activities: group.activities,
        image: group.image ?? '',
        audience: group.audience ?? '',
        hue: group.hue ?? '',
        access: group.access,
        allowRota: Boolean(group.allowRota),
        isPrivate: Boolean(group.isPrivate),
        gender: group.gender ?? '',
      }
    : empty;
  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError: setFieldError,
    formState: { errors },
  } = useForm<GroupValues>({
    resolver: zodResolver(groupFormSchema(group)),
    defaultValues: defaults,
  });
  const image = useWatch({ control, name: 'image' });
  const isPrivate = useWatch({ control, name: 'isPrivate' });
  const gender = useWatch({ control, name: 'gender' });
  // The switch for a men-only or women-only group; the choice shows when it's on.
  const [genderOnly, setGenderOnly] = useState(Boolean(defaults.gender));
  const [busy, setBusy] = useState(false);
  async function submit(values: GroupValues) {
    if (busy) return;
    if (genderOnly && !values.gender) {
      setFieldError('gender', {
        type: 'manual',
        message: 'Choose men or women.',
      });
      return;
    }
    if (!genderOnly) values = { ...values, gender: '' };
    if (
      group &&
      values.isPrivate &&
      !group.isPrivate &&
      !(await confirm({
        message:
          'Make this group private? It will be hidden from non-members and all pending join requests will be cancelled.',
        confirmLabel: 'Make private',
      }))
    )
      return;
    setBusy(true);
    try {
      onSaved(await saveGroup(values, group ?? undefined));
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'The group could not be saved.', fields));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="cms-editor newsletter-form admin-modal-form"
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      <label>
        Name
        <input
          {...register('name')}
          maxLength={200}
          required
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'group-name-error' : undefined}
        />
        <FormError id="group-name-error" message={errors.name?.message} />
      </label>
      <label>
        Tagline
        <input
          {...register('tagline')}
          maxLength={500}
          required
          aria-invalid={Boolean(errors.tagline)}
          aria-describedby={errors.tagline ? 'group-tagline-error' : undefined}
        />
        <FormError id="group-tagline-error" message={errors.tagline?.message} />
      </label>
      <label>
        Description
        <textarea
          {...register('description')}
          maxLength={10000}
          rows={4}
          required
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'group-description-error' : undefined}
        />
        <FormError id="group-description-error" message={errors.description?.message} />
      </label>
      <label>
        Leader
        <span className="small">
          The name shown on the group. To give someone access to run the group, make them its leader
          under Manage members.
        </span>
        <input
          {...register('leader')}
          maxLength={200}
          required
          aria-invalid={Boolean(errors.leader)}
          aria-describedby={errors.leader ? 'group-leader-error' : undefined}
        />
        <FormError id="group-leader-error" message={errors.leader?.message} />
      </label>
      <label>
        Activities
        <textarea
          {...register('activities')}
          maxLength={10000}
          rows={3}
          required
          aria-invalid={Boolean(errors.activities)}
          aria-describedby={
            errors.activities
              ? 'group-activities-hint group-activities-error'
              : 'group-activities-hint'
          }
        />
        <span className="small" id="group-activities-hint">
          Enter one activity per line.
        </span>
        <FormError id="group-activities-error" message={errors.activities?.message} />
      </label>
      <label>
        Who is it for? (optional)
        <input
          {...register('audience')}
          maxLength={500}
          aria-invalid={Boolean(errors.audience)}
          aria-describedby={errors.audience ? 'group-audience-error' : undefined}
        />
        <FormError id="group-audience-error" message={errors.audience?.message} />
      </label>
      <div>
        <ImageUpload
          label="Banner picture (optional)"
          folder="groups"
          value={image ?? ''}
          disabled={busy}
          hint="Shown on the group’s card and page. Without one, the colour below is used."
          onChange={(url) => setValue('image', url, { shouldDirty: true, shouldValidate: true })}
        />
        <FormError id="group-image-error" message={errors.image?.message} />
      </div>
      <label>
        Hue (optional)
        <input
          {...register('hue')}
          maxLength={20}
          aria-invalid={Boolean(errors.hue)}
          aria-describedby={errors.hue ? 'group-hue-error' : undefined}
        />
        <FormError id="group-hue-error" message={errors.hue?.message} />
      </label>
      {!isPrivate && (
        <label>
          Membership
          <select
            {...register('access')}
            aria-invalid={Boolean(errors.access)}
            aria-describedby={errors.access ? 'group-access-error' : undefined}
          >
            {group?.access === '' && <option value="">Contact the church</option>}
            <option value="open">Open to join</option>
            <option value="closed">Requires approval</option>
            <option value="information-only">Information only</option>
          </select>
          <FormError id="group-access-error" message={errors.access?.message} />
        </label>
      )}
      <label className="cms-checkbox">
        <input type="checkbox" {...register('isPrivate')} />
        <span>
          Private group{' '}
          <span className="small">
            (hidden from non-members; only its leader or a group admin can add people. Pending
            requests will be cancelled.)
          </span>
        </span>
      </label>
      <label className="cms-checkbox">
        <input
          type="checkbox"
          checked={genderOnly}
          onChange={(event) => {
            setGenderOnly(event.target.checked);
            if (!event.target.checked) setValue('gender', '');
          }}
        />
        <span>
          Men only or women only{' '}
          <span className="small">
            (only members whose profile says so can join or ask to join; leaders and admins can
            still add anyone)
          </span>
        </span>
      </label>
      {genderOnly && (
        <fieldset
          className="group-gender"
          aria-describedby={errors.gender ? 'group-gender-error' : undefined}
        >
          <legend>Who can join</legend>
          <label>
            <input
              type="radio"
              value="MALE"
              checked={gender === 'MALE'}
              onChange={() =>
                setValue('gender', 'MALE', {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />{' '}
            Men
          </label>
          <label>
            <input
              type="radio"
              value="FEMALE"
              checked={gender === 'FEMALE'}
              onChange={() =>
                setValue('gender', 'FEMALE', {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />{' '}
            Women
          </label>
          <FormError id="group-gender-error" message={errors.gender?.message} />
        </fieldset>
      )}
      <label className="cms-checkbox">
        <input type="checkbox" {...register('allowRota')} />
        <span>
          Allow rota{' '}
          <span className="small">(lets the group plan a monthly rota of who serves when)</span>
        </span>
      </label>
      <div className="cms-actions">
        <button className="btn btn-small" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save group'}
        </button>
        <button className="admin-outline-button" type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function GroupMembers({
  group,
  canRead,
  canWrite,
}: {
  group: Group;
  canRead: boolean;
  canWrite: boolean;
}) {
  const confirm = useConfirmation();
  const [members, setMembers] = useState<GroupPerson[] | null>(null);
  const [requests, setRequests] = useState<GroupPerson[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState<string | null>(null);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<Awaited<ReturnType<typeof searchMembers>> | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [leaderId, setLeaderId] = useState(group.leaderMemberId ?? null);

  useEffect(() => {
    let active = true;
    Promise.all([
      canRead ? listGroupMembers(group.id) : Promise.resolve(null),
      canWrite ? listGroupRequests(group.id) : Promise.resolve(null),
    ])
      .then(([loadedMembers, loadedRequests]) => {
        if (active) {
          setMembers(loadedMembers);
          setRequests(loadedRequests);
          setLoadError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setLoadError(message(failure));
      });
    return () => {
      active = false;
    };
  }, [group.id, canRead, canWrite, attempt]);
  useEffect(() => {
    if (search === null) return;
    let active = true;
    searchMembers(search, page)
      .then((data) => {
        if (active) {
          setResults(data);
          setSearchError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setSearchError(message(failure));
      });
    return () => {
      active = false;
    };
  }, [search, page, searchAttempt]);

  async function change(action: () => Promise<null>, question?: string) {
    if (busy || (question && !(await confirm({ message: question, confirmLabel: 'Continue' }))))
      return;
    setBusy(true);
    try {
      await action();
      toast.success('Group membership updated.');
      setAttempt((n) => n + 1);
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }
  const name = (person: GroupPerson) => `${person.member.firstName} ${person.member.lastName}`;

  return (
    <div className="admin-group-members">
      {loadError && (
        <p className="roster-status" role="alert">
          {loadError}
          <button
            type="button"
            onClick={() => {
              setLoadError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      )}
      {canWrite && requests && requests.length > 0 && (
        <RosterSection title="Join requests" count={requests.length}>
          <RosterList
            label="Join requests"
            empty="No pending requests."
            people={requests.map((person) => ({
              id: person.member.id,
              name: name(person),
              note: 'Wants to join',
            }))}
            actions={(person) => (
              <>
                <RosterButton
                  label={`Approve ${person.name}`}
                  tone="add"
                  disabled={busy}
                  onClick={() => {
                    void change(() => resolveGroupRequest(group.id, person.id, true));
                  }}
                >
                  <Check size={17} aria-hidden="true" />
                </RosterButton>
                <RosterButton
                  label={`Reject ${person.name}`}
                  tone="danger"
                  disabled={busy}
                  onClick={() => {
                    void change(
                      () => resolveGroupRequest(group.id, person.id, false),
                      `Reject ${person.name}’s request?`,
                    );
                  }}
                >
                  <X size={17} aria-hidden="true" />
                </RosterButton>
              </>
            )}
          />
        </RosterSection>
      )}
      {canRead && (
        <RosterSection title="Members" count={members?.length}>
          {!members && !loadError ? (
            <Loading className="roster-status">Loading members…</Loading>
          ) : (
            members && (
              <RosterList
                label="Current members"
                empty="No members yet."
                people={members.map((person) => ({
                  id: person.member.id,
                  name: name(person),
                  note:
                    person.member.id === leaderId
                      ? 'Group leader · moderates, approves requests and manages events'
                      : undefined,
                }))}
                actions={
                  canWrite
                    ? (person) => (
                        <>
                          {person.id !== leaderId && (
                            <RosterButton
                              label={`Make ${person.name} the group leader`}
                              tone="add"
                              disabled={busy}
                              onClick={() => {
                                void change(async () => {
                                  await setGroupLeader(group.id, person.id);
                                  setLeaderId(person.id);
                                  return null;
                                }, `Make ${person.name} the leader of ${group.name}? They’ll be able to moderate its wall, approve join requests and manage its events.`);
                              }}
                            >
                              <Crown size={17} aria-hidden="true" />
                            </RosterButton>
                          )}
                          {person.id === leaderId && (
                            <RosterButton
                              label={`Stop ${person.name} leading the group`}
                              tone="danger"
                              disabled={busy}
                              onClick={() => {
                                void change(async () => {
                                  await setGroupLeader(group.id, null);
                                  setLeaderId(null);
                                  return null;
                                }, `Stop ${person.name} leading ${group.name}?`);
                              }}
                            >
                              <Crown size={17} aria-hidden="true" />
                            </RosterButton>
                          )}
                          <RosterButton
                            label={`Remove ${person.name}`}
                            tone="danger"
                            disabled={busy || person.id === leaderId}
                            onClick={() => {
                              void change(
                                () => removeGroupMember(group.id, person.id),
                                `Remove ${person.name} from ${group.name}?`,
                              );
                            }}
                          >
                            <UserMinus size={17} aria-hidden="true" />
                          </RosterButton>
                        </>
                      )
                    : undefined
                }
              />
            )
          )}
        </RosterSection>
      )}
      {canWrite && group.access !== 'information-only' && (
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
          {search !== null && !results && !searchError && (
            <Loading className="roster-status">Searching members…</Loading>
          )}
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
          {results && (
            <>
              <RosterList
                label="Member search results"
                empty="No members found."
                people={results.data.map((person) => ({
                  id: person.id,
                  name: person.name,
                  note: members?.some((entry) => entry.member.id === person.id)
                    ? 'Already a member'
                    : undefined,
                }))}
                actions={(person) => {
                  const isMember = Boolean(members?.some((entry) => entry.member.id === person.id));
                  return (
                    <RosterButton
                      label={isMember ? `${person.name} is already a member` : `Add ${person.name}`}
                      tone="add"
                      disabled={busy || isMember}
                      onClick={() => {
                        void change(() => addGroupMember(group.id, person.id));
                      }}
                    >
                      <UserPlus size={17} aria-hidden="true" />
                    </RosterButton>
                  );
                }}
              />
              <RosterPager
                page={results.page}
                totalPages={results.totalPages}
                onPage={(next) => {
                  setResults(null);
                  setPage(next);
                }}
              />
            </>
          )}
        </RosterSection>
      )}
    </div>
  );
}
