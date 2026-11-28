import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useAuth } from '../auth/AuthContext'
import { groups, services } from '../data/site'

function usePortalIntro() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.p-item', { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' })
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const o = { v: 0 }
        gsap.to(o, {
          v: Number(el.dataset.count),
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString()),
        })
      })
    }, ref)
    return () => ctx.revert()
  }, [])
  return ref
}

const myGroups = groups.slice(0, 3)

export function MemberDashboard() {
  const { user } = useAuth()
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">Hello, {user?.name.split(' ')[0]} 👋</h1>
      <div className="stats">
        <div className="card p-item"><span className="stat" data-count="3">0</span><p>Groups joined</p></div>
        <div className="card p-item"><span className="stat" data-count="12">0</span><p>Services attended this year</p></div>
        <div className="card p-item"><span className="stat" data-count="2">0</span><p>Upcoming events</p></div>
      </div>
      <h2 className="p-item">This week</h2>
      <div className="list">
        {services.map((s) => (
          <div className="list-row p-item" key={s.name}><strong>{s.name}</strong><span>{s.times.join(' · ')}</span></div>
        ))}
      </div>
    </div>
  )
}

export function MemberGroups() {
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">My groups</h1>
      <div className="list">
        {myGroups.map((g) => (
          <Link className="list-row p-item" key={g.slug} to={`/groups/${g.slug}`}>
            <strong>{g.name}</strong><span>{g.meets}</span>
          </Link>
        ))}
      </div>
      <p className="p-item"><Link to="/groups" className="link">Browse more groups →</Link></p>
    </div>
  )
}

export function MemberGiving() {
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">Giving</h1>
      <div className="card p-item">
        <p>Online giving is coming soon. Until then, please contact the church office.</p>
      </div>
    </div>
  )
}

const members = [
  { name: 'Grace Adeyemi', group: 'Women’s Ministry', status: 'Active' },
  { name: 'Daniel Okafor', group: 'Men’s Fellowship', status: 'Active' },
  { name: 'Esther Bello', group: 'Choir & Worship', status: 'Active' },
  { name: 'Samuel Obi', group: 'Youth Church', status: 'New' },
  { name: 'Ruth Mensah', group: 'Children’s Church', status: 'Inactive' },
]

export function AdminOverview() {
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">Overview</h1>
      <div className="stats">
        <div className="card p-item"><span className="stat" data-count="248">0</span><p>Members</p></div>
        <div className="card p-item"><span className="stat" data-count={groups.length}>0</span><p>Groups</p></div>
        <div className="card p-item"><span className="stat" data-count="5">0</span><p>New this month</p></div>
      </div>
      <h2 className="p-item">Recent sign-ups</h2>
      <div className="list">
        {members.slice(0, 3).map((m) => (
          <div className="list-row p-item" key={m.name}><strong>{m.name}</strong><span>{m.group}</span></div>
        ))}
      </div>
    </div>
  )
}

export function AdminMembers() {
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">Members</h1>
      <div className="list">
        {members.map((m) => (
          <div className="list-row p-item" key={m.name}>
            <strong>{m.name}</strong><span>{m.group}</span><span className={`tag tag-${m.status.toLowerCase()}`}>{m.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdminGroups() {
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">Groups</h1>
      <div className="list">
        {groups.map((g) => (
          <div className="list-row p-item" key={g.slug}><strong>{g.name}</strong><span>{g.meets}</span></div>
        ))}
      </div>
    </div>
  )
}

export function AdminEvents() {
  const ref = usePortalIntro()
  return (
    <div ref={ref}>
      <h1 className="p-item">Events</h1>
      <div className="card p-item"><p>Event management will be connected to the backend.</p></div>
    </div>
  )
}
