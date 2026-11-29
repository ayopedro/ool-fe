import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, UsersRound, House } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import './MemberGroups.css'

type Group = { id: string; slug: string | null; name: string }
type Fellowship = { id: string; name: string; area: string }
type Memberships = {
  groups: Group[]
  groupRequests: { group: Group }[]
  fellowships: Fellowship[]
  fellowshipRequests: { fellowship: { id: string; slug: string; name: string; area: string } }[]
}

export function MyCommunity() {
  const { user } = useAuth()
  return user ? <CommunityMemberships key={user.id} /> : null
}

function CommunityMemberships() {
  const { user, request } = useAuth()
  const [data, setData] = useState<Memberships | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!user) return
    let active = true
    Promise.all([
      request<Group[]>('groups/mine'),
      request<{ group: Group }[]>('groups/my-requests'),
      request<Fellowship[]>('fellowships/mine'),
      request<Memberships['fellowshipRequests']>('fellowships/my-requests'),
    ]).then(([groups, groupRequests, fellowships, fellowshipRequests]) => {
      if (active) { setData({ groups, groupRequests, fellowships, fellowshipRequests }); setError(null) }
    }).catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load your community.') })
    return () => { active = false }
  }, [user, request, attempt])
  return <div className="my-community">
    <header className="my-community-header">
      <h1>My groups and fellowships</h1>
      <p>Your places to connect, grow and belong.</p>
    </header>
    {error && <p role="alert">{error} <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
    {!data && !error && <p role="status">Loading your community…</p>}
    {data && <div className="my-community-grid">
      <section className="my-community-panel">
        <div className="my-community-panel-heading"><span className="my-community-icon"><UsersRound size={22} aria-hidden="true" /></span><div><h2>My groups</h2><p>Share interests and grow together.</p></div></div>
        {data.groups.length ? <ul>{data.groups.map((group) => <li key={group.id}><Link to={`/portal/groups/${encodeURIComponent(group.slug ?? group.id)}`}>{group.name}<ArrowRight size={17} aria-hidden="true" /></Link></li>)}</ul> : <p className="my-community-empty">You have not joined any groups yet.</p>}
        <Link className="my-community-browse" to="/portal/groups">Browse groups <ArrowRight size={17} aria-hidden="true" /></Link>
        <div className="my-community-requests"><h3>Group requests</h3>{data.groupRequests.length ? <ul>{data.groupRequests.map(({ group }) => <li key={group.id}><Link to={`/portal/groups/${encodeURIComponent(group.slug ?? group.id)}`}>{group.name}<span>Pending</span></Link></li>)}</ul> : <p>No pending requests.</p>}</div>
      </section>
      <section className="my-community-panel">
        <div className="my-community-panel-heading"><span className="my-community-icon"><House size={22} aria-hidden="true" /></span><div><h2>My fellowships</h2><p>Find community close to home.</p></div></div>
        {data.fellowships.length ? <ul>{data.fellowships.map((item) => <li key={item.id}><Link to={`/portal/fellowships/${encodeURIComponent(item.id)}`}><span>{item.name}<small>{item.area}</small></span><ArrowRight size={17} aria-hidden="true" /></Link></li>)}</ul> : <p className="my-community-empty">You have not joined any fellowships yet.</p>}
        <Link className="my-community-browse" to="/portal/fellowships">Browse fellowships <ArrowRight size={17} aria-hidden="true" /></Link>
        <div className="my-community-requests"><h3>Fellowship requests</h3>{data.fellowshipRequests.length ? <ul>{data.fellowshipRequests.map(({ fellowship }) => <li key={fellowship.id}><Link to={`/portal/fellowships/${encodeURIComponent(fellowship.id)}`}>{fellowship.name}<span>Pending</span></Link></li>)}</ul> : <p>No pending requests.</p>}</div>
      </section>
    </div>}
  </div>
}
