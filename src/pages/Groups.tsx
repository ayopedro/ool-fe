import { Link, Navigate, useParams } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { useReveal } from '../hooks/useReveal'
import { communityPhoto } from '../data/homeContent'
import { GroupCard } from '../components/GroupCard'
import { getGroupAccess } from '../content/groupAccess'
import type { DirectoryKind } from '../content/directory'
import type { Entry } from '../content/schema'
import './Groups.css'

function DirectoryState({ kind }: { kind: DirectoryKind }) {
  const { directoryStatus, retryDirectory } = useContent()
  if (directoryStatus[kind] === 'loading') return <p role="status">Loading {kind}…</p>
  if (directoryStatus[kind] !== 'ready') return <div role="alert"><p>Unable to load {kind}. Please try again.</p><button className="btn" type="button" onClick={() => retryDirectory(kind)}>Try again</button></div>
  return null
}

export function Groups({ kind = 'groups' }: { kind?: DirectoryKind }) {
  const ref = useReveal<HTMLDivElement>()
  const { content, directoryStatus } = useContent()
  const items = content[kind]
  const departments = kind === 'departments'
  return (
    <div ref={ref} className="section page-top">
      <h1 data-reveal>{departments ? 'Departments' : 'Our groups'}</h1>
      <p className="lead" data-reveal>{departments ? 'Find a place to serve alongside others in the life of the church.' : 'Find fellowship and a place to grow together.'}</p>
      <p className="directory-switch" data-reveal>{departments ? <>Looking for fellowship? <Link className="link" to="/groups">Explore groups</Link></> : <>Looking for a place to serve? <Link className="link" to="/departments">Explore departments</Link></>}</p>
      {!departments && <p className="directory-switch" data-reveal>Looking for a local gathering? <Link className="link" to="/fellowships">Explore house fellowships</Link></p>}
      <DirectoryState kind={kind} />
      {directoryStatus[kind] === 'ready' && <>
        <div className="group-grid" data-stagger>
          {items.map((g) => <GroupCard key={g.id} group={g} to={`/${kind}/${encodeURIComponent(g.id)}`} label={departments ? 'View department' : 'View group'} />)}
        </div>
        {items.length === 0 && <p className="muted">No {kind} are listed yet.</p>}
      </>}
    </div>
  )
}

export function GroupDetail({ kind = 'groups' }: { kind?: DirectoryKind }) {
  const { slug } = useParams()
  const { content, directoryStatus } = useContent()
  if (directoryStatus[kind] !== 'ready') return <div className="section page-top"><DirectoryState kind={kind} /></div>
  const g = content[kind].find((item) => item.id === slug)
  if (!g && kind === 'groups') {
    if (directoryStatus.departments !== 'ready') return <div className="section page-top"><DirectoryState kind="departments" /></div>
    if (content.departments.some((item) => item.id === slug)) return <Navigate to={`/departments/${encodeURIComponent(slug ?? '')}`} replace />
  }
  if (!g) return <Navigate to={`/${kind}`} replace />
  return <DirectoryDetail kind={kind} group={g} />
}

function DirectoryDetail({ kind, group: g }: { kind: DirectoryKind; group: Entry }) {
  const ref = useReveal<HTMLDivElement>()
  const access = kind === 'groups' ? getGroupAccess(g.access) : undefined
  return (
    <div ref={ref} style={{ '--hue': g.hue || '40' } as React.CSSProperties}>
      <section className="group-hero">
        <div className="group-hero-copy">
          <Link to={`/${kind}`} className="link">Back to all {kind}</Link>
          <h1 data-reveal>{g.name}</h1>
          {g.audience && <p className="group-audience">{g.audience}</p>}
          <p className="lead" data-reveal>{g.tagline}</p>
        </div>
        <img className="group-hero-image" src={g.image || communityPhoto} alt="" />
      </section>
      <section className="section split">
        <div className="group-detail-copy" data-reveal>
          <h2>About</h2>
          <p>{g.description}</p>
          {g.activities && <><h3>What we do</h3>
            <ul>{g.activities.split('\n').filter(Boolean).map((a, index) => <li key={index}>{a}</li>)}</ul>
          </>}
        </div>
        <aside className="card" data-reveal>
          <h3>{access?.label ?? 'Get involved'}</h3>
          {g.leader && <p><strong>Led by:</strong> {g.leader}</p>}
          <p>{access?.description ?? 'Contact the church to find out how to get involved.'}</p>
          <a className="btn" href="tel:+442382549777">Call the church</a>
        </aside>
      </section>
    </div>
  )
}
