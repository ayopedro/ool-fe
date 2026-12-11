import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthTitle } from '../month';
import type { ChurchCalendarState } from '../useChurchCalendar';
import { Subscribe } from './Subscribe';

/** Moving between months, back to today, and subscribing. */
export function CalendarToolbar({
  calendar,
  subscribe,
}: {
  calendar: ChurchCalendarState;
  subscribe: boolean;
}) {
  const { month, today } = calendar;
  return (
    <div className="calendar-toolbar">
      <div className="calendar-nav">
        <button
          type="button"
          className="calendar-icon-button"
          aria-label="Previous month"
          onClick={() => calendar.go(-1)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h2 aria-live="polite">{monthTitle(month)}</h2>
        <button
          type="button"
          className="calendar-icon-button"
          aria-label="Next month"
          onClick={() => calendar.go(1)}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        {!today.startsWith(month) && (
          <button type="button" className="calendar-today" onClick={calendar.goToday}>
            Today
          </button>
        )}
        {subscribe && <Subscribe portal={calendar.signedIn} />}
      </div>
    </div>
  );
}
