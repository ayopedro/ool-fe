import { BellRing, Clock, Globe, MapPin, Repeat as RepeatIcon, Trash2 } from 'lucide-react';
import type { CommunityEvent } from '../../../common/content/community';
import { formatEventDate } from '../../../common/content/events';
import { spanLabel } from '../../../common/content/eventSpan';
import { repeatLabel } from '../../../common/calendar/repeat';

type Props = {
  item: CommunityEvent;
  busy: boolean;
  /** Left out for people who can't delete events. */
  onDelete?: () => void;
};

/** One upcoming team event: when and where, and whether it repeats or is shared. */
export function TeamEventItem({ item, busy, onDelete }: Props) {
  const next = new Date(`${item.nextDate ?? item.date}T12:00:00`);
  return (
    <li>
      <span className="dept-events-date" aria-hidden="true">
        <strong>{next.getDate()}</strong>
        {new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(next)}
      </span>
      <div>
        <strong>{item.title}</strong>
        <small>
          <Clock size={13} aria-hidden="true" />
          {item.repeat
            ? `${repeatLabel(item.repeat, item.date)}, next ${formatEventDate(item.nextDate ?? item.date)}`
            : spanLabel(item.date, item.endDate)}{' '}
          · {item.times}
          {item.location && (
            <>
              <MapPin size={13} aria-hidden="true" />
              {item.location}
            </>
          )}
          {item.repeat && (
            <>
              <RepeatIcon size={13} aria-hidden="true" />
              Repeats
            </>
          )}
          {!item.repeat && item.sendReminder !== false && (
            <>
              <BellRing size={13} aria-hidden="true" />
              Reminder on
            </>
          )}
          {item.showOnWebsite && (
            <>
              <Globe size={13} aria-hidden="true" />
              On the website
            </>
          )}
        </small>
        {item.description && <p>{item.description}</p>}
      </div>
      {onDelete && (
        <button
          className="dept-events-delete"
          type="button"
          aria-label={`Delete ${item.title}`}
          disabled={busy}
          onClick={onDelete}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
