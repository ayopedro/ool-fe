import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Gift, HandHeart, MapPin, Users } from 'lucide-react';
import { useContent } from '../../common/content/ContentContext';
import { upcomingEvents } from '../../common/content/events';
import { spanLabel } from '../../common/content/eventSpan';
import '../../common/site/pages/ChurchPages.css';
import './Csr.css';
import { STARTER_INITIATIVES, iconFor } from '../csrInitiatives';

/** Christian social responsibility: the church's outreach across Southampton. */
export function Csr() {
  const {
    content: { csr, events },
  } = useContent();
  const initiatives = csr.length ? csr : STARTER_INITIATIVES;
  const csrEvents = upcomingEvents(events).filter((event) => event.isCsr === 'yes');
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Christian social responsibility">
        <h1>Faith in action.</h1>
        <p>
          Loving our neighbours across Southampton in practical ways, because Jesus first loved us.
        </p>
      </div>
      <section className="section csr-intro">
        <div>
          <h2>Serving our city</h2>
          <p>
            Christian social responsibility (CSR) is how Oasis of Life shows God&rsquo;s love beyond
            Sunday: caring for families, sharing hope at Christmas and putting the Word into young
            hands. Everyone can be part of it, whether you give, volunteer or pray.
          </p>
        </div>
        <blockquote className="give-verse">
          “Let us not love with words or speech but with actions and in truth.”{' '}
          <cite>1 John 3:18</cite>
        </blockquote>
      </section>
      <section className="section csr-initiatives" aria-labelledby="csr-initiatives">
        <h2 id="csr-initiatives">Our initiatives</h2>
        <div className="csr-grid">
          {initiatives.map((item) => {
            const Icon = iconFor(item.title);
            return (
              <article className="csr-card" key={item.id}>
                {item.image ? (
                  <img src={item.image} alt={item.imageAlt || ''} loading="lazy" />
                ) : (
                  <span className="csr-card-icon" aria-hidden="true">
                    <Icon size={28} />
                  </span>
                )}
                <div>
                  <h3>{item.title}</h3>
                  {item.when && (
                    <p className="csr-when">
                      <CalendarDays size={14} aria-hidden="true" />
                      {item.when}
                    </p>
                  )}
                  <p className="csr-summary">{item.summary}</p>
                  {item.description && <p>{item.description}</p>}
                  {item.howToHelp && (
                    <p className="csr-help">
                      <strong>How you can help:</strong> {item.howToHelp}
                    </p>
                  )}
                  {item.link && (
                    <a
                      className="btn btn-small csr-link"
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.linkLabel || 'Visit the website'}
                      <ArrowUpRight size={15} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="section csr-events" aria-labelledby="csr-events">
        <h2 id="csr-events">Upcoming outreach</h2>
        {csrEvents.length === 0 ? (
          <p className="muted">
            New outreach dates will appear here. Follow our{' '}
            <Link className="link" to="/events">
              events
            </Link>{' '}
            for everything coming up.
          </p>
        ) : (
          <div className="csr-event-list">
            {csrEvents.map((event) => (
              <Link
                className="csr-event"
                key={event.id}
                to={`/events/${encodeURIComponent(event.id)}`}
              >
                <span className="csr-event-date" aria-hidden="true">
                  <strong>{new Date(`${event.date}T12:00:00`).getDate()}</strong>
                  {new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(
                    new Date(`${event.date}T12:00:00`),
                  )}
                </span>
                <span>
                  <strong>{event.title}</strong>
                  <small>
                    {spanLabel(event.date, event.endDate)} · {event.times}
                    {event.location ? (
                      <>
                        {' '}
                        · <MapPin size={12} aria-hidden="true" />
                        {event.location}
                      </>
                    ) : null}
                  </small>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="section csr-involved" aria-labelledby="csr-involved">
        <h2 id="csr-involved">Get involved</h2>
        <div className="csr-ways">
          <Link to="/care">
            <Users size={22} aria-hidden="true" />
            <strong>Volunteer</strong>
            <span>Join a team on the day, sort donations or drive deliveries.</span>
          </Link>
          <Link to="/give">
            <Gift size={22} aria-hidden="true" />
            <strong>Give</strong>
            <span>Support outreach with a donation for families in need.</span>
          </Link>
          <Link to="/prayer">
            <HandHeart size={22} aria-hidden="true" />
            <strong>Pray</strong>
            <span>Pray for the families and schools we serve.</span>
          </Link>
        </div>
      </section>
    </>
  );
}
