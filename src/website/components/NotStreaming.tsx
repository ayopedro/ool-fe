import { Link } from 'react-router-dom';
import { ArrowRight, Clock, PlayCircle } from 'lucide-react';
import type { Entry } from '../../common/content/schema';
import { formatEventDate } from '../../common/content/events';

/** The watch page while nothing is live: where to catch up and when to come back. */
export function NotStreaming({ latest }: { latest?: Entry }) {
  return (
    <div className="watch-offline watch-off-air">
      <div className="watch-off-air-main">
        <p className="watch-status">
          <span aria-hidden="true" />
          Off air
        </p>
        <h2>We&rsquo;re not streaming right now.</h2>
        <p>
          When a service goes live it will play right here. Until then, catch up on a recent message
          or plan to join us in person.
        </p>
        <div className="watch-off-air-actions">
          <Link className="btn btn-light" to="/visit#service-times">
            <Clock size={16} aria-hidden="true" />
            Service times
          </Link>
          <Link className="watch-external" to="/prayer">
            Send a prayer request
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <Link
        className="watch-latest"
        to={latest ? `/messages/recordings/${latest.id}` : '/messages'}
      >
        <span className="watch-latest-image">
          {/* Without a thumbnail, the church from the back, blurred: no faces. */}
          <img
            src={latest?.image || '/assets/church-cross-section-right-back-2000.jpg'}
            alt=""
            loading="lazy"
            className={latest?.image ? undefined : 'watch-latest-fallback'}
          />
          <PlayCircle size={24} aria-hidden="true" />
        </span>
        <span className="watch-latest-copy">
          <small>{latest ? 'Latest message' : 'Messages'}</small>
          <strong>{latest ? latest.title : 'Catch up on recent sermons'}</strong>
          {latest?.date && <time dateTime={latest.date}>{formatEventDate(latest.date)}</time>}
          <span className="watch-latest-cta">
            {latest ? 'Watch now' : 'Browse messages'}
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </div>
  );
}
