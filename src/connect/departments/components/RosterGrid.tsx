import { type Member, cell, shortDate } from '../rosterFormat';

type Props = {
  roles: string[];
  dates: string[];
  members: Member[];
  /** Who serves in each role on each date, keyed by cell(date, role). */
  slots: Map<string, string>;
  onSlots: (slots: Map<string, string>) => void;
};

/** A grid of dates by roles, with a choice of member in each cell. */
export function RosterGrid({ roles, dates, members, slots, onSlots }: Props) {
  const sorted = [...members].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
  );
  return (
    <div className="dept-roster-scroll" role="region" aria-label="Choose who serves" tabIndex={0}>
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
                      onSlots(next);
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
  );
}
