import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Entry } from '../content/schema'
import { getGroupAccess } from '../content/groupAccess'
import { communityPhoto } from '../data/homeContent'

export function GroupCard({ group, className = '', to = `/groups/${group.id}`, label = 'View group' }: {
  group: Entry
  className?: string
  to?: string
  label?: ReactNode
}) {
  const access = getGroupAccess(group.access)
  return (
    <Link to={to} className={`group-card ${className}`}>
      <img className="group-card-image" src={group.image || communityPhoto} alt="" loading="lazy" />
      <div className="group-card-body">
        <h3>{group.name}</h3>
        {group.audience && <span className="group-audience">{group.audience}</span>}
        <p>{group.description}</p>
        {access && <strong className="group-access">{access.label}</strong>}
        <span className="group-card-view">{label}</span>
      </div>
    </Link>
  )
}
