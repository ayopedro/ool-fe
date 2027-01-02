import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { RouteMeta } from '../../common/seo/RouteMeta';
import { SiteBanner } from '../../common/layouts/SiteBanner';
import { churchLogo } from '../../common/data/homeContent';
import { useAuth } from '../../common/auth/useAuth';
import { usePageVisits } from '../../common/auth/usePageVisits';
import { Loading } from '../../common/components/Loading';
import { WelcomeStep } from '../members/components/WelcomeStep';
import { TermsStep } from '../members/components/TermsStep';
import { AboutYouStep } from '../members/components/AboutYouStep';
import { useOwnProfile } from '../../common/members/queries';
import { needsAbout } from '../members/welcomeAbout';
import { PortalNavigation } from './portal/PortalNavigation';
import { PortalTopbar } from './portal/PortalTopbar';
import { useSidebarFold } from './portal/useSidebarFold';
import './MemberLayout.css';

export function PortalLayout() {
  usePageVisits();
  const [menuOpen, setMenuOpen] = useState(false);
  const { folded, toggle: toggleFold } = useSidebarFold();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const closeMenu = () => setMenuOpen(false);
  // Members set up before gender and date of birth were required must add them before carrying
  // on. Nothing shows until their profile has loaded, so the step can't be skipped past.
  const onboarded = Boolean(user?.profile?.onboardedAt);
  const me = useOwnProfile(user?.id, onboarded);
  const askAbout = onboarded && me.data && needsAbout(me.data) ? me.data : null;
  const checking = onboarded && me.isPending && pathname !== '/portal/delete-account';

  return (
    <div className={`portal portal-member member-shell${folded ? ' is-folded' : ''}`}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="member-sidebar">
        <div className="member-sidebar-top">
          <Link to="/" className="brand portal-brand" title={folded ? 'Oasis Connect' : undefined}>
            <img className="brand-logo" src={churchLogo} alt="" />
            <span>
              Oasis Connect<small>Oasis of Life community</small>
            </span>
          </Link>
          <button
            type="button"
            className="member-fold-toggle"
            aria-expanded={!folded}
            aria-controls="member-navigation"
            aria-label={folded ? 'Expand menu' : 'Collapse menu'}
            title={folded ? 'Expand menu' : 'Collapse menu'}
            onClick={toggleFold}
          >
            {folded ? (
              <PanelLeftOpen size={20} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={20} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="member-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="member-navigation"
            aria-label={menuOpen ? 'Close menu' : 'Menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="member-menu-label">{menuOpen ? 'Close menu' : 'Menu'}</span>
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
        <PortalNavigation open={menuOpen} folded={folded} onNavigate={closeMenu} />
      </aside>
      <div className="member-workspace">
        <PortalTopbar onNavigate={closeMenu} />
        <RouteMeta />
        <SiteBanner />
        <main id="main-content" className="portal-main" tabIndex={-1}>
          {/* Only when the server says so (false or null): older sessions without the fields skip them.
              Deleting an account stays open, for anyone who would rather leave than agree. */}
          {user?.termsAccepted === false && pathname !== '/portal/delete-account' ? (
            <TermsStep />
          ) : user?.profile?.onboardedAt === null ? (
            <WelcomeStep />
          ) : checking ? (
            <Loading>Loading your profile…</Loading>
          ) : askAbout && pathname !== '/portal/delete-account' ? (
            <AboutYouStep member={askAbout} />
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
