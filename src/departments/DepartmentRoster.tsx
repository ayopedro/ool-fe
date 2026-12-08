import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, ClipboardList, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { useConfirmation } from '../components/Confirmation';
import { Loading } from '../components/Loading';
import { Modal } from '../components/Modal';
import { addMonths, localToday, monthTitle } from '../calendar/month';
import { deleteRoster, getRoster, saveRoster } from './roster';
import type { Roster, RosterAssignment, RosterTeam } from './roster';
import './DepartmentRoster.css';

type Member = { id: string; firstName: string; lastName: string };

function shortDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

const cell = (date: string, role: string) => `${date}|${role}`;

/**
 * A department's or group's monthly duty rota: dates down the side, roles across the top, a
 * person in each slot. Members see it (their own duties highlighted); the leader plans it.
 */
export function DepartmentRoster({
  team,
  members,
  canManage,
  canDelete,
  editing,
  onEditingChange,
}: {
  team: RosterTeam;
  members: Member[];
  canManage: boolean;
  canDelete: boolean;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
}) {
  const { user } = useAuth();
  const myMemberId = user?.profile?.id;
  const [month, setMonth] = useState(localToday().slice(0, 7));
  const [state, setState] = useState<{
    key: string;
    roster: Roster | null;
    error: string | null;
  }>({ key: '', roster: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const { kind, id } = team;
  const key = `${kind}:${id}:${month}:${attempt}`;
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    getRoster({ kind, id }, month)
      .then((roster) => {
        if (active) setState({ key, roster, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            key,
            roster: null,
            error: failure instanceof Error ? failure.message : 'The rota could not be loaded.',
          });
      });
    return () => {
      active = false;
    };
  }, [kind, id, month, key]);

  const roster = state.key === key ? state.roster : null;
  const loading = state.key !== key;
  if (!canManage && !loading && roster && !roster.exists && !editing) return null;

  return (
    <section className="dept-roster" ref={section} aria-labelledby="dept-roster-title">
      <div className="dept-roster-head">
        <h2 id="dept-roster-title">
          <ClipboardList size={18} aria-hidden="true" />
          Rota
        </h2>
        <div className="dept-roster-month">
          <button
            type="button"
            aria-label="Previous month"
            disabled={editing}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span aria-live="polite">{monthTitle(month)}</span>
          <button
            type="button"
            aria-label="Next month"
            disabled={editing}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      {state.error && !loading ? (
        <p className="dept-roster-empty" role="alert">
          {state.error}{' '}
          <button
            type="button"
            className="dept-roster-link"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Try again
          </button>
        </p>
      ) : loading || !roster ? (
        <Loading>Loading the rota…</Loading>
      ) : roster.exists ? (
        <RosterTable roster={roster} myMemberId={myMemberId} />
      ) : (
        <div className="dept-wall-empty">
          <h3>No rota for {monthTitle(month)} yet</h3>
          <p>
            {canManage
              ? 'Plan who serves when for this month.'
              : 'The rota will appear here once it has been planned.'}
          </p>
          {canManage && (
            <button className="btn btn-small" type="button" onClick={() => onEditingChange(true)}>
              Plan it now
            </button>
          )}
        </div>
      )}
      {roster && (
        <Modal
          open={editing}
          size="large"
          title={`Plan the rota for ${monthTitle(month)}`}
          onClose={() => onEditingChange(false)}
        >
          <RosterEditor
            key={`${month}:${roster.updatedAt ?? 'new'}`}
            team={team}
            roster={roster}
            members={members}
            canDelete={canDelete}
            onClose={() => onEditingChange(false)}
            onSaved={(saved) => {
              setState({ key, roster: saved, error: null });
              onEditingChange(false);
            }}
            onDeleted={() => {
              onEditingChange(false);
              setAttempt((n) => n + 1);
            }}
          />
        </Modal>
      )}
    </section>
  );
}

function RosterTable({ roster, myMemberId }: { roster: Roster; myMemberId?: string }) {
  const slots = new Map(roster.assignments.map((item) => [cell(item.date, item.role), item]));
  const mine = roster.assignments.filter((item) => item.memberId === myMemberId);
  return (
    <>
      {mine.length > 0 && (
        <p className="dept-roster-mine">
          You’re on: {mine.map((item) => `${item.role} on ${shortDate(item.date)}`).join(', ')}.
        </p>
      )}
      <div className="dept-roster-scroll" role="region" aria-label="Rota" tabIndex={0}>
        <table className="dept-roster-table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              {roster.roles.map((role) => (
                <th scope="col" key={role}>
                  {role}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roster.dates.map((date) => (
              <tr key={date}>
                <th scope="row">{shortDate(date)}</th>
                {roster.roles.map((role) => {
                  const item = slots.get(cell(date, role));
                  return (
                    <td
                      key={role}
                      className={item?.memberId === myMemberId ? 'is-mine' : undefined}
                    >
                      {item?.name ?? <span className="dept-roster-open">–</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {roster.notes && <p className="dept-roster-notes">{roster.notes}</p>}
    </>
  );
}

function RosterEditor({
  team,
  roster,
  members,
  canDelete,
  onClose,
  onSaved,
  onDeleted,
}: {
  team: RosterTeam;
  roster: Roster;
  members: Member[];
  canDelete: boolean;
  onClose: () => void;
  onSaved: (roster: Roster) => void;
  onDeleted: () => void;
}) {
  const confirm = useConfirmation();
  const [roles, setRoles] = useState(roster.roles);
  const [dates, setDates] = useState(roster.dates);
  const [slots, setSlots] = useState(
    () => new Map(roster.assignments.map((item) => [cell(item.date, item.role), item.memberId])),
  );
  const [notes, setNotes] = useState(roster.notes ?? '');
  const [notify, setNotify] = useState(true);
  const [newRole, setNewRole] = useState('');
  const [newDate, setNewDate] = useState('');
  const [busy, setBusy] = useState(false);
  const sorted = [...members].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
  );

  function addRole() {
    const role = newRole.trim();
    if (!role) return;
    if (roles.some((item) => item.toLowerCase() === role.toLowerCase())) {
      toast.error('That role is already on the rota. Add it with a number, e.g. “Usher 2”.');
      return;
    }
    setRoles([...roles, role]);
    setNewRole('');
  }

  function addDate() {
    if (!newDate) return;
    if (!newDate.startsWith(roster.month)) {
      toast.error(`Choose a date in ${monthTitle(roster.month)}.`);
      return;
    }
    setDates([...new Set([...dates, newDate])].sort());
    setNewDate('');
  }

  async function save() {
    if (busy) return;
    if (!roles.length || !dates.length) {
      toast.error('Add at least one role and one date.');
      return;
    }
    const assignments: RosterAssignment[] = [];
    for (const date of dates)
      for (const role of roles) {
        const memberId = slots.get(cell(date, role));
        if (memberId) assignments.push({ date, role, memberId });
      }
    setBusy(true);
    try {
      const saved = await saveRoster(team, roster.month, {
        roles,
        dates,
        assignments,
        notes: notes.trim() || null,
        notify,
      });
      toast.success(
        notify && assignments.length
          ? 'Rota saved. Everyone on it has been told their duties.'
          : 'Rota saved.',
      );
      onSaved(saved);
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The rota could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (
      busy ||
      !(await confirm({
        message: `Delete the rota for ${monthTitle(roster.month)}?`,
        confirmLabel: 'Delete rota',
      }))
    )
      return;
    setBusy(true);
    try {
      await deleteRoster(team, roster.month);
      toast.success('Rota deleted.');
      onDeleted();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The rota could not be deleted.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dept-roster-editor">
      <div className="dept-roster-setup">
        <fieldset>
          <legend>Roles</legend>
          <ul className="dept-roster-chips">
            {roles.map((role) => (
              <li key={role}>
                {role}
                <button
                  type="button"
                  aria-label={`Remove ${role}`}
                  onClick={() => setRoles(roles.filter((item) => item !== role))}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <span className="dept-roster-add">
            <input
              value={newRole}
              maxLength={60}
              placeholder="e.g. Sound"
              aria-label="New role"
              onChange={(event) => setNewRole(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addRole();
                }
              }}
            />
            <button type="button" className="btn btn-small btn-ghost" onClick={addRole}>
              <Plus size={14} aria-hidden="true" />
              Add role
            </button>
          </span>
        </fieldset>
        <fieldset>
          <legend>Dates</legend>
          <ul className="dept-roster-chips">
            {dates.map((date) => (
              <li key={date}>
                {shortDate(date)}
                <button
                  type="button"
                  aria-label={`Remove ${shortDate(date)}`}
                  onClick={() => setDates(dates.filter((item) => item !== date))}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <span className="dept-roster-add">
            <input
              type="date"
              value={newDate}
              min={`${roster.month}-01`}
              max={`${roster.month}-31`}
              aria-label="Another date"
              onChange={(event) => setNewDate(event.target.value)}
            />
            <button type="button" className="btn btn-small btn-ghost" onClick={addDate}>
              <Plus size={14} aria-hidden="true" />
              Add date
            </button>
          </span>
        </fieldset>
      </div>
      {roles.length > 0 && dates.length > 0 && (
        <div
          className="dept-roster-scroll"
          role="region"
          aria-label="Choose who serves"
          tabIndex={0}
        >
          <table className="dept-roster-table is-editing">
            <thead>
              <tr>
                <th scope="col">Date</th>
                {roles.map((role) => (
                  <th scope="col" key={role}>
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dates.map((date) => (
                <tr key={date}>
                  <th scope="row">{shortDate(date)}</th>
                  {roles.map((role) => (
                    <td key={role}>
                      <select
                        aria-label={`${role} on ${shortDate(date)}`}
                        value={slots.get(cell(date, role)) ?? ''}
                        onChange={(event) => {
                          const next = new Map(slots);
                          if (event.target.value) next.set(cell(date, role), event.target.value);
                          else next.delete(cell(date, role));
                          setSlots(next);
                        }}
                      >
                        <option value="">Nobody yet</option>
                        {sorted.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!members.length && (
        <p className="dept-roster-empty">
          Add members to the {team.kind === 'groups' ? 'group' : 'department'} first, then put them
          on the rota.
        </p>
      )}
      <label className="dept-roster-notes-field">
        Notes <span>Optional</span>
        <textarea
          rows={2}
          maxLength={1000}
          value={notes}
          placeholder="e.g. Arrive 30 minutes before the service for a sound check."
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
      <label className="dept-roster-check">
        <input
          type="checkbox"
          checked={notify}
          onChange={(event) => setNotify(event.target.checked)}
        />{' '}
        Tell everyone on the rota about their duties
      </label>
      <div className="dept-roster-actions">
        {canDelete && roster.exists && (
          <button
            type="button"
            className="btn btn-small btn-ghost dept-roster-delete"
            disabled={busy}
            onClick={() => {
              void remove();
            }}
          >
            <Trash2 size={14} aria-hidden="true" />
            Delete rota
          </button>
        )}
        <button type="button" className="btn btn-small btn-ghost" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-small"
          disabled={busy}
          onClick={() => {
            void save();
          }}
        >
          {busy ? 'Saving…' : 'Save rota'}
        </button>
      </div>
    </div>
  );
}
