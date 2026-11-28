import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import { ContentEditor } from '../components/ContentEditor'
import { useContent } from '../content/ContentContext'
import { formatEventDate } from '../content/events'
import { isStreamUrl } from '../content/livestream'
import { getGroupAccess } from '../content/groupAccess'
import type { Entry } from '../content/schema'
import { sampleAnnouncement } from '../data/announcements'
import { communityApiEnabled } from '../content/community'
import { LiveEvents } from '../components/LiveEvents'
import { LiveAnnouncements } from '../components/LiveAnnouncements'
import { useAuth } from '../auth/useAuth'
import './AdminDashboard.css'
import './AdminContent.css'

export function AdminGroups({ kind = 'groups' }: { kind?: 'groups' | 'departments' }) {
  const { content } = useContent()
  const items = content[kind]
  const isGroups = kind === 'groups'
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><h1>{isGroups ? 'Groups' : 'Departments'}</h1><p>{isGroups ? 'Fellowship and community across the church.' : 'The teams serving together across the church.'}</p></div><Link className="admin-outline-button" to="/admin/content">Explore content <ArrowRight size={16} aria-hidden="true" /></Link></div>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>{isGroups ? 'Fellowship groups' : 'Serving departments'}</h2><p>{items.length} {kind} · sample content</p></div></div>
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={`${isGroups ? 'Groups' : 'Departments'} table`}>
          <table className="admin-table"><thead><tr><th scope="col">Name</th><th scope="col">Description</th><th scope="col">{isGroups ? 'Access' : 'Leader'}</th></tr></thead>
            <tbody>{items.map((item) => <tr key={item.id}><th scope="row">{item.name}</th><td>{item.description}</td><td>{isGroups ? getGroupAccess(item.access)?.label ?? 'Not specified' : item.leader}</td></tr>)}</tbody>
          </table>
          {items.length === 0 && <p className="admin-empty">No sample {kind} available.</p>}
        </div>
      </section>
    </div>
  )
}

export function AdminEvents() {
  if (communityApiEnabled) return <LiveEvents />
  return <PreviewEvents />
}

function PreviewEvents() {
  const { content: { events } } = useContent()
  const [adding, setAdding] = useState(false)
  const [previews, setPreviews] = useState<Entry[]>([])
  const addPreview = (entry: Entry) => {
    setPreviews((current) => [...current, { ...entry, id: `preview-event-${current.length + 1}` }])
    setAdding(false)
  }
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><h1>Events</h1><p>Gatherings and notices for the church community.</p></div>{!adding && <button className="admin-outline-button admin-add-event" type="button" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> Add event</button>}</div>
      <p className="admin-access-notice">New events are temporary previews on this page only. They are not saved, published or shared and disappear when you leave.</p>
      {adding && <section className="admin-panel admin-event-editor"><ContentEditor section="events" entry={null} onCancel={() => setAdding(false)} onPreview={addPreview} /></section>}
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Events directory</h2><p>Sample church events and temporary previews</p></div></div>
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Events table">
          <table className="admin-table"><thead><tr><th scope="col">Event</th><th scope="col">Date</th><th scope="col">Time</th><th scope="col">Status</th></tr></thead>
            <tbody>{[...previews.map((event) => ({ event, preview: true })), ...events.map((event) => ({ event, preview: false }))].map(({ event, preview }) => <tr key={`${preview ? 'preview' : 'sample'}-${event.id}`}><th scope="row"><span className="admin-event-name">{isStreamUrl(event.image) && <img src={event.image} alt="" />}{event.title}</span></th><td>{formatEventDate(event.date)}</td><td>{event.times || 'Not specified'}</td><td>{preview ? 'Temporary preview' : 'Sample'}</td></tr>)}</tbody>
          </table>
          {events.length === 0 && previews.length === 0 && <p className="admin-empty">No sample events available.</p>}
        </div>
      </section>
    </div>
  )
}

export function AdminAnnouncements() {
  const { user } = useAuth()
  if (communityApiEnabled) return <LiveAnnouncements key={user?.id ?? 'guest'} />
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><h1>Announcements</h1><p>Updates for your church community.</p></div></div>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Announcements</h2><p>Example announcement shown on the community wall</p></div></div>
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Announcements table">
          <table className="admin-table">
            <thead><tr><th scope="col">Title</th><th scope="col">Message</th><th scope="col">Status</th></tr></thead>
            <tbody><tr><th scope="row">{sampleAnnouncement.title}</th><td>{sampleAnnouncement.text}</td><td>Sample</td></tr></tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
