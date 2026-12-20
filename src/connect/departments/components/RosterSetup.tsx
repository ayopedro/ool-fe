import { useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { monthsTitle } from '../../../common/calendar/month';
import { shortDate } from '../rosterFormat';
import { RosterChips } from './RosterChips';

type Props = {
  /** The months the rota covers. */
  months: string[];
  roles: string[];
  onRoles: (roles: string[]) => void;
  dates: string[];
  onDates: (dates: string[]) => void;
};

/** The roles a rota fills and the dates it covers. */
export function RosterSetup({ months, roles, onRoles, dates, onDates }: Props) {
  const [newRole, setNewRole] = useState('');
  const [newDate, setNewDate] = useState('');

  function addRole() {
    const role = newRole.trim();
    if (!role) return;
    if (roles.some((item) => item.toLowerCase() === role.toLowerCase())) {
      toast.error('That role is already on the rota. Add it with a number, e.g. “Usher 2”.');
      return;
    }
    onRoles([...roles, role]);
    setNewRole('');
  }

  function addDate() {
    if (!newDate) return;
    if (!months.includes(newDate.slice(0, 7))) {
      toast.error(`Choose a date in ${monthsTitle(months)}.`);
      return;
    }
    onDates([...new Set([...dates, newDate])].sort());
    setNewDate('');
  }

  return (
    <div className="dept-roster-setup">
      <RosterChips
        legend="Roles"
        items={roles}
        onRemove={(role) => onRoles(roles.filter((item) => item !== role))}
      >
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
      </RosterChips>
      <RosterChips
        legend="Dates"
        items={dates}
        labelFor={shortDate}
        onRemove={(date) => onDates(dates.filter((item) => item !== date))}
      >
        <input
          type="date"
          value={newDate}
          min={`${months[0]}-01`}
          max={`${months[months.length - 1]}-31`}
          aria-label="Another date"
          onChange={(event) => setNewDate(event.target.value)}
        />
        <button type="button" className="btn btn-small btn-ghost" onClick={addDate}>
          <Plus size={14} aria-hidden="true" />
          Add date
        </button>
      </RosterChips>
    </div>
  );
}
