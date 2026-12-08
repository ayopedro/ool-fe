import { useState } from 'react';
import type { OfferStatus, ReviewOffer } from '../api/types';
import { useLoad } from '../../hooks/useLoad';
import { getReviewOffers } from '../api/help-bank';
import { type Decision, offerTabs } from '../reviewFormat';
import { offerStatusLabels } from '../labels';
import { Loading } from '../../components/Loading';
import { OfferDecisionModal } from './OfferDecisionModal';
import { ReviewOfferCard } from './ReviewOfferCard';

export function OfferReview() {
  const [status, setStatus] = useState<OfferStatus>('PENDING');
  const {
    data: offers,
    setData: setOffers,
    error,
    reload,
  } = useLoad(
    ['help-bank', 'review-offers', status],
    () => getReviewOffers(status),
    'Offers could not be loaded.',
  );
  const [deciding, setDeciding] = useState<{ offer: ReviewOffer; decision: Decision } | null>(null);

  return (
    <>
      <div className="directory-filters help-admin-status" role="group" aria-label="Offer status">
        {offerTabs.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              if (value !== status) {
                setStatus(value);
              }
            }}
          >
            {offerStatusLabels[value]}
          </button>
        ))}
      </div>
      {error ? (
        <div className="admin-empty-state" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={reload}>
            Try again
          </button>
        </div>
      ) : !offers ? (
        <Loading>Loading offers…</Loading>
      ) : offers.length === 0 ? (
        <div className="admin-empty-state">
          <h2>{status === 'PENDING' ? 'All caught up' : 'Nothing here'}</h2>
          <p>
            {status === 'PENDING'
              ? 'New offers will appear here for review.'
              : `No offers are ${offerStatusLabels[status].toLowerCase()}.`}
          </p>
        </div>
      ) : (
        <ul className="help-review-list">
          {offers.map((offer) => (
            <ReviewOfferCard
              key={offer.id}
              offer={offer}
              status={status}
              onDecide={(decision) => setDeciding({ offer, decision })}
            />
          ))}
        </ul>
      )}
      {deciding && (
        <OfferDecisionModal
          key={`${deciding.offer.id}-${deciding.decision}`}
          deciding={deciding}
          onClose={() => setDeciding(null)}
          onDecided={(offerId) => {
            setOffers((current) => current?.filter((offer) => offer.id !== offerId));
            setDeciding(null);
          }}
        />
      )}
    </>
  );
}
