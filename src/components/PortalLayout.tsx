import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, CircleUserRound, LogOut, Menu, MessageSquareHeart, UsersRound, X } from 'lucide-react'
import { churchLogo } from '../data/homeContent'
import { useAuth } from '../auth/useAuth'
import { counsellingEnabled } from '../counselling/api'
import { testimoniesEnabled } from '../testimonies/api'
import './MemberLayout.css'

export function PortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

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
    <div className="portal portal-member member-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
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
          {import.meta.env.VITE_MEMBERS_API_ENABLED === 'true' && !loading && (user?.role === 'member' || user?.role === 'admin') && <>
            <p>Community</p>
            <NavLink to="/portal/people" onClick={() => setMenuOpen(false)}><UsersRound size={19} aria-hidden="true" />People</NavLink>
          </>}
          {counsellingEnabled && !loading && user?.role === 'admin' && user.scopes.includes('counselling:read') && <NavLink to="/portal/counselling" onClick={() => setMenuOpen(false)}>Counselling requests</NavLink>}
          {testimoniesEnabled && !loading && user && <NavLink to="/portal/testimony" onClick={() => setMenuOpen(false)}><MessageSquareHeart size={19} aria-hidden="true" />Share a testimony</NavLink>}
          <Link className="member-website-link" to="/" onClick={() => setMenuOpen(false)}>Visit the website →</Link>
        </nav>
      </aside>
      <div className="member-workspace">
        <header className="member-topbar">
          <p>Our community</p>
          <div className="member-topbar-actions">
            {!loading && user && <NavLink className="member-icon-link" to="/portal/notifications" aria-label="Notifications" title="Notifications" onClick={() => setMenuOpen(false)}><Bell size={20} aria-hidden="true" /></NavLink>}
            {import.meta.env.VITE_MEMBERS_API_ENABLED === 'true' && !loading && user && <NavLink className="member-icon-link" to="/portal/profile" aria-label="Profile and settings" title="Profile and settings" onClick={() => setMenuOpen(false)}><CircleUserRound size={21} aria-hidden="true" /></NavLink>}
            {user
              ? <button className="member-icon-link member-sign-out" type="button" aria-label={signingOut ? 'Signing out' : 'Sign out'} title="Sign out" disabled={signingOut} onClick={signOut}><LogOut size={20} aria-hidden="true" /></button>
              : <Link className="portal-sign-in" to="/login">Sign in</Link>}
          </div>
        </header>
        <main id="main-content" className="portal-main" tabIndex={-1}>
          {signOutError && <p className="portal-preview" role="alert">{signOutError}</p>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
