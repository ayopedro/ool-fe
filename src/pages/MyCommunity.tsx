import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
    <h1>My groups and fellowships</h1>
    <p>See your memberships and pending requests.</p>
    {error && <p role="alert">{error} <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
    {!data && !error && <p role="status">Loading your community…</p>}
    {data && <>
      <section><h2>My groups</h2>{data.groups.length ? <ul>{data.groups.map((group) => <li key={group.id}><Link to={`/groups/${encodeURIComponent(group.slug ?? group.id)}`}>{group.name}</Link></li>)}</ul> : <p>You have not joined any groups.</p>}<Link className="link" to="/groups">Browse groups</Link></section>
      <section><h2>Group requests</h2>{data.groupRequests.length ? <ul>{data.groupRequests.map(({ group }) => <li key={group.id}><Link to={`/groups/${encodeURIComponent(group.slug ?? group.id)}`}>{group.name}</Link> — pending</li>)}</ul> : <p>No pending group requests.</p>}</section>
      <section><h2>My fellowships</h2>{data.fellowships.length ? <ul>{data.fellowships.map((item) => <li key={item.id}><Link to={`/fellowships/${encodeURIComponent(item.id)}`}>{item.name}</Link> — {item.area}</li>)}</ul> : <p>You have not joined any fellowships.</p>}<Link className="link" to="/fellowships">Browse fellowships</Link></section>
      <section><h2>Fellowship requests</h2>{data.fellowshipRequests.length ? <ul>{data.fellowshipRequests.map(({ fellowship }) => <li key={fellowship.id}><Link to={`/fellowships/${encodeURIComponent(fellowship.slug)}`}>{fellowship.name}</Link> — pending</li>)}</ul> : <p>No pending fellowship requests.</p>}</section>
    </>}
  </div>
}
