import { useEffect, useState } from 'react';
import { Pagination } from '../components/Pagination';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  HandHeart,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Send,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Loading } from '../components/Loading';
import { Modal } from '../components/Modal';
import { formatDateTime } from '../lib/dates';
import {
  addNewcomer,
  addNewcomerNote,
  getFollowUpTeam,
  getNewcomer,
  interestLabel,
  inviteNewcomer,
  listNewcomers,
  STATUS_LABELS,
  updateNewcomer,
} from '../newcomers/api';
import type {
  NewcomerDetail,
  NewcomerDetails,
  NewcomerPage,
  NewcomerStatus,
} from '../newcomers/api';
import { NewcomerFields } from '../newcomers/NewcomerFields';
import { NewcomerInsights } from '../newcomers/NewcomerInsights';
import { cleanNewcomer, newcomerProblem } from '../newcomers/form';
import './NewHere.css';
import './AdminNewMembers.css';

const statuses = Object.keys(STATUS_LABELS) as NewcomerStatus[];

function StatusPill({ status }: { status: NewcomerStatus }) {
  return (
    <span className={`newcomer-status is-${status.toLowerCase().replace('_', '-')}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

/** The follow-up team's list of new members and first-time visitors. */
export function AdminNewMembers() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'newcomers:manage');
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<NewcomerStatus | ''>('NEW');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [mine, setMine] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    key: string;
    value: NewcomerPage | null;
    error: string | null;
  }>({ key: '', value: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);
  const openId = params.get('open');
  const key = `${status}|${search}|${mine}|${page}|${attempt}`;

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    listNewcomers({ status: status || undefined, search, mine, page })
      .then((value) => {
        if (active) setData({ key, value, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setData({
            key,
            value: null,
            error: failure instanceof Error ? failure.message : 'New members could not be loaded.',
          });
      });
    return () => {
      active = false;
    };
  }, [allowed, status, search, mine, page, key]);

  const current = data.key === key ? data : { value: null, error: null };
  const open = (id: string | null) =>
    setParams((existing) => {
      const next = new URLSearchParams(existing);
      if (id) next.set('open', id);
      else next.delete('open');
      return next;
    });

  return (
    <div className="admin-page new-members">
      <AdminPageHeader
        eyebrow="PASTORAL CARE"
        title="New members"
        description="First-time visitors and new members to welcome and follow up. Keep notes, mark progress and invite them to Oasis Connect."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p className="newsletter-feedback">The “Follow up new members” permission is required.</p>
      ) : (
        <>
          <div className="admin-toolbar">
            <form
              className="new-members-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                setSearch(query.trim());
              }}
            >
              <Search size={17} aria-hidden="true" />
              <label className="sr-only" htmlFor="new-members-search">
                Search new members
              </label>
              <input
                id="new-members-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name, email, phone or area"
              />
            </form>
            <label className="admin-switch">
              <input
                type="checkbox"
                checked={mine}
                onChange={(event) => {
                  setPage(1);
                  setMine(event.target.checked);
                }}
              />{' '}
              Assigned to me
            </label>
            <button className="btn btn-small" type="button" onClick={() => setAdding(true)}>
              <Plus size={16} aria-hidden="true" />
              Add a new member
            </button>
          </div>
          <NewcomerInsights refreshKey={attempt} />
          <div className="new-members-tabs" role="tablist" aria-label="Filter by progress">
            {(['', ...statuses] as const).map((value) => (
              <button
                key={value || 'all'}
                type="button"
                role="tab"
                aria-selected={status === value}
                onClick={() => {
                  setPage(1);
                  setStatus(value);
                }}
              >
                {value ? STATUS_LABELS[value] : 'All'}
                {value && current.value?.statusCounts[value] ? (
                  <span>{current.value.statusCounts[value]}</span>
                ) : null}
              </button>
            ))}
          </div>
          {current.error ? (
            <p role="alert">
              {current.error}{' '}
              <button
                className="admin-outline-button"
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
              >
                Try again
              </button>
            </p>
          ) : !current.value ? (
            <Loading>Loading new members…</Loading>
          ) : current.value.data.length === 0 ? (
            <div className="admin-empty-state">
              <h2>{status === 'NEW' ? 'Everyone has been contacted' : 'No one here yet'}</h2>
              <p>New members who fill in the website form, or that you add, appear here.</p>
            </div>
          ) : (
            <ul className="new-members-list">
              {current.value.data.map((person) => (
                <li key={person.id}>
                  <button type="button" onClick={() => open(person.id)}>
                    <span className="new-members-avatar" aria-hidden="true">
                      {`${person.firstName[0] ?? ''}${person.lastName[0] ?? ''}`.toUpperCase()}
                    </span>
                    <span className="new-members-main">
                      <strong>
                        {person.name}
                        {person.wantsVisit && (
                          <span className="new-members-flag">
                            <HandHeart size={13} aria-hidden="true" />
                            Wants a call or visit
                          </span>
                        )}
                      </strong>
                      <small>
                        {[person.email, person.phone, person.area].filter(Boolean).join(' · ')}
                      </small>
                      {person.interests.length > 0 && (
                        <span className="new-members-interests">
                          {person.interests.map((item) => (
                            <span key={item}>{interestLabel(item)}</span>
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="new-members-meta">
                      <StatusPill status={person.status} />
                      <small>
                        {person.assignedTo ? `With ${person.assignedTo.name}` : 'Not assigned'}
                      </small>
                      <small>
                        {formatDateTime(person.createdAt)}
                        {person.source === 'team' ? ' · added by the team' : ''}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {current.value && (
            <Pagination
              page={current.value.page}
              totalPages={current.value.totalPages}
              total={current.value.total}
              label="New member pages"
              onPage={setPage}
            />
          )}
        </>
      )}
      {adding && (
        <AddNewMember
          onClose={() => setAdding(false)}
          onAdded={(person) => {
            setAdding(false);
            setAttempt((n) => n + 1);
            open(person.id);
          }}
        />
      )}
      {openId && allowed && (
        <NewMemberDetail
          key={openId}
          id={openId}
          onClose={() => open(null)}
          onChanged={() => setAttempt((n) => n + 1)}
        />
      )}
    </div>
  );
}

function AddNewMember({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (person: NewcomerDetail) => void;
}) {
  const [form, setForm] = useState<NewcomerDetails>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    interests: [],
    wantsVisit: false,
    createAccount: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save() {
    const problem = newcomerProblem(form);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const person = await addNewcomer(cleanNewcomer(form));
      toast.success(
        person.account === 'invited'
          ? `${person.firstName} was added and emailed an invitation.`
          : person.account === 'existing'
            ? `${person.firstName} was added. They already have an account.`
            : `${person.firstName} was added.`,
      );
      onAdded(person);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'They could not be added.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      size="large"
      title="Add a new member"
      description="For example, from a welcome card on Sunday. Make sure they’re happy for the church to keep their details."
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={busy}
            onClick={() => {
              void save();
            }}
          >
            {busy ? 'Adding…' : 'Add new member'}
          </button>
        </>
      }
    >
      <div className="newcomer-team-form">
        <NewcomerFields value={form} onChange={setForm} team />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

function NewMemberDetail({
  id,
  onClose,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [person, setPerson] = useState<NewcomerDetail | null>(null);
  const [team, setTeam] = useState<{ id: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getNewcomer(id)
      .then((value) => {
        if (active) setPerson(value);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'This person could not be loaded.');
      });
    getFollowUpTeam()
      .then((value) => {
        if (active) setTeam(value);
      })
      .catch(() => {
        /* assigning is optional */
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function run(
    label: string,
    action: () => Promise<NewcomerDetail>,
    success: (value: NewcomerDetail) => string,
  ) {
    if (busy) return;
    setBusy(label);
    try {
      const value = await action();
      setPerson(value);
      toast.success(success(value));
      onChanged();
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'That didn’t work. Please try again.',
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <Modal
      open
      size="large"
      title={person?.name ?? 'New member'}
      description={
        person
          ? `${person.source === 'team' ? 'Added by the team' : 'Filled in the website form'} on ${formatDateTime(person.createdAt)}`
          : undefined
      }
      onClose={onClose}
    >
      {error ? (
        <p role="alert">{error}</p>
      ) : !person ? (
        <Loading>Loading…</Loading>
      ) : (
        <div className="new-member-detail">
          <div className="new-member-contact">
            {person.email && (
              <a href={`mailto:${person.email}`}>
                <Mail size={15} aria-hidden="true" />
                {person.email}
              </a>
            )}
            {person.phone && (
              <a href={`tel:${person.phone.replace(/[^\d+]/g, '')}`}>
                <Phone size={15} aria-hidden="true" />
                {person.phone}
              </a>
            )}
            {person.area && (
              <span>
                <MapPin size={15} aria-hidden="true" />
                {person.area}
              </span>
            )}
          </div>
          <div className="new-member-controls">
            <label>
              Progress
              <select
                value={person.status}
                disabled={Boolean(busy)}
                onChange={(event) => {
                  const next = event.target.value as NewcomerStatus;
                  void run(
                    'status',
                    () => updateNewcomer(id, { status: next }),
                    () => `Marked as ${STATUS_LABELS[next].toLowerCase()}.`,
                  );
                }}
              >
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_LABELS[value]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Followed up by
              <select
                value={person.assignedTo?.id ?? ''}
                disabled={Boolean(busy)}
                onChange={(event) => {
                  const next = event.target.value || null;
                  void run(
                    'assign',
                    () => updateNewcomer(id, { assignedToUserId: next }),
                    (value) =>
                      value.assignedTo ? `Assigned to ${value.assignedTo.name}.` : 'Unassigned.',
                  );
                }}
              >
                <option value="">No one yet</option>
                {person.assignedTo &&
                  !team.some((member) => member.id === person.assignedTo?.id) && (
                    <option value={person.assignedTo.id}>{person.assignedTo.name}</option>
                  )}
                {team.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="new-member-account">
            <UserCheck size={18} aria-hidden="true" />
            <span>
              {person.userId
                ? person.invitedAt
                  ? `Invited to Oasis Connect on ${formatDateTime(person.invitedAt)}.`
                  : 'Has an Oasis Connect account.'
                : 'No Oasis Connect account yet.'}
            </span>
            {person.email && (
              <button
                className="admin-outline-button"
                type="button"
                disabled={Boolean(busy)}
                onClick={() => {
                  void run(
                    'invite',
                    () => inviteNewcomer(id),
                    (value) =>
                      value.account === 'existing'
                        ? 'They already have an account.'
                        : 'Invitation emailed.',
                  );
                }}
              >
                <Send size={15} aria-hidden="true" />
                {busy === 'invite'
                  ? 'Sending…'
                  : person.invitedAt
                    ? 'Resend invitation'
                    : person.userId
                      ? 'Check account'
                      : 'Create account and invite'}
              </button>
            )}
          </div>
          <dl className="new-member-facts">
            {person.heardFrom && (
              <div>
                <dt>Heard about us</dt>
                <dd>{person.heardFrom}</dd>
              </div>
            )}
            {person.interests.length > 0 && (
              <div>
                <dt>Interested in</dt>
                <dd className="new-members-interests">
                  {person.interests.map((item) => (
                    <span key={item}>{interestLabel(item)}</span>
                  ))}
                </dd>
              </div>
            )}
            <div>
              <dt>Call or visit</dt>
              <dd>
                {person.wantsVisit ? 'Yes, they’d like someone to get in touch' : 'Not requested'}
              </dd>
            </div>
            {person.prayerRequest && (
              <div>
                <dt>Prayer request</dt>
                <dd>{person.prayerRequest}</dd>
              </div>
            )}
            {person.message && (
              <div>
                <dt>Anything else</dt>
                <dd>{person.message}</dd>
              </div>
            )}
          </dl>
          <section className="new-member-notes" aria-labelledby="new-member-notes">
            <h3 id="new-member-notes">
              <MessageSquare size={16} aria-hidden="true" />
              Follow-up notes
            </h3>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const body = note.trim();
                if (body)
                  void run(
                    'note',
                    () => addNewcomerNote(id, body),
                    () => {
                      setNote('');
                      return 'Note added.';
                    },
                  );
              }}
            >
              <label className="sr-only" htmlFor="new-member-note">
                Add a note
              </label>
              <textarea
                id="new-member-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={2000}
                placeholder="e.g. Called on Tuesday, coming to the youth service on Friday"
              />
              <button
                className="btn btn-small"
                type="submit"
                disabled={!note.trim() || busy === 'note'}
              >
                {busy === 'note' ? 'Adding…' : 'Add note'}
              </button>
            </form>
            {person.notes.length === 0 ? (
              <p className="new-member-muted">No notes yet.</p>
            ) : (
              <ol>
                {person.notes.map((item) => (
                  <li key={item.id}>
                    <p>{item.body}</p>
                    <small>
                      {item.authorName} · {formatDateTime(item.createdAt)}
                    </small>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
