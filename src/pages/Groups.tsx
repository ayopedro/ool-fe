import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { useConfirmation } from '../components/Confirmation'
import { useContent } from '../content/ContentContext'
import { useReveal } from '../hooks/useReveal'
import { usePortalPath } from '../hooks/usePortalPath'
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
  const portalPath = usePortalPath()
  const ref = useReveal<HTMLDivElement>()
  const { content, directoryStatus } = useContent()
  const items = content[kind]
  const departments = kind === 'departments'
  const isPublicSite = portalPath('/groups') === '/groups'
  return (
    <div ref={ref} className="section page-top">
      <h1 data-reveal>{departments ? 'Departments' : 'Our groups'}</h1>
      <p className="lead" data-reveal>{departments ? 'Find a place to serve alongside others in the life of the church.' : 'Find fellowship and a place to grow together.'}</p>
      {(departments || isPublicSite) && <p className="directory-switch" data-reveal>{departments ? <>Looking for fellowship? <Link className="link" to={portalPath('/groups')}>Explore groups</Link></> : <>Looking for a place to serve? <Link className="link" to="/departments">Explore departments</Link></>}</p>}
      {!departments && isPublicSite && <p className="directory-switch" data-reveal>Looking for a local gathering? <Link className="link" to={portalPath('/fellowships')}>Explore house fellowships</Link></p>}
      <DirectoryState kind={kind} />
      {directoryStatus[kind] === 'ready' && <>
        <div className="group-grid" data-stagger>
          {items.map((g) => <GroupCard key={g.id} group={g} to={portalPath(`/${kind}/${encodeURIComponent(g.id)}`)} label={departments ? 'View department' : 'View group'} />)}
        </div>
        {items.length === 0 && <p className="muted">No {kind} are listed yet.</p>}
      </>}
    </div>
  )
}

export function GroupDetail({ kind = 'groups' }: { kind?: DirectoryKind }) {
  const portalPath = usePortalPath()
  const { slug } = useParams()
  const { content, directoryStatus } = useContent()
  if (directoryStatus[kind] !== 'ready') return <div className="section page-top"><DirectoryState kind={kind} /></div>
  const g = content[kind].find((item) => item.id === slug)
  if (!g && kind === 'groups') {
    if (directoryStatus.departments !== 'ready') return <div className="section page-top"><DirectoryState kind="departments" /></div>
    if (content.departments.some((item) => item.id === slug)) return <Navigate to={`/departments/${encodeURIComponent(slug ?? '')}`} replace />
  }
  if (!g) return <Navigate to={portalPath(`/${kind}`)} replace />
  return <DirectoryDetail kind={kind} group={g} />
}

function DirectoryDetail({ kind, group: g }: { kind: DirectoryKind; group: Entry }) {
  const portalPath = usePortalPath()
  const ref = useReveal<HTMLDivElement>()
  const { user } = useAuth()
  const access = kind === 'groups' ? getGroupAccess(g.access) : undefined
  return (
    <div ref={ref} style={{ '--hue': g.hue || '40' } as React.CSSProperties}>
      <section className="group-hero">
        <div className="group-hero-copy">
          <Link to={portalPath(`/${kind}`)} className="link">Back to all {kind}</Link>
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
          {kind === 'groups' && g.backendId && (g.access === 'open' || g.access === 'closed') && <GroupMembership key={`${g.backendId}:${user?.id ?? 'anonymous'}`} id={g.backendId} access={g.access} returnTo={portalPath(`/groups/${encodeURIComponent(g.id)}`)} />}
          <a className="btn" href="tel:+442382549777">Call the church</a>
        </aside>
      </section>
    </div>
  )
}

function GroupMembership({ id, access, returnTo }: { id: string; access: string; returnTo: string }) {
  const { user, loading, request } = useAuth()
  const confirm = useConfirmation()
  const [status, setStatus] = useState<'member' | 'pending' | 'none' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!user || loading) return
    let active = true
    Promise.all([request<{ id: string }[]>('groups/mine'), request<{ group: { id: string } }[]>('groups/my-requests')])
      .then(([groups, requests]) => { if (active) { setStatus(groups.some((group) => group.id === id) ? 'member' : requests.some((item) => item.group.id === id) ? 'pending' : 'none'); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load membership.') })
    return () => { active = false }
  }, [user, loading, request, id, attempt])
  async function change() {
    if (!status || busy) return
    if (status !== 'none' && !await confirm({ message: status === 'member' ? 'Leave this group?' : 'Cancel your join request?', confirmLabel: status === 'member' ? 'Leave group' : 'Cancel request' })) return
    setBusy(true)
    setError(null)
    try {
      if (status === 'none') {
        const result = await request<{ status: 'member' | 'pending' }>(`groups/${encodeURIComponent(id)}/join`, 'POST')
        setStatus(result.status)
        toast.success(result.status === 'member' ? 'You joined the group.' : 'Your request to join was sent.')
      } else {
        await request(`groups/${encodeURIComponent(id)}/join`, 'DELETE')
        toast.success(status === 'member' ? 'You left the group.' : 'Your request was cancelled.')
        setStatus('none')
      }
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not update membership.') } finally { setBusy(false) }
  }
  if (loading) return <p role="status">Checking membership…</p>
  if (!user) return <p><Link className="link" to="/login" state={{ returnTo }}>Sign in to join</Link></p>
  return <div>
    {error && <p role="alert">{error} {!status && <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button>}</p>}
    {!status && !error && <p role="status">Checking membership…</p>}
    {status && <><p>{status === 'member' ? 'You are a member.' : status === 'pending' ? 'Your request is pending.' : ''}</p><button className="btn" type="button" disabled={busy} onClick={() => { void change() }}>{status === 'member' ? 'Leave group' : status === 'pending' ? 'Cancel request' : access === 'closed' ? 'Request to join' : 'Join group'}</button></>}
  </div>
}
