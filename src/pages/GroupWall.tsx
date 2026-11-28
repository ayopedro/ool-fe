import { Link, Navigate, useParams } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { communityPhoto } from '../data/homeContent'
import { getGroupAccess } from '../content/groupAccess'
import './MemberWall.css'
import './GroupWall.css'

export function GroupWall() {
  const { slug } = useParams()
  const { content: { groups } } = useContent()
  const group = groups.find((item) => item.id === slug)
  if (!group) return <Navigate to="/portal/groups" replace />
  const access = getGroupAccess(group.access)
  return (
    <div className="group-wall">
      <Link className="link group-wall-back" to="/portal/groups">My Groups</Link>
      <section className="group-wall-hero">
        <img src={group.image || communityPhoto} alt="" />
        <div>
          {access && <p className="group-wall-access">{access.label}</p>}
          <h1>{group.name}</h1>
          <p>{group.description}</p>
        </div>
      </section>
      <p className="group-wall-notice">Sample group wall. This preview is public and does not show real member updates.</p>
      <section className="group-wall-feed" aria-labelledby="group-updates-heading">
        <div className="wall-section-heading">
          <div><h2 id="group-updates-heading">Group wall</h2><p>Stay connected with your group.</p></div>
          <span className="wall-sample-label">Sample updates</span>
        </div>
        <div className="wall-updates group-wall-updates">
          <article className="wall-update">
            <div className="wall-update-byline"><span className="wall-avatar" aria-hidden="true">OL</span><div><strong>Group team</strong><span>Sample welcome</span></div></div>
            <h3>Welcome to {group.name}</h3>
            <p>This is a place to share encouragement, updates and conversations with your group.</p>
          </article>
          <article className="wall-update">
            <div className="wall-update-byline"><span className="wall-avatar" aria-hidden="true">OL</span><div><strong>Group team</strong><span>Sample update</span></div></div>
            <h3>Growing together</h3>
            <p>Stay in touch and encourage one another throughout the week.</p>
          </article>
        </div>
      </section>
    </div>
  )
}
