import { Link } from 'react-router-dom';
import { HandHeart } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import { useHelpBank } from '../useHelpBank';
import { HelpBankHero } from '../components/HelpBankHero';
import { OfferFilters } from '../components/OfferFilters';
import { OfferCard, OfferDetailModal } from '../components/OfferCard';
import { InterestModal } from '../components/InterestModal';
import '../../site/pages/ChurchPages.css';
import './HelpBank.css';
import { EmptyState, ErrorState } from '../../components/StateMessage';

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
          <ErrorState title="The Help Bank could not be loaded" onRetry={state.reload}>
            {error}
          </ErrorState>
        ) : !offers ? (
          <Loading>Loading offers…</Loading>
        ) : offers.length === 0 ? (
          <EmptyState
            title={search || category ? 'Nothing matches yet' : 'No offers yet'}
            action={
              <>
                {user && (
                  <Link className="btn btn-small" to={hb('/help-bank/offer')}>
                    Share an offer
                  </Link>
                )}
              </>
            }
          >
            {user
              ? 'Be the first to share something with the church family.'
              : 'Check back soon, or sign in to share something.'}
          </EmptyState>
        ) : (
          <div className="help-offer-grid" data-stack>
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
            <HandHeart size={24} />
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

      {state.linked && !interestFor && (
        <OfferDetailModal offer={state.linked} state={state} open onClose={state.closeLinked} />
      )}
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
