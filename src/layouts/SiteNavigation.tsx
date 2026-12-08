import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, LogIn } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { churchLogo } from '../data/homeContent';
import './SiteNavigation.css';

const discover = [
  { to: '/live', label: 'Watch online', description: 'Join us for worship' },
  {
    to: '/bulletins',
    label: 'Sunday bulletins',
    description: 'Read this week and past Sundays',
  },
  {
    to: '/calendar',
    label: 'Church calendar',
    description: 'Services, events and outreach',
  },
  { to: '/events', label: 'Upcoming events', description: 'Gather with us' },
  {
    to: '/about',
    label: 'About Oasis of Life',
    description: 'Our church and values',
  },
  {
    to: '/departments',
    label: 'Departments',
    description: 'Find a place to serve',
  },
  {
    to: '/pastors',
    label: 'Meet our leaders',
    description: 'Get to know our church',
  },
  { to: '/gallery', label: 'Gallery', description: 'Life at Oasis' },
];
const grow = [
  {
    to: '/messages',
    label: 'Messages & media',
    description: 'Read, watch and listen',
  },
  {
    to: '/pastors-desk',
    label: 'From the pastor’s desk',
    description: 'Messages from our church',
  },
  {
    to: '/devotionals',
    label: 'Devotionals',
    description: 'Make space for the Word',
  },
  {
    to: '/sunday-school/manual',
    label: 'Sunday School',
    description: 'Learn and grow together',
  },
  {
    to: '/resources',
    label: 'Hymns & declarations',
    description: 'Worship throughout the week',
  },
];
const getInvolved = [
  {
    to: '/new',
    label: "I'm new here",
    description: 'Let us welcome you properly',
  },
  {
    to: '/fellowships',
    label: 'House fellowships',
    description: 'Find a local gathering',
  },
  {
    to: '/care',
    label: 'Care & volunteering',
    description: 'Support and serving together',
  },
  {
    to: '/csr',
    label: 'Community outreach',
    description: 'Baby equipment bank, Christmas outreach and more',
  },
  {
    to: '/help-bank',
    label: 'Help Bank',
    description: 'Share items, services and accommodation',
  },
  { to: '/give', label: 'Donate', description: "Support the church's work" },
];
const support = [
  {
    to: '/prayer',
    label: 'Prayer request',
    description: 'Let us pray with you',
  },
  {
    to: '/counselling',
    label: 'Talk to someone',
    description: 'Request counselling support',
  },
  {
    to: '/ask',
    label: 'Ask a question',
    description: 'Ask the pastor or the Sunday school',
  },
  {
    to: '/testimony',
    label: 'Share a testimony',
    description: 'Tell us your story',
  },
  {
    to: '/feedback',
    label: 'Feedback',
    description: "Tell us how we're doing",
  },
];
const sections = [
  { title: 'Discover', items: discover },
  { title: 'Grow', items: grow },
  { title: 'Get involved', items: getInvolved },
  { title: 'Care & support', items: support },
];

export function SiteNavigation() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);

  // The bar stays at the top; once the page moves it slims down and casts a shadow.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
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
          <span>
            Oasis of Life<small>Southampton · A parish of RCCG</small>
          </span>
        </Link>
        <nav className="site-nav-primary" aria-label="Main navigation">
          <NavLink to="/" end onClick={close}>
            Home
          </NavLink>
          <NavLink to="/visit" onClick={close}>
            Visit
          </NavLink>
          <NavLink to="/groups" onClick={close}>
            Groups
          </NavLink>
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
            <Link className="site-nav-portal" to={user ? '/portal' : '/login'} onClick={close}>
              {user ? (
                <LayoutGrid size={17} aria-hidden="true" />
              ) : (
                <LogIn size={17} aria-hidden="true" />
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
              <NavLink to="/" end onClick={close}>
                Home
              </NavLink>
              <NavLink to="/visit" onClick={close}>
                Visit
              </NavLink>
              <NavLink to="/groups" onClick={close}>
                Groups
              </NavLink>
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
