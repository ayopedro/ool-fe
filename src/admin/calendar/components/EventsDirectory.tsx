import { useState } from 'react';
import { ExternalLink, Pencil } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { RowActions } from '../../components/RowActions';
import { formatEventDate } from '../../../common/content/events';
import { LEVEL_LABELS, spanLabel, type EventLevel } from '../../../common/content/eventSpan';
import type { Entry } from '../../../common/content/schema';
import { type EventView, VIEWS, isPast, localToday } from '../../../common/calendar/eventForm';
import { repeatLabel } from '../../../common/calendar/repeat';

/** Every event, filtered to upcoming, past or all. */
export function EventsDirectory({
  events,
  status,
  onRetry,
  canWrite,
  onEdit,
}: {
  events: Entry[];
  status: 'unavailable' | 'loading' | 'error' | 'ready';
  onRetry: () => void;
  canWrite: boolean;
  onEdit: (event: Entry) => void;
}) {
  const [view, setView] = useState<EventView>('upcoming');
  const today = localToday();
  const counts = {
    upcoming: events.filter((item) => !isPast(item, today)).length,
    past: events.filter((item) => isPast(item, today)).length,
    all: events.length,
  };
  // Upcoming soonest first; past most recent first.
  const shown = events
    .filter((item) => view === 'all' || isPast(item, today) === (view === 'past'))
    .sort((a, b) =>
      view === 'past'
        ? (b.endDate || b.date).localeCompare(a.endDate || a.date)
        : (a.repeat ? a.nextDate || a.date : a.date).localeCompare(
            b.repeat ? b.nextDate || b.date : b.date,
          ),
    );

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Events directory</h2>
          <p>Events are visible to everyone.</p>
        </div>
        <div className="directory-filters admin-events-view" role="group" aria-label="Show events">
          {VIEWS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={view === item.value}
              onClick={() => setView(item.value)}
            >
              {item.label}
              <span className="admin-events-count">{counts[item.value]}</span>
            </button>
          ))}
        </div>
      </div>
      {status === 'loading' ? (
        <Loading className="admin-empty">Loading events…</Loading>
      ) : status === 'error' ? (
        <p className="admin-empty" role="alert">
          Could not load events.{' '}
          <button className="admin-outline-button" type="button" onClick={onRetry}>
            Try again
          </button>
        </p>
      ) : events.length === 0 ? (
        <p className="admin-empty">No events yet.</p>
      ) : shown.length === 0 ? (
        <p className="admin-empty">
          {view === 'past'
            ? 'No past events.'
            : 'Nothing coming up. Add an event, or look at past ones.'}
        </p>
      ) : (
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Events table">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col" className="row-actions-cell">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id}>
                  <th scope="row">
                    {item.title}
                    {item.hostName && (
                      <small className="admin-event-host"> · {item.hostName}</small>
                    )}
                    {item.replacesTitle && (
                      <small className="admin-event-host"> · instead of {item.replacesTitle}</small>
                    )}
                  </th>
                  <td>
                    <EventDate event={item} />
                  </td>
                  <td>{item.times}</td>{' '}
                  <td className="row-actions-cell">
                    <RowActions
                      label={item.title}
                      actions={[
                        {
                          label: 'Edit',
                          icon: Pencil,
                          hidden: !canWrite,
                          onSelect: () => onEdit(item),
                        },
                        {
                          label: 'View on website',
                          icon: ExternalLink,
                          to: `/events/${encodeURIComponent(item.id)}`,
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** When it is: its repeat and next date, or its dates, and its level when not our own. */
function EventDate({ event }: { event: Entry }) {
  return (
    <>
      {event.repeat ? (
        <>
          {repeatLabel(event.repeat, event.date)}
          {event.nextDate ? (
            <small className="admin-event-host"> · next {formatEventDate(event.nextDate)}</small>
          ) : (
            <small className="admin-event-host"> · ended</small>
          )}
        </>
      ) : (
        spanLabel(event.date, event.endDate)
      )}
      {event.level && event.level !== 'PARISH' && (
        <small className="admin-event-host">
          {' '}
          · {LEVEL_LABELS[event.level as EventLevel] ?? event.level}
        </small>
      )}
    </>
  );
}
