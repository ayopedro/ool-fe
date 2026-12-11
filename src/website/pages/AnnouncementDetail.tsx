import { useParams, Link } from 'react-router-dom';
import { useContent } from '../../common/content/ContentContext';
import { announcementEventPath } from '../../common/content/announcementEvent';
import { Loading } from '../../common/components/Loading';
import { Clock, MapPin } from 'lucide-react';
import { formatEventDate } from '../../common/content/events';
import { isStreamUrl } from '../../common/content/livestream';
import '../../common/site/pages/ChurchPages.css';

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
