import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useContent } from '../content/ContentContext'
import { GroupCard } from '../components/GroupCard'
import './Groups.css'
import './MemberGroups.css'

function usePortalIntro() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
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
      })
    }, ref)
    return () => ctx.revert()
  }, [])
  return ref
}

export function MemberGroups() {
  const ref = usePortalIntro()
  const { content: { groups } } = useContent()
  const myGroups = groups.slice(0, 3)
  return (
    <div className="member-groups" ref={ref}>
      <div className="member-groups-heading p-item">
        <div><h1>My Groups</h1><p>Find connection, encouragement and a place to grow together.</p></div>
        <Link to="/groups" className="member-groups-browse">Browse all groups</Link>
      </div>
      <p className="member-groups-notice p-item">Example groups shown in this public preview.</p>
      <p className="member-groups-notice p-item"><Link className="link" to="/fellowships">Find a house fellowship</Link></p>
      {myGroups.length ? (
        <div className="group-grid member-group-grid">
          {myGroups.map((group) => <GroupCard className="p-item" key={group.id} group={group} to={`/portal/groups/${group.id}`} label={<><span className="member-group-symbol" aria-hidden="true">👋</span>Come on in <span className="member-group-wall-label">Group wall</span></>} />)}
        </div>
      ) : <p className="muted">No example groups to show yet.</p>}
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
