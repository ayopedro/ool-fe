import type { Roster } from '../../../common/departments/roster';
import { cell, shortDate } from '../rosterFormat';

export function RosterTable({ roster, myMemberId }: { roster: Roster; myMemberId?: string }) {
  const slots = new Map(roster.assignments.map((item) => [cell(item.date, item.role), item]));
  const mine = roster.assignments.filter((item) => item.memberId === myMemberId);
  return (
    <>
      {mine.length > 0 && (
        <p className="dept-roster-mine">
          You&rsquo;re on:{' '}
          {mine.map((item) => `${item.role} on ${shortDate(item.date)}`).join(', ')}.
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
