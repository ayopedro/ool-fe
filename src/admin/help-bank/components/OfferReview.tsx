import { useState } from 'react';
import type { OfferStatus, ReviewOffer } from '../../../common/help-bank/api/types';
import { type Decision, offerTabs } from '../../../common/help-bank/reviewFormat';
import { offerStatusLabels } from '../../../common/help-bank/labels';
import { Loading } from '../../../common/components/Loading';
import { OfferDecisionModal } from './OfferDecisionModal';
import { ReviewOfferCard } from './ReviewOfferCard';
import { useReviewOffers } from '../../../common/help-bank/queries';

export function OfferReview() {
  const [status, setStatus] = useState<OfferStatus>('PENDING');
  const { data: offers, setData: setOffers, error, reload } = useReviewOffers(status);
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
