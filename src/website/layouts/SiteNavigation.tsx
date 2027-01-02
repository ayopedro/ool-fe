import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, LogIn } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../common/auth/useAuth';
import { oasisLogo, churchLogo } from '../../common/data/homeContent';
import './SiteNavigation.css';
import { pageScrollY } from '../../common/hooks/useScrollLock';
import { sections } from './siteSections';

/** The links always in the bar; everything else is under Explore. */
const primaryLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/visit', label: 'Visit' },
];

export function SiteNavigation() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);

  // The bar stays at the top; once the page moves it slims down and casts a shadow.
  useEffect(() => {
    const update = () => setScrolled(pageScrollY() > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <header
      className={`site-nav${scrolled ? ' is-scrolled' : ''}`}
      ref={header}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="site-nav-bar">
        <Link to="/" className="brand site-brand" onClick={close}>
          <img className="brand-logo" src={churchLogo} alt="" />
          <span className="site-brand-rule" aria-hidden="true" />
          <img className="site-brand-oasis" src={oasisLogo} alt="Oasis of Life, Southampton" />
        </Link>
        <nav className="site-nav-primary" aria-label="Main navigation">
          {primaryLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={close}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="site-nav-actions">
          <button
            ref={toggle}
            className="site-nav-toggle"
            type="button"
            aria-expanded={open}
            aria-controls={open ? 'site-explore' : undefined}
            onClick={() => setOpen(!open)}
          >
            <span className="site-nav-toggle-desktop">Explore</span>
            <span className="site-nav-toggle-mobile">{open ? 'Close' : 'Menu'}</span>
            <span className={`site-nav-toggle-icon${open ? ' is-open' : ''}`} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
          {!loading && (
            <Link
              className="site-nav-portal"
              to={user ? '/portal' : '/login'}
              onClick={close}
              aria-label={user ? 'Oasis Connect' : 'Sign in'}
            >
              {user ? (
                <LayoutGrid size={16} aria-hidden="true" />
              ) : (
                <LogIn size={16} aria-hidden="true" />
              )}
              <span className="site-nav-portal-full">{user ? 'Oasis Connect' : 'Sign in'}</span>
              <span className="site-nav-portal-short" aria-hidden="true">
                {user ? 'Portal' : 'Sign in'}
              </span>
            </Link>
          )}
        </div>
      </div>
      {open && (
        <div id="site-explore" className="site-explore">
          <nav className="site-explore-inner" aria-label="Explore Oasis of Life">
            <div className="site-explore-welcome">
              <p>Find your place at Oasis.</p>
              <Link to="/visit" onClick={close}>
                Plan your visit
              </Link>
            </div>
            <div className="site-explore-mobile-links">
              {primaryLinks.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={close}>
                  {link.label}
                </NavLink>
              ))}
            </div>
            {sections.map((section) => (
              <div className="site-explore-section" key={section.title}>
                <h2>{section.title}</h2>
                {section.items.map((item) => (
                  <Link className="site-explore-link" key={item.to} to={item.to} onClick={close}>
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
