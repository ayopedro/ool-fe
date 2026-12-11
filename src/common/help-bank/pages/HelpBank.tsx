import { Link } from 'react-router-dom';
import { HandHeart } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import { useHelpBank } from '../useHelpBank';
import { HelpBankHero } from '../components/HelpBankHero';
import { OfferFilters } from '../components/OfferFilters';
import { OfferCard } from '../components/OfferCard';
import { InterestModal } from '../components/InterestModal';
import '../../site/pages/ChurchPages.css';
import './HelpBank.css';

export function HelpBank() {
  const hb = usePortalPath();
  const state = useHelpBank();
  const { user, offers, error, search, category, busy, interestFor } = state;

  return (
    <div className="help-bank-page">
      <HelpBankHero />

      <section className="section help-bank-body">
        <OfferFilters state={state} />

        {error ? (
          <div className="directory-empty" role="alert">
            <h2>The Help Bank could not be loaded</h2>
            <p>{error}</p>
            <button className="btn btn-small" type="button" onClick={state.reload}>
              Try again
            </button>
          </div>
        ) : !offers ? (
          <Loading>Loading offers…</Loading>
        ) : offers.length === 0 ? (
          <div className="directory-empty">
            <h2>{search || category ? 'Nothing matches yet' : 'No offers yet'}</h2>
            <p>
              {user
                ? 'Be the first to share something with the church family.'
                : 'Check back soon, or sign in to share something.'}
            </p>
            {user && (
              <Link className="btn btn-small" to={hb('/help-bank/offer')}>
                Share an offer
              </Link>
            )}
          </div>
        ) : (
          <div className="help-offer-grid">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} state={state} />
            ))}
          </div>
        )}
        {offers && state.hasMore && (
          <button
            className="prayer-wall-more"
            type="button"
            disabled={busy === 'more'}
            onClick={() => {
              void state.loadMore();
            }}
          >
            {busy === 'more' ? 'Loading…' : 'Show more offers'}
          </button>
        )}

        <aside className="help-bank-care">
          <span aria-hidden="true">
            <HandHeart size={26} />
          </span>
          <div>
            <h2>Need a helping hand?</h2>
            <p>
              Ask privately. Only the Help Bank team and the pastor see requests, never the public
              listings.
            </p>
          </div>
          <Link
            className="btn"
            to={user ? '/help-bank/request' : '/login'}
            state={user ? undefined : { returnTo: '/help-bank/request' }}
          >
            Ask for help
          </Link>
        </aside>
      </section>

      {interestFor && (
        <InterestModal
          key={interestFor.id}
          offer={interestFor}
          busy={busy === interestFor.id}
          onSend={(note) => {
            void state.confirmInterest(note);
          }}
          onClose={() => state.setInterestFor(null)}
        />
      )}
    </div>
  );
}
