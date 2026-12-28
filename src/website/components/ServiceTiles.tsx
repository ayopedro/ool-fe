import { Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, MonitorPlay } from 'lucide-react';
import { useContent } from '../../common/content/ContentContext';

/** Each regular service: when, where and how to join online. */
export function ServiceTiles() {
  const {
    content: { services },
  } = useContent();
  return (
    <section className="section" id="visit">
      <div className="section-heading" data-reveal>
        <h2>Join us this week.</h2>
        <p className="muted">
          Join us in person or online for every service, unless stated otherwise.
        </p>
      </div>
      <div className="service-grid" data-stagger>
        {services.map((s, index) => (
          <article
            className={`service-tile${index === 0 ? ' service-tile-featured' : ''}`}
            key={s.id}
            style={{ '--i': index } as React.CSSProperties}
          >
            <div className="service-tile-top">
              {s.day ? (
                <span className="service-tile-day">
                  <span aria-hidden="true">{s.day.slice(0, 3)}</span>
                  <span className="sr-only">{s.day}</span>
                </span>
              ) : (
                <span className="service-tile-day" aria-hidden="true">
                  <CalendarDays size={24} />
                </span>
              )}
            </div>
            <h3>{s.name}</h3>
            {s.exception && <p className="service-tile-note">{s.exception}</p>}
            <ul className="service-tile-times">
              {s.times
                .split('\n')
                .filter(Boolean)
                .map((t) => (
                  <li key={t}>
                    <Clock size={16} aria-hidden="true" />
                    {t}
                  </li>
                ))}
            </ul>
            {(s.where || s.online) && (
              <div className="service-tile-where">
                {s.where && (
                  <p>
                    <MapPin size={16} aria-hidden="true" />
                    {s.where}
                  </p>
                )}
                {s.online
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
      <p className="center" data-reveal>
        <Link className="link" to="/visit">
          Plan your visit
        </Link>
      </p>
    </section>
  );
}
