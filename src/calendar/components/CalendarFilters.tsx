import type { ChurchCalendarState } from '../useChurchCalendar';

/** Which kinds of entry to show, and "Just mine" for members. */
export function CalendarFilters({ calendar }: { calendar: ChurchCalendarState }) {
  const { signedIn, mineOnly, categories, hidden, counts } = calendar;
  return (
    <div className="calendar-filters" role="group" aria-label="Show on the calendar">
      {signedIn && (
        <button
          type="button"
          className="calendar-mine"
          aria-pressed={mineOnly}
          onClick={() => calendar.setMineOnly(!mineOnly)}
        >
          Just mine
        </button>
      )}
      {categories.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          className={`calendar-filter is-${key}`}
          aria-pressed={!hidden.has(key)}
          onClick={() => calendar.toggle(key)}
        >
          <span className="calendar-swatch" aria-hidden="true">
            <Icon size={13} />
          </span>
          {label}
          {counts.get(key) ? <span className="calendar-count">{counts.get(key)}</span> : null}
        </button>
      ))}
    </div>
  );
}
