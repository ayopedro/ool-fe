import { Loading } from '../../components/Loading';
import { dayTitle, monthTitle, WEEKDAY_HEADINGS } from '../month';
import type { ChurchCalendarState } from '../useChurchCalendar';
import { Agenda } from './Agenda';
import { CalendarDay } from './CalendarDay';

/** The month grid beside the chosen day's entries. */
export function CalendarMonth({ calendar }: { calendar: ChurchCalendarState }) {
  const { month, grid, today, byDay, focusDay, loading } = calendar;
  return (
    <div className="calendar-layout">
      <div
        className={`calendar-grid${loading ? ' is-loading' : ''}`}
        role="grid"
        aria-label={monthTitle(month)}
        aria-busy={loading}
      >
        <div className="calendar-weekdays" role="row">
          {WEEKDAY_HEADINGS.map((day) => (
            <span key={day} role="columnheader">
              {day}
            </span>
          ))}
        </div>
        {grid.weeks.map((week) => (
          <div className="calendar-week" role="row" key={week[0]}>
            {week.map((day) => (
              <CalendarDay
                key={day}
                day={day}
                items={byDay.get(day) ?? []}
                outside={!day.startsWith(month)}
                today={day === today}
                selected={day === focusDay}
                onSelect={() => calendar.selectDay(day)}
              />
            ))}
          </div>
        ))}
      </div>
      <aside className="calendar-day-panel" aria-live="polite">
        <h3>
          {focusDay === today ? 'Today' : dayTitle(focusDay)}
          {focusDay === today && <small>{dayTitle(focusDay)}</small>}
        </h3>
        {loading ? (
          <Loading>Loading…</Loading>
        ) : (
          <Agenda items={byDay.get(focusDay) ?? []} empty="Nothing on this day." />
        )}
      </aside>
    </div>
  );
}
