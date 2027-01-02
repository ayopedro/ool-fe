import { useEffect, useRef } from 'react';
import { ChurchPhoneLink } from '../../common/settings/components/ChurchPhone';
import { RouteMeta } from '../../common/seo/RouteMeta';
import { SiteBanner } from '../../common/layouts/SiteBanner';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { useChurchProfile } from '../../common/settings/churchProfile';
import { churchLogo, churchLogoAlt, oasisLogoWhite } from '../../common/data/homeContent';
import { useContent } from '../../common/content/ContentContext';
import { SiteNavigation } from './SiteNavigation';
import { SocialLinks } from '../components/SocialLinks';
import { footerSections } from './siteSections';
import { useSiteMotion } from '../hooks/useSiteMotion';
import { useCardStacks } from '../motion/useCardStacks';
import './SiteMotion.css';

export function SiteLayout() {
  const church = useChurchProfile();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  useSiteMotion(main, pathname);
  useCardStacks(main, pathname);
  const { content } = useContent();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <RouteMeta />
      <SiteNavigation />
      <SiteBanner />
      {content.livestream.enabled && (
        <div className="live-banner" role="region" aria-label="Live service">
          <div className="live-message">
            <span className="live-pill">
              <span className="live-dot" aria-hidden="true" />
              Live
            </span>
            <p>
              <strong>We&rsquo;re worshipping together right now.</strong>{' '}
              <span>Come as you are, wherever you are.</span>
            </p>
          </div>
          <Link className="live-link" to="/live">
            <Play size={16} fill="currentColor" aria-hidden="true" />
            Join the service
          </Link>
        </div>
      )}
      <main id="main-content" className="site-main" tabIndex={-1} ref={main}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-main">
            <div className="footer-invitation">
              <strong>There&rsquo;s a place for you here.</strong>
              <p>Come and celebrate Jesus Christ with us.</p>
              <Link className="footer-button is-icon-end" to="/visit">
                Plan your visit <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>
            <div className="footer-contact">
              <h2>Find us</h2>
              <strong>
                {church.name}, {church.town}
              </strong>
              <address>{church.address}</address>
              <ChurchPhoneLink />
              <SocialLinks />
            </div>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            {footerSections.map((section) => (
              <div key={section.title}>
                <h2>{section.title}</h2>
                <ul>
                  {section.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="footer-affiliation">
            <img src={churchLogo} alt={churchLogoAlt} width="88" height="88" />
            <div>
              <p className="footer-affiliation-eyebrow">Proudly a parish of</p>
              <strong>The Redeemed Christian Church of God</strong>
              <p>
                Part of a worldwide family of believers, holding to the same faith, doctrine and
                mission: to make heaven and take as many people as possible with us.
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <Link className="footer-brand" to="/" aria-label="Oasis of Life home">
              <img src={oasisLogoWhite} alt="" width="120" height="60" />
            </Link>
            <p>
              {church.foundedYear ? `Est. ${church.foundedYear} · ` : ''}
              <Link to="/privacy">Privacy policy</Link> · <Link to="/terms">Terms of use</Link>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
