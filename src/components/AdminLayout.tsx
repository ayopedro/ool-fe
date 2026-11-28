import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, ChevronRight, CircleUserRound, ExternalLink, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck, Users, PanelsTopLeft, X } from 'lucide-react'
import { churchLogo } from '../data/homeContent'
import { useAuth } from '../auth/useAuth'
import './AdminLayout.css'

const workspaceLinks = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
]
const moduleLinks = [
  { to: '/admin/groups', label: 'Groups' },
  { to: '/admin/departments', label: 'Departments' },
  { to: '/admin/sunday-school', label: 'Sunday School' },
  { to: '/admin/fellowship-manual', label: 'Fellowship manual' },
  { to: '/admin/prayer', label: 'Prayer wall' },
  { to: '/admin/help-bank', label: 'Help Bank' },
  { to: '/admin/media', label: 'Media' },
  { to: '/admin/announcements', label: 'Announcements' },
  { to: '/admin/newsletter', label: 'Newsletter' },
  { to: '/admin/content', label: 'Content' },
  { to: '/admin/livestream', label: 'Livestream' },
]
const administrationLinks = [
  { to: '/admin/access', label: 'Roles & access', icon: ShieldCheck },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminLayout() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [moduleOverride, setModuleOverride] = useState<{ path: string; open: boolean } | null>(null)
  const modulesOpen = moduleOverride?.path === pathname ? moduleOverride.open : moduleLinks.some((link) => link.to === pathname || (link.to === '/admin/sunday-school' && pathname === '/admin/sunday-school/manual'))
  const current = [...workspaceLinks, ...moduleLinks, ...administrationLinks].find((link) => link.to === pathname || (link.to === '/admin/sunday-school' && pathname === '/admin/sunday-school/manual'))

  async function signOut() {
    if (signingOut) return
    setSigningOut(true)
    setSignOutError(null)
    try {
      await logout()
      navigate('/login')
    } catch (failure) {
      setSignOutError(failure instanceof Error ? failure.message : 'Could not sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="portal portal-admin admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <Link to="/" className="brand admin-brand">
            <img className="brand-logo" src={churchLogo} alt="" />
            <span>Oasis of Life<small>Church workspace</small></span>
          </Link>
          <button type="button" className="admin-menu-toggle" aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? 'Close menu' : 'Menu'} {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
        <nav id="admin-navigation" className={`admin-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
          <div className="admin-nav-section">
            <p>Workspace</p>
            {workspaceLinks.map((link) => (
                <NavLink key={link.to} to={link.to} end={'end' in link && link.end} onClick={() => setMenuOpen(false)}>
                  <link.icon className="admin-nav-icon" size={18} aria-hidden="true" />{link.label}
                </NavLink>
            ))}
            <button type="button" className="admin-module-toggle" aria-expanded={modulesOpen} aria-controls="admin-modules" onClick={() => setModuleOverride({ path: pathname, open: !modulesOpen })}>
              <PanelsTopLeft className="admin-nav-icon" size={18} aria-hidden="true" />Modules {modulesOpen ? <ChevronDown className="admin-module-chevron" size={16} aria-hidden="true" /> : <ChevronRight className="admin-module-chevron" size={16} aria-hidden="true" />}
            </button>
            <div id="admin-modules" className="admin-module-links" hidden={!modulesOpen}>
              {moduleLinks.map((link) => <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>{link.label}</NavLink>)}
            </div>
          </div>
          <div className="admin-nav-section">
            <p>Administration</p>
            {administrationLinks.map((link) => <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}><link.icon className="admin-nav-icon" size={18} aria-hidden="true" />{link.label}</NavLink>)}
          </div>
          <Link className="admin-website-link" to="/"><ExternalLink size={18} aria-hidden="true" /><span>View website</span></Link>
        </nav>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <p>Church workspace <span aria-hidden="true">/</span> <strong>{current?.label ?? 'Overview'}</strong></p>
          {user ? <div className="admin-account-actions">
            <Link className="admin-account-icon" to="/login" aria-label="Account" title="Account"><CircleUserRound size={21} aria-hidden="true" /></Link>
            <button className="admin-account-icon" type="button" aria-label={signingOut ? 'Signing out' : 'Sign out'} title="Sign out" disabled={signingOut} onClick={signOut}><LogOut size={20} aria-hidden="true" /></button>
          </div> : <Link className="admin-preview-badge" to="/login">Sign in</Link>}
        </header>
        <main className="portal-main admin-main">
          {signOutError && <p className="admin-preview-notice" role="alert">{signOutError}</p>}
          {pathname === '/admin/newsletter' &&
            <p className="admin-preview-notice">Newsletters are sent to confirmed subscribers through the backend. Sending requires the newsletter permission.</p>}
          {(pathname === '/admin/fellowship-manual' || pathname === '/admin/sunday-school/manual') &&
            <p className="admin-preview-notice">Manual changes are shared and visible to everyone.</p>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
