import { useState } from 'react'
import { Link } from 'react-router-dom'
import './PortalActivity.css'

const examples = [
  { id: 'group', title: 'A new group update', detail: 'Your group has shared an example update.', link: '/portal/groups', label: 'Explore groups' },
  { id: 'event', title: 'An upcoming church event', detail: 'See what is happening in the church community.', link: '/events', label: 'Explore events' },
  { id: 'profile', title: 'Complete your profile', detail: 'See the optional details you could add to your profile.', link: '/portal/profile', label: 'View profile' },
]

export function Notifications() {
  const [read, setRead] = useState<string[]>([])
  return (
    <div className="portal-activity">
      <h1>Notifications</h1>
      <p>Stay up to date with your church community.</p>
      <p className="activity-notice">Fictional examples only. Read status is temporary; no notifications are sent or saved.</p>
      <div className="activity-heading"><h2>Recent activity</h2><button type="button" disabled={read.length === examples.length} onClick={() => setRead(examples.map((item) => item.id))}>Mark examples as read</button></div>
      <div className="activity-list">{examples.map((item) => {
        const isRead = read.includes(item.id)
        return <article className="activity-card" key={item.id}>
          <div><span className="activity-status">{isRead ? 'Read · preview' : 'Unread · sample'}</span><h3>{item.title}</h3><p>{item.detail}</p><Link className="link" to={item.link}>{item.label} →</Link></div>
          <button type="button" onClick={() => setRead((current) => isRead ? current.filter((id) => id !== item.id) : [...current, item.id])}>{isRead ? 'Mark unread' : 'Mark read'}</button>
        </article>
      })}</div>
    </div>
  )
}
