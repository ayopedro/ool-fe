import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { useContent } from '../content/ContentContext'
import { eventTiming, upcomingEvents } from '../content/events'

const shortDate = (date: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))

/** One-off events coming up, with their pictures. The weekly services are left out. */
export function FeedEvents() {
  const { content, eventsStatus } = useContent()
  if (eventsStatus !== 'ready') return null
  const items = upcomingEvents(content.events).filter((event) => !event.repeat).slice(0, 4)
  if (!items.length) return null
  return <section className="feed-panel feed-events" aria-labelledby="feed-events-title">
    <div className="feed-panel-heading">
      <h2 id="feed-events-title"><CalendarDays size={18} aria-hidden="true" />Coming up</h2>
      <Link className="feed-panel-link" to="/portal/calendar">Calendar</Link>
    </div>
    <ul className="feed-events-list">{items.map((event) => {
      const timing = eventTiming(event.date)
      return <li key={event.id}><Link to={`/events/${encodeURIComponent(event.id)}`}>
        {event.image ? <img src={event.image} alt={event.imageAlt || ''} loading="lazy" decoding="async" />
          : <span className="feed-events-date" aria-hidden="true"><strong>{Number(event.date.slice(8))}</strong>{new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(`${event.date}T00:00:00Z`))}</span>}
        <span className="feed-events-text">
          <strong>{event.title}</strong>
          <small>{timing.today ? 'Today' : timing.label === 'Tomorrow' ? 'Tomorrow' : shortDate(event.date)}{event.times ? ` · ${event.times}` : ''}</small>
        </span>
      </Link></li>
    })}</ul>
  </section>
}
