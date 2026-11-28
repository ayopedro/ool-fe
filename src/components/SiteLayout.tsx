import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { church } from '../data/site'
import { useAuth } from '../auth/AuthContext'

export function SiteLayout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  useEffect(() => window.scrollTo(0, 0), [pathname])

  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">
          <span className="brand-mark">O</span>
          <span>
            {church.name}
            <small>{church.location}</small>
          </span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/groups">Groups</NavLink>
          <a href="/#visit">Visit</a>
          <Link className="btn btn-small" to={user ? (user.role === 'admin' ? '/admin' : '/portal') : '/login'}>
            {user ? 'My portal' : 'Sign in'}
          </Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div>
          <strong>{church.name}, {church.location}</strong>
          <p>{church.address}</p>
          <p>{church.phone}</p>
        </div>
        <div>
          <Link to="/login">Member sign in</Link>
          <Link to="/admin/login">Admin sign in</Link>
        </div>
        <p className="muted">A parish of The Redeemed Christian Church of God · Est. {church.since}</p>
      </footer>
    </>
  )
}
