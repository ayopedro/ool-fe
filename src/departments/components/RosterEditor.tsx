import {
  type RosterTeam,
  type Roster,
  type RosterAssignment,
  saveRoster,
  deleteRoster,
} from '../roster';
import { type Member, cell, shortDate } from '../rosterFormat';
import { useConfirmation } from '../../components/useConfirmation';
import { useState } from 'react';
import { toast } from 'sonner';
import { monthTitle } from '../../calendar/month';
import { errorMessage } from '../../lib/errors';
import { X, Plus, Trash2 } from 'lucide-react';

export function RosterEditor({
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
      toast.error(errorMessage(failure, 'The rota could not be saved.'));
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
      toast.error(errorMessage(failure, 'The rota could not be deleted.'));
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
