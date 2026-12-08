import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loading } from '../../components/Loading';
import { ChurchPhoneLink } from '../../settings/components/ChurchPhone';
import { Clock, MapPin, MonitorPlay } from 'lucide-react';
import { church } from '../../data/site';
import { useContent } from '../../content/ContentContext';
import { announcementEventPath } from '../../content/announcementEvent';
import {
  announcementPreview,
  eventTiming,
  formatEventDate,
  upcomingEvents,
} from '../../content/events';
import { levelLabel, spanLabel } from '../../content/eventSpan';
import { isStreamUrl } from '../../content/livestream';
import { VisitWelcome } from '../components/VisitWelcome';
import { NewTabIndicator } from '../../components/NewTabIndicator';
import { repeatLabel } from '../../calendar/repeat';
import './ChurchPages.css';

const uploads = 'https://rccgsouthampton.org/wp-content/uploads';
const albums = [
  ['2022 International Sunday', '2022IntlSunday-279.jpg', '1'],
  ['2022 Baptism', '2022_Baptism-115.jpg', '5'],
  ['2022 Mothers Day', '2022_Mothers-107.jpg', '3'],
  ['2022 Just Praise', 'JustPraise-181.jpg', '4'],
  ['16th Year Anniversary', 'OOL_16th-169.jpg', '6'],
];
const leaders = [
  ['Pastor Temi Oloruntuyi', 'Parish Pastor', 'WhatsApp-Image-2023-01-08-at-3.31.47-PM.jpeg'],
  ['Pastor Mrs. Yemi Oloruntuyi', 'Pastor', 'WhatsApp-Image-2023-01-08-at-3.34.55-PM.jpeg'],
  ['Minister Ife Abimbola', 'Minister', 'WhatsApp-Image-2023-01-08-at-3.46.35-PM.jpeg'],
  ['Deacon Morenikeji Bello', 'Deacon', 'WhatsApp-Image-2023-01-08-at-6.54.35-PM.jpeg'],
];

export function Visit() {
  const {
    content: { services, livestream },
    livestreamStatus,
  } = useContent();
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Plan your visit">
        <h1>Come as you are.</h1>
        <p>
          We&apos;d love to welcome you to Oasis of Life, whether you&apos;re joining us in
          Southampton or online.
        </p>
        <div className="visit-quick-links">
          <a href="#service-times">Service times</a>
          <a href="#directions">Directions</a>
          <Link to="/live">Watch online</Link>
        </div>
      </div>
      <VisitWelcome />
      <section className="section visit-grid" id="directions">
        <div>
          <h2>Find us in Southampton</h2>
          <p>{church.address}</p>
          <p>
            <ChurchPhoneLink className="link" />
          </p>
          <a
            className="btn"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(church.address)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions <NewTabIndicator />
          </a>
        </div>
        <iframe
          className="visit-map"
          title="Map of Oasis of Life Southampton"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(church.address)}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </section>
      <section className="section visit-services" id="service-times">
        <h2>Worship with us</h2>
        <p>Every service is in person and streamed online, unless stated otherwise.</p>
        <div className="cards">
          {services.map((service) => (
            <article className="service-card" key={service.id}>
              {service.day && <p className="service-day">{service.day}</p>}
              <h3>{service.name}</h3>
              {service.times
                .split('\n')
                .filter(Boolean)
                .map((time) => (
                  <p className="time" key={time}>
                    {time}
                  </p>
                ))}
              {service.exception && <p className="muted">{service.exception}</p>}
              {(service.where || service.online) && (
                <div className="service-tile-where">
                  {service.where && (
                    <p>
                      <MapPin size={16} aria-hidden="true" />
                      {service.where}
                    </p>
                  )}
                  {service.online
                    ?.split('\n')
                    .filter((line) => line && !/zoom/i.test(line))
                    .map((line) => (
                      <p key={line}>
                        <MonitorPlay size={16} aria-hidden="true" />
                        {line}
                      </p>
                    ))}
                </div>
              )}
            </article>
          ))}
        </div>
        {livestreamStatus === 'ready' && livestream.enabled ? (
          <Link className="btn" to="/live">
            Join us live
          </Link>
        ) : (
          <Link className="link" to="/live">
            Watch online
          </Link>
        )}
      </section>
    </>
  );
}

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

export function AnnouncementDetail() {
  const { id } = useParams();
  const {
    announcements,
    announcementsStatus,
    retryCommunity,
    content: { events },
  } = useContent();
  const announcement = announcements.find((item) => item.id === id);
  const eventPath = announcementEventPath(announcement?.eventId, events);
  return (
    <article className="section page-top event-detail">
      <Link className="link" to="/events">
        All announcements and events
      </Link>
      {announcementsStatus === 'loading' ? (
        <Loading>Loading announcement…</Loading>
      ) : announcementsStatus === 'error' ? (
        <p role="alert">
          Could not load this announcement.{' '}
          <button className="btn btn-small" type="button" onClick={retryCommunity}>
            Try again
          </button>
        </p>
      ) : !announcement ? (
        <>
          <h1>Announcement unavailable</h1>
          <p>
            {announcementsStatus === 'unavailable'
              ? 'Announcement details are not currently available.'
              : 'This announcement is no longer available.'}
          </p>
        </>
      ) : (
        <>
          <h1>{announcement.title}</h1>
          {(announcement.date || announcement.time || announcement.location) && (
            <div className="announcement-detail-meta">
              {(announcement.date || announcement.time) && (
                <p className="event-detail-date">
                  <Clock size={18} aria-hidden="true" />
                  <span>
                    {announcement.date && (
                      <>
                        <span className="sr-only">Date: </span>
                        <time dateTime={announcement.date}>
                          {formatEventDate(announcement.date)}
                        </time>
                      </>
                    )}
                    {announcement.date && announcement.time && <span aria-hidden="true"> · </span>}
                    {announcement.time && (
                      <>
                        <span className="sr-only"> Time: </span>
                        <time dateTime={announcement.time}>{announcement.time}</time>
                      </>
                    )}
                  </span>
                </p>
              )}
              {announcement.location && (
                <p>
                  <MapPin size={18} aria-hidden="true" />
                  <span>
                    <span className="sr-only">Location: </span>
                    {announcement.location}
                  </span>
                </p>
              )}
            </div>
          )}
          {announcement.imageUrl && isStreamUrl(announcement.imageUrl) && (
            <img
              className="event-detail-image"
              src={announcement.imageUrl}
              alt={announcement.imageAlt ?? ''}
            />
          )}
          <p className="announcement-body">{announcement.body}</p>
          {eventPath && (
            <p>
              <Link className="link" to={eventPath}>
                View event details
              </Link>
            </p>
          )}
        </>
      )}
    </article>
  );
}

export function Gallery() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Gallery">
        <h1>Life together.</h1>
        <p>A glimpse of worship, celebration and community at Oasis of Life.</p>
      </div>
      <section className="section">
        <h2>From the gallery</h2>
        <div className="gallery-grid">
          {albums.map(([title, image, id]) => (
            <a
              className="gallery-item"
              key={id}
              href={`https://rccgsouthampton.org/photo-gallery/?type_0=gallery&album_gallery_id_0=${id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={`${uploads}/photo-gallery/thumb/${image}`} alt="" loading="lazy" />
              <strong>
                {title} <NewTabIndicator />
              </strong>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

export function Pastors() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Our leaders">
        <h1>Meet our church leaders.</h1>
        <p>Get to know the people serving the Oasis of Life family.</p>
      </div>
      <section className="section">
        <div className="pastor-intro">
          <h2>A welcome from our parish pastor</h2>
          <p>“Oasis of Life, RCCG Southampton is a place for you to feel at home.”</p>
          <a
            className="link"
            href="https://rccgsouthampton.org/meet-our-pastor/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read the pastor’s welcome <NewTabIndicator />
          </a>
        </div>
        <div className="leader-grid">
          {leaders.map(([name, role, image]) => (
            <article key={name}>
              <img src={`${uploads}/2023/01/${image}`} alt={name} loading="lazy" />
              <h3>{name}</h3>
              <p className="muted">{role}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
