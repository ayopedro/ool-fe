import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sampleMembers } from '../data/adminMembers'
import { LivePeople } from '../members/LivePeople'
import { useAuth } from '../auth/useAuth'
import './MemberWall.css'
import './PersonWall.css'

export function People() {
  const { user } = useAuth()
  if (import.meta.env.VITE_MEMBERS_API_ENABLED === 'true') return <LivePeople key={user?.id ?? 'anonymous'} />
  return <PreviewPeople />
}

function PreviewPeople() {
  const [query, setQuery] = useState('')
  const search = query.trim().toLocaleLowerCase()
  const people = sampleMembers.filter((member) => member.name.toLocaleLowerCase().includes(search))
  return (
    <div className="people-directory">
      <h1>People</h1>
      <p>Find a sample member’s wall and share a little encouragement.</p>
      <label>Search people<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name" /></label>
      <p className="sr-only" role="status">{people.length} {people.length === 1 ? 'person' : 'people'} shown</p>
      {people.length ? <div className="people-list">{people.map((person) => (
        <Link key={person.id} to={`/portal/members/${person.id}`}>
          <span className="wall-avatar" aria-hidden="true">{person.name.split(' ').map((part) => part[0]).join('')}</span>
          <span><strong>{person.name}</strong><small>Example member</small></span><span aria-hidden="true">→</span>
        </Link>
      ))}</div> : <p className="people-empty">No sample members match your search.</p>}
    </div>
  )
}
