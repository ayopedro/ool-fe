import { useContent } from '../../common/content/ContentContext';
import { Link } from 'react-router-dom';
import { VisitWelcome } from '../components/VisitWelcome';
import { church } from '../../common/data/site';
import { ChurchPhoneLink } from '../../common/settings/components/ChurchPhone';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import { MapPin, MonitorPlay } from 'lucide-react';
import '../../common/site/pages/ChurchPages.css';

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
