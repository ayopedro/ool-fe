import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { church } from '../data/site'
import { churchLogo } from '../data/homeContent'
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
          <div><span className="live-dot" aria-hidden="true" /><strong>Service is live</strong></div>
          <Link className="live-link" to="/live">Watch live</Link>
        </div>
      )}
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-main">
            <div className="footer-invitation">
              <strong>There’s a place for you here.</strong>
              <p>Come and celebrate Jesus Christ with us.</p>
              <Link className="footer-button" to="/visit">Plan your visit <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
            <div className="footer-details">
              <nav className="footer-links" aria-label="Footer navigation">
                <h2>Explore</h2>
                <Link to="/groups">Explore groups <ArrowRight size={16} aria-hidden="true" /></Link>
                <Link to="/newsletter">Newsletter <ArrowRight size={16} aria-hidden="true" /></Link>
              </nav>
              <div className="footer-contact">
                <h2>Find us</h2>
                <strong>{church.name}, {church.location}</strong>
                <address>{church.address}</address>
                <a href="tel:+442382549777">{church.phone}</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <Link className="footer-brand" to="/" aria-label="Oasis of Life home">
              <img src={churchLogo} alt="" /><span>Oasis of Life <small>Southampton</small></span>
            </Link>
            <p>A parish of The Redeemed Christian Church of God · Est. {church.since}</p>
          </div>
        </div>
      </footer>
    </>
  )
}
