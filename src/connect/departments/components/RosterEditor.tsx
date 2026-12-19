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
import { monthTitle } from '../../../common/calendar/month';
import { errorMessage } from '../../../common/lib/errors';
import { Trash2 } from 'lucide-react';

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
  const [busy, setBusy] = useState(false);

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
      <RosterSetup
        month={roster.month}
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
        />
      )}
      {!members.length && (
        <p className="dept-roster-empty">
          Add members to the{' '}
          {team.kind === 'groups'
            ? 'group'
            : team.kind === 'fellowships'
              ? 'house fellowship'
              : 'department'}{' '}
          first, then put them on the rota.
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
