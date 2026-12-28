import { Link, useParams } from 'react-router-dom';
import { Loading } from '../../../common/components/Loading';
import { ChurchPhoneLink } from '../../../common/settings/components/ChurchPhone';
import { useContent } from '../../../common/content/ContentContext';
import { eventTiming, formatEventDate } from '../../../common/content/events';
import { levelLabel, spanLabel } from '../../../common/content/eventSpan';
import { isStreamUrl } from '../../../common/content/livestream';
import { NewTabIndicator } from '../../../common/components/NewTabIndicator';
import { repeatLabel } from '../../../common/calendar/repeat';
import '../../../common/site/pages/ChurchPages.css';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

export function EventDetail() {
  const { id } = useParams();
  const {
    content: { events },
    eventsStatus,
    retryCommunity,
  } = useContent();
  const event = events.find((item) => item.id === id);
  if (eventsStatus === 'loading')
    return <Loading className="section page-top">Loading event…</Loading>;
  if (eventsStatus === 'error')
    return (
      <ErrorState
        title="Could not load this event"
        size="inline"
        className="section page-top"
        onRetry={retryCommunity}
      />
    );
  if (!event)
    return (
      <article className="section page-top">
        <Link className="link" to="/events">
          All events
        </Link>
        <h1>Event unavailable</h1>
        <p>
          {eventsStatus === 'unavailable'
            ? 'Event details are not currently available.'
            : 'This event is no longer available.'}
        </p>
      </article>
    );
  return (
    <article className="section page-top event-detail">
      <Link className="link" to="/events">
        All events
      </Link>
      {levelLabel(event.level) && <p className="event-level">{levelLabel(event.level)} event</p>}
      <h1>{event.title}</h1>
      {eventTiming(event.nextDate || event.date, undefined, event.endDate).today && (
        <p className="event-today-label">
          {eventTiming(event.nextDate || event.date, undefined, event.endDate).label}
        </p>
      )}
      {event.repeat ? (
        <p className="event-detail-date">
          {repeatLabel(event.repeat, event.date)} · {event.times}
          {event.nextDate ? (
            <>
              {' '}
              · Next on <time dateTime={event.nextDate}>{formatEventDate(event.nextDate)}</time>
            </>
          ) : (
            ' · This has now ended'
          )}
        </p>
      ) : (
        <p className="event-detail-date">
          <time dateTime={event.date}>{spanLabel(event.date, event.endDate)}</time> · {event.times}
        </p>
      )}
      {event.location && <p>{event.location}</p>}
      {event.replacesTitle && (
        <p className="event-host">A special service, instead of the usual {event.replacesTitle}</p>
      )}
      {event.hostName && (
        <p className="event-host">
          Hosted by{' '}
          {event.hostPath ? (
            <Link className="link" to={event.hostPath}>
              {event.hostName}
            </Link>
          ) : (
            event.hostName
          )}
        </p>
      )}
      {isStreamUrl(event.image) && (
        <img className="event-detail-image" src={event.image} alt={event.imageAlt || ''} />
      )}
      {event.description && <p>{event.description}</p>}
      <div className="event-detail-actions">
        <h2>Planning to join us?</h2>
        <p>Contact the church for event details, including whether registration is needed.</p>
        <div className="event-detail-links">
          {isStreamUrl(event.registrationUrl) && (
            <a
              className="btn"
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Register <NewTabIndicator />
            </a>
          )}
          {isStreamUrl(event.calendarUrl) && (
            <a
              className="btn btn-ghost"
              href={event.calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Add to calendar <NewTabIndicator />
            </a>
          )}
          <ChurchPhoneLink className="link">Call the church</ChurchPhoneLink>
        </div>
        {!event.registrationUrl && !event.calendarUrl && (
          <EmptyState size="inline">
            No registration or calendar links have been provided for this event.
          </EmptyState>
        )}
        {((event.registrationUrl && !isStreamUrl(event.registrationUrl)) ||
          (event.calendarUrl && !isStreamUrl(event.calendarUrl))) && (
          <p className="muted small">
            An event link is invalid. Please contact the church for details.
          </p>
        )}
      </div>
    </article>
  );
}
