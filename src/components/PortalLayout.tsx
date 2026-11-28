import { Link, NavLink, Navigate, Outlet } from 'react-router-dom'
import { useAuth, type Role } from '../auth/AuthContext'

const links: Record<Role, { to: string; label: string; end?: boolean }[]> = {
  member: [
    { to: '/portal', label: 'Dashboard', end: true },
    { to: '/portal/groups', label: 'My groups' },
    { to: '/portal/giving', label: 'Giving' },
  ],
  admin: [
    { to: '/admin', label: 'Overview', end: true },
    { to: '/admin/members', label: 'Members' },
    { to: '/admin/groups', label: 'Groups' },
    { to: '/admin/events', label: 'Events' },
  ],
}

export function PortalLayout({ role }: { role: Role }) {
  const { user, logout } = useAuth()
  if (!user || user.role !== role) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace />
  }
  return (
    <div className="portal">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">O</span>
          <span>
            Oasis of Life
            <small>{role === 'admin' ? 'Admin' : 'Member'} portal</small>
          </span>
        </Link>
        <nav aria-label="Portal">
          {links[role].map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <p>{user.name}</p>
          <button className="btn btn-ghost btn-small" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <section className="portal-main">
        <Outlet />
      </section>
    </div>
  )
}
