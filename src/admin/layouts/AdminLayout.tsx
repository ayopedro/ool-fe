import { useState } from 'react';
import { RouteMeta } from '../../common/seo/RouteMeta';
import { toast } from 'sonner';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AtSign, CircleUserRound, ExternalLink, House, LogOut, Menu, X } from 'lucide-react';
import { churchLogo } from '../../common/data/homeContent';
import { useAuth } from '../../common/auth/useAuth';
import { canSeeAdminLink } from '../../common/auth/navigationAccess';
import { moduleLinks, workspaceLinks } from '../../common/layouts/adminNavigation';
import { UnsavedChangesContext } from './UnsavedChanges';
import { useConfirmation } from '../../common/components/useConfirmation';
import './AdminLayout.css';
import './AdminSurface.css';
import { usePageVisits } from '../../common/auth/usePageVisits';
import { errorMessage } from '../../common/lib/errors';

export function AdminLayout() {
  usePageVisits();
  const confirm = useConfirmation();
  const { pathname } = useLocation();
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const navigationUser = loading ? null : user;
  const visibleWorkspace = workspaceLinks.filter((link) =>
    canSeeAdminLink(link.to, navigationUser),
  );
  const visibleModules = moduleLinks.filter((link) => canSeeAdminLink(link.to, navigationUser));
  const current = [...workspaceLinks, ...moduleLinks].find((link) => link.to === pathname);

  async function signOut() {
    if (signingOut) return;
    if (
      hasUnsavedChanges &&
      !(await confirm({ message: 'Discard your unsaved lesson changes?', confirmLabel: 'Discard' }))
    )
      return;
    setSigningOut(true);
    try {
      await logout();
      toast.success('Signed out.');
      navigate('/login');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not sign out. Please try again.'));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="portal portal-admin admin-shell">
      <RouteMeta />
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <Link to="/" className="brand admin-brand">
            <img className="brand-logo" src={churchLogo} alt="" />
            <span>
              Oasis of Life<small>Church workspace</small>
            </span>
          </Link>
          <button
            type="button"
            className="admin-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="admin-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? 'Close menu' : 'Menu'}{' '}
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
        <nav
          id="admin-navigation"
          className={`admin-navigation${menuOpen ? ' is-open' : ''}`}
          aria-label="Admin navigation"
        >
          {(
            [
              ['workspace', 'Workspace'],
              ['administration', 'Administration'],
            ] as const
          ).map(([section, label]) => {
            const links = visibleWorkspace.filter((link) => link.section === section);
            return (
              links.length > 0 && (
                <div className="admin-nav-section" key={section}>
                  <p>{label}</p>
                  {links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={'end' in link && link.end}
                      onClick={() => setMenuOpen(false)}
                    >
                      <link.icon className="admin-nav-icon" size={20} aria-hidden="true" />
                      {link.label}
                    </NavLink>
                  ))}
                </div>
              )
            );
          })}
          {visibleModules.length > 0 && (
            <div className="admin-nav-section">
              <p>Content &amp; communications</p>
              <div id="admin-modules" className="admin-module-links">
                {visibleModules.map((link) => (
                  <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
                    <link.icon className="admin-nav-icon" size={20} aria-hidden="true" />
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
          <div className="admin-nav-footer">
            {navigationUser?.role === 'admin' && (
              <Link className="admin-website-link" to="/portal" onClick={() => setMenuOpen(false)}>
                <CircleUserRound size={20} aria-hidden="true" />
                <span>Oasis Connect</span>
              </Link>
            )}
            <Link className="admin-website-link" to="/studio">
              <ExternalLink size={20} aria-hidden="true" />
              <span>Content editor</span>
            </Link>
            <Link className="admin-website-link" to="/">
              <ExternalLink size={20} aria-hidden="true" />
              <span>View website</span>
            </Link>
          </div>
        </nav>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <p>
            Church workspace <span aria-hidden="true">/</span>{' '}
            <strong>{current?.label ?? 'Overview'}</strong>
          </p>
          {user ? (
            <div className="admin-account-actions">
              <Link
                className="admin-account-icon"
                to="/admin"
                aria-label="Workspace overview"
                title="Workspace overview"
              >
                <House size={20} aria-hidden="true" />
              </Link>
              <Link
                className="admin-account-icon"
                to="/portal"
                aria-label="Oasis Connect"
                title="Oasis Connect"
              >
                <AtSign size={20} aria-hidden="true" />
              </Link>
              <button
                className="admin-account-icon"
                type="button"
                aria-label={signingOut ? 'Signing out' : 'Sign out'}
                title="Sign out"
                disabled={signingOut}
                onClick={signOut}
              >
                <LogOut size={20} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link className="admin-preview-badge" to="/login">
              Sign in
            </Link>
          )}
        </header>
        <main id="main-content" className="portal-main admin-main" tabIndex={-1} inert={signingOut}>
          {pathname === '/admin/newsletter' && (
            <p className="admin-preview-notice">
              Newsletters are sent to confirmed subscribers through the backend. Sending requires
              the newsletter permission.
            </p>
          )}
          {(pathname === '/admin/fellowship-manual' ||
            pathname === '/admin/sunday-school/manual') && (
            <p className="admin-preview-notice">
              Manual changes are shared and visible to everyone.
            </p>
          )}
          <UnsavedChangesContext.Provider value={setHasUnsavedChanges}>
            <Outlet />
          </UnsavedChangesContext.Provider>
        </main>
      </div>
    </div>
  );
}
