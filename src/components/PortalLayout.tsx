import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bell, BookOpen, CircleUserRound, Gift, HandHeart, House, Menu, UsersRound, X } from 'lucide-react'
import { churchLogo } from '../data/homeContent'
import { useAuth } from '../auth/useAuth'
import './MemberLayout.css'

const links = [
  { to: '/portal', label: 'Wall', icon: House, end: true },
  { to: '/portal/groups', label: 'My Groups', icon: UsersRound },
  { to: '/portal/sunday-school', label: 'Sunday School', icon: BookOpen },
  { to: '/portal/help-bank', label: 'Help Bank', icon: HandHeart },
  { to: '/portal/giving', label: 'Giving', icon: Gift },
]

export function PortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const { pathname } = useLocation()
  return (
    <div className="portal portal-member member-shell">
      <aside className="member-sidebar">
        <div className="member-sidebar-top">
          <Link to="/" className="brand portal-brand">
            <img className="brand-logo" src={churchLogo} alt="" />
            <span>Oasis of Life<small>Our community</small></span>
          </Link>
          <button type="button" className="member-menu-toggle" aria-expanded={menuOpen} aria-controls="member-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? 'Close menu' : 'Menu'} {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
        <nav id="member-navigation" className={`member-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Member portal">
          <p>Community</p>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={'end' in link && link.end} onClick={() => setMenuOpen(false)}><link.icon size={19} aria-hidden="true" />{link.label}</NavLink>
            ))}
          <Link className="member-website-link" to="/" onClick={() => setMenuOpen(false)}>Visit the website →</Link>
        </nav>
      </aside>
      <div className="member-workspace">
        <header className="member-topbar">
          <p>Our community <span aria-hidden="true">/</span> Member preview</p>
          <div className="member-topbar-actions">
            <NavLink className="member-icon-link" to="/portal/notifications" aria-label="Notifications" title="Notifications" onClick={() => setMenuOpen(false)}><Bell size={20} aria-hidden="true" /></NavLink>
            <NavLink className="member-icon-link" to="/portal/profile" aria-label="Profile and settings" title="Profile and settings" onClick={() => setMenuOpen(false)}><CircleUserRound size={21} aria-hidden="true" /></NavLink>
            <Link className="portal-sign-in" to="/login">{user ? 'Account / sign out' : 'Sign in'}</Link>
          </div>
        </header>
        <main className="portal-main">
          <p className="portal-preview">{pathname === '/portal/notifications'
            ? 'Other portal pages are previews. Notifications require a signed-in account.'
            : 'Preview only: this portal uses sample data and is not protected by authentication. Do not enter real information.'}</p>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
