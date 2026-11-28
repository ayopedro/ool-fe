import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { church } from '../data/site'
import { useContent } from '../content/ContentContext'
import { SiteNavigation } from './SiteNavigation'

export function SiteLayout() {
  const { pathname } = useLocation()
  const { content } = useContent()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <SiteNavigation />
      {content.livestream.enabled && (
        <div className="live-banner">
          <div><span className="live-dot" aria-hidden="true" /><strong>Join us live</strong><span>Worship with us online.</span></div>
          <Link className="live-link" to="/live">Watch live</Link>
        </div>
      )}
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-invitation">
          <strong>There’s a place for you here.</strong>
          <p>Come and celebrate Jesus Christ with us.</p>
          <div className="footer-actions">
            <Link className="footer-button" to="/visit">Plan your visit</Link>
            <Link className="footer-text-link" to="/groups">Explore groups</Link>
            <Link className="footer-text-link" to="/newsletter">Newsletter</Link>
          </div>
        </div>
        <div className="footer-contact">
          <strong>{church.name}, {church.location}</strong>
          <p>{church.address}</p>
          <a href="tel:+442382549777">{church.phone}</a>
        </div>
        <p className="footer-bottom">A parish of The Redeemed Christian Church of God · Est. {church.since}</p>
      </footer>
    </>
  )
}
