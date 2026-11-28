import { Link, Navigate, useParams } from 'react-router-dom'
import { getGroup, groups } from '../data/site'
import { useReveal } from '../hooks/useReveal'

export function Groups() {
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} className="section page-top">
      <h1 data-reveal>Groups &amp; ministries</h1>
      <p className="lead" data-reveal>Every person has a place to serve and grow. Pick a group to learn more.</p>
      <div className="group-grid" data-stagger>
        {groups.map((g) => (
          <Link key={g.slug} to={`/groups/${g.slug}`} className="group-card" style={{ '--hue': g.hue } as React.CSSProperties}>
            <h3>{g.name}</h3>
            <p>{g.tagline}</p>
            <span className="muted">{g.meets}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function GroupDetail() {
  const { slug } = useParams()
  const ref = useReveal<HTMLDivElement>()
  const g = getGroup(slug)
  if (!g) return <Navigate to="/groups" replace />
  return (
    <div ref={ref} style={{ '--hue': g.hue } as React.CSSProperties}>
      <section className="group-hero">
        <Link to="/groups" className="link">← All groups</Link>
        <h1 data-reveal>{g.name}</h1>
        <p className="lead" data-reveal>{g.tagline}</p>
      </section>
      <section className="section split">
        <div data-reveal>
          <h2>About</h2>
          <p>{g.description}</p>
          <h3>What we do</h3>
          <ul>
            {g.activities.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
        <aside className="card" data-reveal>
          <h3>Get involved</h3>
          <p><strong>Meets:</strong> {g.meets}</p>
          <p><strong>Led by:</strong> {g.leader}</p>
          <Link className="btn" to="/login">Sign in to join</Link>
        </aside>
      </section>
    </div>
  )
}
