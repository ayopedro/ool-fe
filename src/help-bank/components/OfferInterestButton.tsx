import { Link, useLocation } from 'react-router-dom';
import { Check, Heart } from 'lucide-react';
import { usePortalPath } from '../../hooks/usePortalPath';
import type { Offer } from '../api/types';
import type { HelpBankState } from '../useHelpBank';

/** What someone can do with an offer: see their own, sign in, or show or withdraw interest. */
export function OfferInterestButton({ offer, state }: { offer: Offer; state: HelpBankState }) {
  const hb = usePortalPath();
  const location = useLocation();
  const { user, busy } = state;
  if (offer.isMine)
    return (
      <Link className="help-offer-action" to={hb('/help-bank/activity')}>
        Your offer
      </Link>
    );
  if (!user)
    return (
      <Link className="help-offer-action" to="/login" state={{ returnTo: location.pathname }}>
        Sign in to show interest
      </Link>
    );
  return offer.interested ? (
    <button
      className="help-offer-action is-active"
      type="button"
      disabled={busy === offer.id}
      onClick={() => {
        void state.withdraw(offer);
      }}
      aria-label={`Withdraw interest in ${offer.title}`}
    >
      <Check size={16} aria-hidden="true" />
      Interested
    </button>
  ) : (
    <button
      className="help-offer-action"
      type="button"
      disabled={busy === offer.id}
      onClick={() => state.setInterestFor(offer)}
    >
      <Heart size={16} aria-hidden="true" />
      I&rsquo;m interested
    </button>
  );
}
