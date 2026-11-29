import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, BookOpen, CalendarDays, CircleUserRound, HandHeart, House, LayoutDashboard, LogOut, Mail, Menu, MessageSquareHeart, UsersRound, X } from 'lucide-react'
import { toast } from 'sonner'
import { churchLogo } from '../data/homeContent'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { adminLandingPath } from './adminNavigation'
import { useUnreadNotifications } from '../notifications/useUnreadNotifications'
import './MemberLayout.css'

export function PortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, loading, logout } = useAuth()
  const hasUnread = useUnreadNotifications(user?.id)
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const adminLanding = loading ? undefined : adminLandingPath(user)

  async function signOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await logout()
      toast.success('Signed out successfully.')
      navigate('/login')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not sign out. Please try again.')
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
          {!loading && user && <>
            <p>Community</p>
            <NavLink to="/portal" end onClick={() => setMenuOpen(false)}><House size={19} aria-hidden="true" />My feed</NavLink>
            <NavLink to="/portal/community" onClick={() => setMenuOpen(false)}><UsersRound size={19} aria-hidden="true" />My groups and fellowships</NavLink>
            {(user.role === 'member' || user.role === 'admin') && <NavLink to="/portal/people" onClick={() => setMenuOpen(false)}><UsersRound size={19} aria-hidden="true" />People</NavLink>}
            <NavLink to="/fellowships" onClick={() => setMenuOpen(false)}><UsersRound size={19} aria-hidden="true" />House fellowships</NavLink>
            <NavLink to="/groups" onClick={() => setMenuOpen(false)}><UsersRound size={19} aria-hidden="true" />Groups</NavLink>
            <NavLink to="/departments" onClick={() => setMenuOpen(false)}><UsersRound size={19} aria-hidden="true" />Departments</NavLink>
            <p>Church life</p>
            <NavLink to="/events" onClick={() => setMenuOpen(false)}><CalendarDays size={19} aria-hidden="true" />Events &amp; announcements</NavLink>
            <NavLink to="/newsletter" onClick={() => setMenuOpen(false)}><Mail size={19} aria-hidden="true" />Newsletter</NavLink>
            <NavLink to="/pastors-desk" onClick={() => setMenuOpen(false)}><BookOpen size={19} aria-hidden="true" />Pastor's desk</NavLink>
            <NavLink to="/fellowship-manual" onClick={() => setMenuOpen(false)}><BookOpen size={19} aria-hidden="true" />Fellowship manual</NavLink>
            <NavLink to="/sunday-school/manual" onClick={() => setMenuOpen(false)}><BookOpen size={19} aria-hidden="true" />Sunday school</NavLink>
            <p>Care &amp; sharing</p>
            <NavLink to="/counselling" onClick={() => setMenuOpen(false)}><HandHeart size={19} aria-hidden="true" />Request counselling</NavLink>
            <NavLink to="/recognition-feedback" onClick={() => setMenuOpen(false)}><HandHeart size={19} aria-hidden="true" />Recognition &amp; feedback</NavLink>
            <NavLink to="/portal/testimony" onClick={() => setMenuOpen(false)}><MessageSquareHeart size={19} aria-hidden="true" />Share a testimony</NavLink>
            <p>Account</p>
            <NavLink to="/portal/notifications" onClick={() => setMenuOpen(false)}><Bell size={19} aria-hidden="true" />Notifications</NavLink>
            <NavLink to="/portal/profile" onClick={() => setMenuOpen(false)}><CircleUserRound size={19} aria-hidden="true" />Profile &amp; settings</NavLink>
          </>}
          {!loading && (hasAdminScope(user, 'counselling:read') || hasAdminScope(user, 'feedback:read')) && <p>Staff</p>}
          {!loading && hasAdminScope(user, 'counselling:read') && <NavLink to="/portal/counselling" onClick={() => setMenuOpen(false)}>Counselling requests</NavLink>}
          {!loading && hasAdminScope(user, 'feedback:read') && <NavLink to="/portal/feedback" onClick={() => setMenuOpen(false)}>Private feedback</NavLink>}
          <Link className="member-website-link" to="/" onClick={() => setMenuOpen(false)}>Visit the website →</Link>
        </nav>
      </aside>
      <div className="member-workspace">
        <header className="member-topbar">
          <p>Our community</p>
          <div className="member-topbar-actions">
            <Link className="member-icon-link" to="/" aria-label="Website home" title="Website home" onClick={() => setMenuOpen(false)}><House size={20} aria-hidden="true" /></Link>
            {adminLanding && <Link className="member-icon-link" to={adminLanding} aria-label="Admin dashboard" title="Admin dashboard" onClick={() => setMenuOpen(false)}><LayoutDashboard size={20} aria-hidden="true" /></Link>}
            {!loading && user && <NavLink className="member-icon-link member-notifications-link" to="/portal/notifications" aria-label={hasUnread ? 'Notifications, unread notifications' : 'Notifications'} title={hasUnread ? 'Unread notifications' : 'Notifications'} onClick={() => setMenuOpen(false)}><Bell size={20} aria-hidden="true" />{hasUnread && <span className="member-notifications-badge" aria-hidden="true" />}</NavLink>}
            {!loading && user && <NavLink className="member-icon-link" to="/portal/profile" aria-label="Profile and settings" title="Profile and settings" onClick={() => setMenuOpen(false)}><CircleUserRound size={21} aria-hidden="true" /></NavLink>}
            {user
              ? <button className="member-icon-link member-sign-out" type="button" aria-label={signingOut ? 'Signing out' : 'Sign out'} title="Sign out" disabled={signingOut} onClick={signOut}><LogOut size={20} aria-hidden="true" /></button>
              : <Link className="portal-sign-in" to="/login">Sign in</Link>}
          </div>
        </header>
        <main id="main-content" className="portal-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
