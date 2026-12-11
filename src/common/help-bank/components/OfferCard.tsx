import { MapPin } from 'lucide-react';
import type { Offer } from '../api/types';
import { offerTypeLabels } from '../labels';
import type { HelpBankState } from '../useHelpBank';
import { OfferCover } from './OfferCover';
import { OfferInterestButton } from './OfferInterestButton';

/** One offer in the Help Bank listings. */
export function OfferCard({ offer, state }: { offer: Offer; state: HelpBankState }) {
  return (
    <article className="help-offer">
      <OfferCover offer={offer} />
      <div className="help-offer-body">
        <div className="group-card-tags">
          <span className={`group-tag help-type-${offer.type.toLowerCase()}`}>
            {offerTypeLabels[offer.type]}
          </span>
          <span className="group-tag">{offer.category}</span>
        </div>
        <h3>{offer.title}</h3>
        <p>{offer.description}</p>
        {(offer.location || offer.roomPrice) && (
          <dl className="help-offer-facts">
            {offer.roomPrice && (
              <div>
                <dt>Price</dt>
                <dd>{offer.roomPrice}</dd>
              </div>
            )}
            {offer.roomAvailability && (
              <div>
                <dt>Available</dt>
                <dd>{offer.roomAvailability}</dd>
              </div>
            )}
            {offer.location && (
              <div>
                <dt className="sr-only">Area</dt>
                <dd>
                  <MapPin size={14} aria-hidden="true" />
                  {offer.location}
                </dd>
              </div>
            )}
          </dl>
        )}
        <div className="help-offer-footer">
          <span className="help-offer-by">
            {offer.sharedBy ? `Shared by ${offer.sharedBy}` : 'Shared by a member'}
            {offer.interestCount > 0 && ` · ${offer.interestCount} interested`}
          </span>
          <OfferInterestButton offer={offer} state={state} />
        </div>
      </div>
    </article>
  );
}
