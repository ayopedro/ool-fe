import { useEffect, useState } from 'react';
import { RouteMeta } from '../seo/RouteMeta';
import { SiteBanner } from './SiteBanner';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpenCheck,
  BookOpenText,
  Building2,
  CalendarDays,
  CircleUserRound,
  Contact,
  Gift,
  HandCoins,
  HandHeart,
  Home,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircleQuestion,
  MessageSquareHeart,
  Newspaper,
  PartyPopper,
  UsersRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { churchLogo } from '../data/homeContent';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { adminLandingPath } from './adminNavigation';
import { useUnreadNotifications } from '../notifications/useUnreadNotifications';
import { getPrayerAccess } from '../prayer/api';
import { getQuestionAccess } from '../questions/api';
import type { PrayerAccess } from '../prayer/api';
import { WelcomeStep } from '../members/WelcomeStep';
import { TermsStep } from '../members/TermsStep';
import './MemberLayout.css';
import { usePageVisits } from '../auth/usePageVisits';

export function PortalLayout() {
  usePageVisits();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const hasUnread = useUnreadNotifications(user?.id);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [signingOut, setSigningOut] = useState(false);
  const [prayerAccess, setPrayerAccess] = useState<{
    userId: string;
    access: PrayerAccess;
  } | null>(null);
  const [answersQuestions, setAnswersQuestions] = useState<string | null>(null);
  const userId = loading ? undefined : user?.id;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    getPrayerAccess()
      .then((access) => {
        if (active) setPrayerAccess({ userId, access });
      })
      .catch(() => {
        /* hide the link when access cannot be checked */
      });
    getQuestionAccess()
      .then((access) => {
        if (active && access.audiences.length) setAnswersQuestions(userId);
      })
      .catch(() => {
        /* hide the link when access cannot be checked */
      });
    return () => {
      active = false;
    };
  }, [userId]);
  const adminLanding = loading ? undefined : adminLandingPath(user);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      toast.success('Signed out successfully.');
      navigate('/login');
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'Could not sign out. Please try again.',
      );
    } finally {
      setSigningOut(false);
    }
  }
  return (
    <div className="portal portal-member member-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="member-sidebar">
        <div className="member-sidebar-top">
          <Link to="/" className="brand portal-brand">
            <img className="brand-logo" src={churchLogo} alt="" />
            <span>
              Oasis Connect<small>Oasis of Life community</small>
            </span>
          </Link>
          <button
            type="button"
            className="member-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="member-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? 'Close menu' : 'Menu'}{' '}
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
        <nav
          id="member-navigation"
          className={`member-navigation${menuOpen ? ' is-open' : ''}`}
          aria-label="Oasis Connect"
        >
          {!loading && user && (
            <>
              <p>Community</p>
              <NavLink to="/portal" end onClick={() => setMenuOpen(false)}>
                <House size={19} aria-hidden="true" />
                My feed
              </NavLink>
              <NavLink to="/portal/calendar" onClick={() => setMenuOpen(false)}>
                <CalendarDays size={19} aria-hidden="true" />
                Calendar
              </NavLink>
              {(user.role === 'member' || user.role === 'worker' || user.role === 'admin') && (
                <NavLink to="/portal/people" onClick={() => setMenuOpen(false)}>
                  <Contact size={19} aria-hidden="true" />
                  People
                </NavLink>
              )}
              <NavLink to="/portal/groups" onClick={() => setMenuOpen(false)}>
                <UsersRound size={19} aria-hidden="true" />
                Groups
              </NavLink>
              <NavLink to="/portal/departments" onClick={() => setMenuOpen(false)}>
                <Building2 size={19} aria-hidden="true" />
                Departments
              </NavLink>
              <NavLink to="/portal/fellowships" onClick={() => setMenuOpen(false)}>
                <Home size={19} aria-hidden="true" />
                House fellowships
              </NavLink>
              <NavLink to="/portal/celebrations" onClick={() => setMenuOpen(false)}>
                <PartyPopper size={19} aria-hidden="true" />
                Celebrations
              </NavLink>
              <NavLink to="/portal/bible" onClick={() => setMenuOpen(false)}>
                <BookOpenText size={19} aria-hidden="true" />
                Bible
              </NavLink>
              <NavLink to="/portal/trivia" onClick={() => setMenuOpen(false)}>
                <BookOpenCheck size={19} aria-hidden="true" />
                Bible trivia
              </NavLink>
              <p>Care &amp; sharing</p>
              <NavLink to="/portal/testimony" onClick={() => setMenuOpen(false)}>
                <MessageSquareHeart size={19} aria-hidden="true" />
                Share a testimony
              </NavLink>
              <NavLink to="/portal/recognition-feedback" onClick={() => setMenuOpen(false)}>
                <Award size={19} aria-hidden="true" />
                Recognition &amp; feedback
              </NavLink>
              {prayerAccess?.userId === user?.id && prayerAccess?.access.canView && (
                <NavLink to="/portal/prayer-wall" onClick={() => setMenuOpen(false)}>
                  <HandHeart size={19} aria-hidden="true" />
                  Prayer wall
                </NavLink>
              )}
              <NavLink to="/portal/ask" onClick={() => setMenuOpen(false)}>
                <MessageCircleQuestion size={19} aria-hidden="true" />
                Ask a question
              </NavLink>
              <NavLink to="/portal/give" onClick={() => setMenuOpen(false)}>
                <Gift size={19} aria-hidden="true" />
                Give offering
              </NavLink>
              <NavLink to="/portal/help-bank" onClick={() => setMenuOpen(false)}>
                <HandCoins size={19} aria-hidden="true" />
                Help Bank
              </NavLink>
              <Link to="/bulletins" onClick={() => setMenuOpen(false)}>
                <Newspaper size={19} aria-hidden="true" />
                Sunday bulletins
              </Link>
              <p>Account</p>
              <NavLink to="/portal/notifications" onClick={() => setMenuOpen(false)}>
                <Bell size={19} aria-hidden="true" />
                Notifications
              </NavLink>
              <NavLink to="/portal/profile" onClick={() => setMenuOpen(false)}>
                <CircleUserRound size={19} aria-hidden="true" />
                Profile &amp; settings
              </NavLink>
            </>
          )}
          {!loading &&
            (hasAdminScope(user, 'counselling:read') ||
              hasAdminScope(user, 'feedback:read') ||
              answersQuestions === user?.id) && <p>Staff</p>}
          {!loading && answersQuestions === user?.id && (
            <NavLink to="/portal/question-bank" onClick={() => setMenuOpen(false)}>
              Question bank
            </NavLink>
          )}
          {!loading && hasAdminScope(user, 'counselling:read') && (
            <NavLink to="/portal/counselling" onClick={() => setMenuOpen(false)}>
              Counselling requests
            </NavLink>
          )}
          {!loading && hasAdminScope(user, 'feedback:read') && (
            <NavLink to="/portal/feedback" onClick={() => setMenuOpen(false)}>
              Private feedback
            </NavLink>
          )}
          <Link className="member-website-link" to="/" onClick={() => setMenuOpen(false)}>
            Visit the website →
          </Link>
        </nav>
      </aside>
      <div className="member-workspace">
        <header className="member-topbar">
          <p>Our community</p>
          <div className="member-topbar-actions">
            {!loading && user && (
              <NavLink
                className="member-icon-link"
                to="/portal"
                end
                aria-label="Feed home"
                title="Feed home"
                onClick={() => setMenuOpen(false)}
              >
                <House size={20} aria-hidden="true" />
              </NavLink>
            )}
            {adminLanding && (
              <Link
                className="member-icon-link"
                to={adminLanding}
                aria-label="Admin dashboard"
                title="Admin dashboard"
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard size={20} aria-hidden="true" />
              </Link>
            )}
            {!loading && user && (
              <NavLink
                className="member-icon-link member-notifications-link"
                to="/portal/notifications"
                aria-label={hasUnread ? 'Notifications, unread notifications' : 'Notifications'}
                title={hasUnread ? 'Unread notifications' : 'Notifications'}
                onClick={() => setMenuOpen(false)}
              >
                <Bell size={20} aria-hidden="true" />
                {hasUnread && <span className="member-notifications-badge" aria-hidden="true" />}
              </NavLink>
            )}
            {!loading && user && (
              <NavLink
                className="member-icon-link"
                to="/portal/profile"
                aria-label="Profile and settings"
                title="Profile and settings"
                onClick={() => setMenuOpen(false)}
              >
                {user.profile?.photoUrl ? (
                  <img className="member-topbar-photo" src={user.profile.photoUrl} alt="" />
                ) : (
                  <CircleUserRound size={21} aria-hidden="true" />
                )}
              </NavLink>
            )}
            {user ? (
              <button
                className="member-icon-link member-sign-out"
                type="button"
                aria-label={signingOut ? 'Signing out' : 'Sign out'}
                title="Sign out"
                disabled={signingOut}
                onClick={signOut}
              >
                <LogOut size={20} aria-hidden="true" />
              </button>
            ) : (
              <Link className="portal-sign-in" to="/login">
                Sign in
              </Link>
            )}
          </div>
        </header>
        <RouteMeta />
        <SiteBanner />
        <main id="main-content" className="portal-main" tabIndex={-1}>
          {/* Only when the server says so (false or null): older sessions without the fields skip them.
              Deleting an account stays open, for anyone who would rather leave than agree. */}
          {user?.termsAccepted === false && pathname !== '/portal/delete-account' ? (
            <TermsStep />
          ) : user?.profile?.onboardedAt === null ? (
            <WelcomeStep />
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
