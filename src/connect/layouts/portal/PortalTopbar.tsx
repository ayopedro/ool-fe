import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, CircleUserRound, House, LayoutDashboard, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { errorMessage } from '../../../common/lib/errors';
import { useUnreadNotifications } from '../../notifications/queries';
import { adminLandingPath } from '../../../common/layouts/adminNavigation';

/** The bar across the top of the portal: home, admin, notifications, profile and sign out. */
export function PortalTopbar({ onNavigate }: { onNavigate: () => void }) {
  const { user, loading, logout } = useAuth();
  const hasUnread = useUnreadNotifications(user?.id);
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const adminLanding = loading ? undefined : adminLandingPath(user);
  const signedIn = !loading && user;

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      toast.success('Signed out successfully.');
      navigate('/login');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not sign out. Please try again.'));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="member-topbar">
      <p>Our community</p>
      <div className="member-topbar-actions">
        {signedIn && (
          <NavLink
            className="member-icon-link"
            to="/portal"
            end
            aria-label="Feed home"
            title="Feed home"
            onClick={onNavigate}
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
            onClick={onNavigate}
          >
            <LayoutDashboard size={20} aria-hidden="true" />
          </Link>
        )}
        {signedIn && (
          <NavLink
            className="member-icon-link member-notifications-link"
            to="/portal/notifications"
            aria-label={hasUnread ? 'Notifications, unread notifications' : 'Notifications'}
            title={hasUnread ? 'Unread notifications' : 'Notifications'}
            onClick={onNavigate}
          >
            <Bell size={20} aria-hidden="true" />
            {hasUnread && <span className="member-notifications-badge" aria-hidden="true" />}
          </NavLink>
        )}
        {signedIn && (
          <NavLink
            className="member-icon-link"
            to="/portal/profile"
            aria-label="Profile and settings"
            title="Profile and settings"
            onClick={onNavigate}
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
  );
}
