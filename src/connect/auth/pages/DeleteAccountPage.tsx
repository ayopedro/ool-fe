import { Link } from 'react-router-dom';
import { useAuth } from '../../../common/auth/useAuth';
import { DeleteAccount } from '../../members/components/DeleteAccount';
import '../../members/pages/ProfileSetup.css';

/**
 * A page of its own for deleting an account, so the Oasis Connect app (and the
 * app stores' listings) can link straight to it.
 */
export function DeleteAccountPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="profile-setup">
      <Link to="/portal/profile/settings" className="link">
        ← Back to profile settings
      </Link>
      <h1>Delete your account</h1>
      <p>
        This deletes your Oasis of Life account, which you also use to sign in to the website and
        the Oasis Connect app.
      </p>
      <section className="profile-panel">
        {user.isSuperAdmin ? (
          <p>The account owner cannot delete their account.</p>
        ) : (
          <DeleteAccount />
        )}
      </section>
    </div>
  );
}
