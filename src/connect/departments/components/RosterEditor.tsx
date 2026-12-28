import {
  type RosterTeam,
  type Roster,
  type RosterAssignment,
  saveRoster,
  deleteRoster,
} from '../../../common/departments/roster';
import { type Member, cell } from '../rosterFormat';
import { RosterSetup } from './RosterSetup';
import { RosterGrid } from './RosterGrid';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { useState } from 'react';
import { toast } from 'sonner';
import { monthTitle, monthsFrom, monthsTitle } from '../../../common/calendar/month';
import { errorMessage } from '../../../common/lib/errors';
import { Trash2 } from 'lucide-react';
import { EmptyState } from '../../../common/components/StateMessage';

/** How many months a leader can plan at once. */
const SPANS = [1, 2, 3, 6];

export function RosterEditor({
  team,
  roster,
  months,
  count,
  onCount,
  members,
  canDelete,
  onClose,
  onSaved,
  onDeleted,
}: {
  team: RosterTeam;
  roster: Roster;
  /** The months being planned, the first of them the one on show. */
  months: string[];
  count: number;
  onCount: (count: number) => void;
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
  const [busy, setBusy] = useState(false);
  const snapshot = (value: {
    roles: string[];
    dates: string[];
    slots: Map<string, string>;
    notes: string;
  }) => JSON.stringify([value.roles, value.dates, [...value.slots].sort(), value.notes.trim()]);
  const [initial] = useState(() => snapshot({ roles, dates, slots, notes }));
  const title = monthsTitle(months);

  async function changeCount(next: number) {
    if (
      snapshot({ roles, dates, slots, notes }) !== initial &&
      !(await confirm({
        message: 'Plan a different number of months? The changes you have made here will be lost.',
        confirmLabel: 'Change months',
      }))
    )
      return;
    onCount(next);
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
        `${months.length > 1 ? `Rota for ${title} saved.` : 'Rota saved.'}${
          notify && assignments.length ? ' Everyone on it has been told their duties.' : ''
        }`,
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
        message: `Delete the rota for ${title}?`,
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
      <label className="dept-roster-span">
        Plan for
        <select
          value={count}
          disabled={busy}
          onChange={(event) => {
            void changeCount(Number(event.target.value));
          }}
        >
          {SPANS.map((option) => (
            <option key={option} value={option}>
              {option === 1
                ? `${monthsTitle(months.slice(0, 1))} only`
                : `${option} months, to ${monthTitle(monthsFrom(months[0], option)[option - 1])}`}
            </option>
          ))}
        </select>
      </label>
      {months.length > 1 && (roster.months ?? []).some((item) => item.exists) && (
        <p className="dept-roster-hint">
          Months that already have a rota show it here. Saving updates every month in {title}.
        </p>
      )}
      <RosterSetup
        months={months}
        roles={roles}
        onRoles={setRoles}
        dates={dates}
        onDates={setDates}
      />
      {roles.length > 0 && dates.length > 0 && (
        <RosterGrid
          roles={roles}
          dates={dates}
          members={members}
          slots={slots}
          onSlots={setSlots}
          byMonth={months.length > 1}
        />
      )}
      {!members.length && (
        <EmptyState size="inline">
          Add members to the{' '}
          {team.kind === 'groups'
            ? 'group'
            : team.kind === 'fellowships'
              ? 'house fellowship'
              : 'department'}{' '}
          first, then put them on the rota.
        </EmptyState>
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
            <Trash2 size={16} aria-hidden="true" />
            {months.length > 1 ? 'Delete these rotas' : 'Delete rota'}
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
