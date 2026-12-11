import { Loading } from '../../components/Loading';
import { dayTitle, monthTitle } from '../month';
import { useChurchCalendar, type CalendarTeam } from '../useChurchCalendar';
import { Agenda } from './Agenda';
import { CalendarToolbar } from './CalendarToolbar';
import { CalendarFilters } from './CalendarFilters';
import { CalendarMonth } from './CalendarMonth';
import './ChurchCalendar.css';

/**
 * The church calendar. On the website it shows church events and those departments and groups
 * shared; in Oasis Connect it adds the member's own departments, groups, fellowship and
 * celebrations, with a "Just mine" filter. On a department's or group's page (`team`) it shows
 * just that team's events and rota.
 */
export function ChurchCalendar({
  variant,
  team,
}: {
  variant: 'public' | 'portal';
  team?: CalendarTeam;
}) {
  const portal = variant === 'portal';
  const calendar = useChurchCalendar(portal, team);
  const { month, today, monthDays, byDay, loading } = calendar;

  return (
    <div className={`church-calendar${portal ? ' is-portal' : ''}${team ? ' is-team' : ''}`}>
      <CalendarToolbar calendar={calendar} subscribe={!team} />
      {!team && <CalendarFilters calendar={calendar} />}

      {calendar.error && !loading ? (
        <p className="calendar-error" role="alert">
          {calendar.error}{' '}
          <button type="button" className="btn btn-small btn-ghost" onClick={calendar.reload}>
            Try again
          </button>
        </p>
      ) : (
        <>
          <CalendarMonth calendar={calendar} />
          <section className="calendar-agenda" aria-label={`Everything in ${monthTitle(month)}`}>
            <h3>All of {monthTitle(month)}</h3>
            {loading ? (
              <Loading>Loading the calendar…</Loading>
            ) : monthDays.length === 0 ? (
              <p className="calendar-empty">
                {calendar.mineOnly
                  ? 'Nothing of yours this month.'
                  : 'Nothing on the calendar this month yet.'}
              </p>
            ) : (
              monthDays.map((day) => (
                <div key={day} className={`calendar-agenda-day${day === today ? ' is-today' : ''}`}>
                  <h4>
                    {day === today ? 'Today · ' : ''}
                    {dayTitle(day)}
                  </h4>
                  <Agenda items={byDay.get(day) ?? []} empty="" />
                </div>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
