import { Link, useLocation } from 'react-router-dom';
import { ClipboardList, HandHeart, Plus } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { usePortalPath } from '../../hooks/usePortalPath';

/** The Help Bank's introduction, with ways in for members and a sign-in for visitors. */
export function HelpBankHero() {
  const hb = usePortalPath();
  const { user } = useAuth();
  const location = useLocation();
  return (
    <header className="church-page-hero help-bank-hero" data-eyebrow="Help Bank">
      <h1>Little things, shared with love.</h1>
      <p>
        Pass on items, offer a skill or a place to stay, or find a helping hand from the church
        family.
      </p>
      <div className="help-bank-hero-actions">
        {user ? (
          <>
            <Link className="btn" to={hb('/help-bank/offer')}>
              <Plus size={18} aria-hidden="true" />
              Share an offer
            </Link>
            <Link className="btn btn-ghost" to={hb('/help-bank/request')}>
              <HandHeart size={18} aria-hidden="true" />
              Ask for help
            </Link>
            <Link className="help-bank-activity-link" to={hb('/help-bank/activity')}>
              <ClipboardList size={17} aria-hidden="true" />
              My activity
            </Link>
          </>
        ) : (
          <>
            <Link className="btn" to="/login" state={{ returnTo: location.pathname }}>
              Sign in to share or ask
            </Link>
            <p className="help-bank-hero-note">
              Anyone can browse. Members sign in to share, show interest or ask for help.
            </p>
          </>
        )}
      </div>
    </header>
  );
}
