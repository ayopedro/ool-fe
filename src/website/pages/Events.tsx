import { useContent } from '../../common/content/ContentContext';
import {
  upcomingEvents,
  eventTiming,
  formatEventDate,
  announcementPreview,
} from '../../common/content/events';
import { useState } from 'react';
import { levelLabel, spanLabel } from '../../common/content/eventSpan';
import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { repeatLabel } from '../../common/calendar/repeat';
import { isStreamUrl } from '../../common/content/livestream';
import '../../common/site/pages/ChurchPages.css';

export function Events() {
  const {
    content: { events },
    eventsStatus,
    announcementsStatus,
    announcements,
    retryCommunity,
  } = useContent();
  const all = upcomingEvents(events);
  // Our own programmes, or those of the wider church (zone, region, national, global…).
  const [scope, setScope] = useState<'all' | 'parish' | 'wider'>('all');
  const wider = all.some((event) => levelLabel(event.level));
  const upcoming =
    scope === 'all' || !wider
      ? all
      : all.filter((event) => Boolean(levelLabel(event.level)) === (scope === 'wider'));
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Events">
        <h1>What&apos;s coming up.</h1>
        <p>Gather, worship and grow together at Oasis of Life.</p>
      </div>
      <section className="section event-page">
        <div className="event-page-heading">
          <h2>Coming up</h2>
          <Link className="link" to="/calendar">
            See the full calendar
          </Link>
        </div>
        {wider && (
          <div className="event-scope" role="group" aria-label="Show events">
            {(
              [
                ['all', 'All events'],
                ['parish', 'Our parish'],
                ['wider', 'Wider church'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={scope === value}
                onClick={() => setScope(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {eventsStatus === 'loading' ? (
          <Loading>Loading events…</Loading>
        ) : eventsStatus === 'unavailable' ? (
          <p>Events are not currently available. Contact the church for details.</p>
        ) : eventsStatus === 'error' ? (
          <p role="alert">
            Could not load events.{' '}
            <button className="btn btn-small" type="button" onClick={retryCommunity}>
              Try again
            </button>
          </p>
        ) : upcoming.length ? (
          upcoming.map((event) => (
            <article className="event-row" key={event.id}>
              <time dateTime={event.date}>
                {spanLabel(event.date, event.endDate)}
                {eventTiming(event.date, undefined, event.endDate).today && (
                  <span className="event-today-badge">
                    {eventTiming(event.date, undefined, event.endDate).label === 'On now'
                      ? 'On now'
                      : 'Today'}
                  </span>
                )}
              </time>
              <div>
                {levelLabel(event.level) && (
                  <span className="event-level">{levelLabel(event.level)}</span>
                )}
                <h3>
                  <Link className="link" to={`/events/${event.id}`}>
                    {event.title}
                  </Link>
                </h3>
                <p>{event.times}</p>
                {event.location && <p>{event.location}</p>}
                {event.repeat && (
                  <p className="event-host">
                    {repeatLabel(event.repeat, event.firstDate || event.date)}
                  </p>
                )}
                {event.hostName && <p className="event-host">Hosted by {event.hostName}</p>}
                {event.description && <p>{event.description}</p>}
              </div>
              {isStreamUrl(event.image) && (
                <img
                  className="event-row-image"
                  src={event.image}
                  alt={event.imageAlt || ''}
                  loading="lazy"
                />
              )}
            </article>
          ))
        ) : (
          <p>
            {scope === 'all'
              ? 'No upcoming events are listed yet. Please check back soon.'
              : 'Nothing coming up here at the moment.'}
          </p>
        )}
        <Link className="link" to="/visit">
          See regular service times
        </Link>
      </section>
      <section className="section event-page">
        <h2>Announcements</h2>
        {announcementsStatus === 'loading' ? (
          <Loading>Loading announcements…</Loading>
        ) : announcementsStatus === 'unavailable' ? (
          <p>Announcements are not currently available. Contact the church for details.</p>
        ) : announcementsStatus === 'error' ? (
          <p role="alert">
            Could not load announcements.{' '}
            <button className="btn btn-small" type="button" onClick={retryCommunity}>
              Try again
            </button>
          </p>
        ) : announcements.length === 0 ? (
          <p>No announcements yet.</p>
        ) : (
          announcements.map((item) => (
            <article className="event-row announcement-row" key={item.id}>
              <div>
                {item.date && <time dateTime={item.date}>{formatEventDate(item.date)}</time>}
                <h3>{item.title}</h3>
                {item.location && <p>{item.location}</p>}
                <p className="announcement-preview">{announcementPreview(item.body)}</p>
                <Link
                  className="link announcement-details-link"
                  to={`/announcements/${encodeURIComponent(item.id)}`}
                  aria-label={`See details: ${item.title}`}
                >
                  See details
                </Link>
              </div>
              {item.imageUrl && isStreamUrl(item.imageUrl) && (
                <img
                  className="event-row-image"
                  src={item.imageUrl}
                  alt={item.imageAlt ?? ''}
                  loading="lazy"
                />
              )}
            </article>
          ))
        )}
      </section>
    </>
  );
}
