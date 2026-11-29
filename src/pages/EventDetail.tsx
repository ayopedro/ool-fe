import { Link, useParams } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { usePortalPath } from '../hooks/usePortalPath'
import { formatEventDate } from '../content/events'
import { isStreamUrl } from '../content/livestream'
import './ChurchPages.css'

export function EventDetail() {
  const portalPath = usePortalPath()
  const { id } = useParams()
  const { content: { events }, eventsStatus, retryCommunity } = useContent()
  const event = events.find((item) => item.id === id)
  if (eventsStatus === 'loading') return <p className="section page-top" role="status">Loading event…</p>
  if (eventsStatus === 'error') return <p className="section page-top" role="alert">Could not load this event. <button type="button" onClick={retryCommunity}>Try again</button></p>
  if (!event) return <article className="section page-top"><Link className="link" to={portalPath('/events')}>All events</Link><h1>Event unavailable</h1><p>{eventsStatus === 'unavailable' ? 'Event details are not currently available.' : 'This event is no longer available.'}</p></article>
  return (
    <article className="section page-top event-detail">
      <Link className="link" to={portalPath('/events')}>All events</Link>
      <h1>{event.title}</h1>
      <p className="event-detail-date"><time dateTime={event.date}>{formatEventDate(event.date)}</time> · {event.times}</p>
      {event.location && <p>{event.location}</p>}
      {isStreamUrl(event.image) && <img className="event-detail-image" src={event.image} alt={event.imageAlt || ''} />}
      {event.description && <p>{event.description}</p>}
      <div className="event-detail-actions">
        <h2>Planning to join us?</h2>
        <p>Contact the church for event details, including whether registration is needed.</p>
        <div className="event-detail-links">
          {isStreamUrl(event.registrationUrl) && <a className="btn" href={event.registrationUrl} target="_blank" rel="noopener noreferrer">Register <span className="external-note">(opens in a new tab)</span></a>}
          {isStreamUrl(event.calendarUrl) && <a className="btn btn-ghost" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">Add to calendar <span className="external-note">(opens in a new tab)</span></a>}
          <a className="link" href="tel:+442382549777">Call the church</a>
        </div>
        {!event.registrationUrl && !event.calendarUrl && <p className="muted small">No registration or calendar links have been provided for this event.</p>}
        {((event.registrationUrl && !isStreamUrl(event.registrationUrl)) || (event.calendarUrl && !isStreamUrl(event.calendarUrl))) && <p className="muted small">An event link is invalid. Please contact the church for details.</p>}
      </div>
    </article>
  )
}
