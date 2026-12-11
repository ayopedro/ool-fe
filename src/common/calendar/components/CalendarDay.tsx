import type { CalendarItem } from '../api/calendar';
import { categoryOf, shortTime } from '../categories';
import { dayTitle } from '../month';

type Props = {
  day: string;
  items: CalendarItem[];
  outside: boolean;
  today: boolean;
  selected: boolean;
  onSelect: () => void;
};

/** One day in the month grid, with its first few entries. */
export function CalendarDay({ day, items, outside, today, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      role="gridcell"
      aria-selected={selected}
      className={`calendar-day${outside ? ' is-outside' : ''}${today ? ' is-today' : ''}${selected ? ' is-selected' : ''}`}
      aria-label={`${dayTitle(day)}: ${items.length ? `${items.length} ${items.length === 1 ? 'entry' : 'entries'}` : 'nothing on'}`}
      onClick={onSelect}
    >
      <span className="calendar-date">{Number(day.slice(8))}</span>
      <span className="calendar-chips" aria-hidden="true">
        {items.slice(0, 3).map((item) => (
          <span key={item.id} className={`calendar-chip is-${categoryOf(item)}`}>
            {item.sortTime && <b>{shortTime(item.sortTime)}</b>}
            {item.title}
          </span>
        ))}
        {items.length > 3 && <span className="calendar-more">+{items.length - 3} more</span>}
      </span>
      {items.length > 0 && (
        <span className="calendar-dots" aria-hidden="true">
          {items.slice(0, 4).map((item) => (
            <i key={item.id} className={`is-${categoryOf(item)}`} />
          ))}
        </span>
      )}
    </button>
  );
}
