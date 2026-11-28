import { Link, Navigate, useParams } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { formatEventDate } from '../content/events'
import { isStreamUrl } from '../content/livestream'
import './ChurchPages.css'

export function EventDetail() {
  const { id } = useParams()
  const { content: { events } } = useContent()
  const event = events.find((item) => item.id === id)
  if (!event) return <Navigate to="/events" replace />
  return (
    <article className="section page-top event-detail">
      <Link className="link" to="/events">All events</Link>
      <h1>{event.title}</h1>
      <p className="event-detail-date"><time dateTime={event.date}>{formatEventDate(event.date)}</time> · {event.times}</p>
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
