import { useState, type MouseEvent } from 'react';
import { MapPin } from 'lucide-react';
import { Modal } from '../../components/Modal';
import type { Offer } from '../api/types';
import { offerTypeLabels } from '../labels';
import { priceLabel } from '../price';
import type { HelpBankState } from '../useHelpBank';
import { OfferCover } from './OfferCover';
import { OfferInterestButton } from './OfferInterestButton';
import { OfferContactLink } from './OfferContactLink';

/** The offer's type and category. */
function OfferTags({ offer }: { offer: Offer }) {
  return (
    <div className="group-card-tags">
      <span className={`group-tag help-type-${offer.type.toLowerCase()}`}>
        {offerTypeLabels[offer.type]}
      </span>
      <span className="group-tag">{offer.category}</span>
    </div>
  );
}

/** Price, availability and area, when the offer has them. */
function OfferFacts({ offer }: { offer: Offer }) {
  const price = priceLabel(offer);
  if (!offer.location && !price) return null;
  return (
    <dl className="help-offer-facts">
      {price && (
        <div>
          <dt>Price</dt>
          <dd>{price}</dd>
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
            <MapPin size={16} aria-hidden="true" />
            {offer.location}
          </dd>
        </div>
      )}
    </dl>
  );
}

/** Who shared it, how many are interested, and what the viewer can do. */
function OfferFooter({ offer, state }: { offer: Offer; state: HelpBankState }) {
  return (
    <div className="help-offer-footer">
      <span className="help-offer-by">
        {offer.sharedBy ? `Shared by ${offer.sharedBy}` : 'Shared by a member'}
        {offer.interestCount > 0 && ` · ${offer.interestCount} interested`}
        {(offer.helpedCount ?? 0) > 0 &&
          ` · Helped ${offer.helpedCount} ${offer.helpedCount === 1 ? 'person' : 'people'}`}
      </span>
      <OfferInterestButton offer={offer} state={state} />
    </div>
  );
}

/** The whole offer, in a dialog: from a card, or from a link to it. */
export function OfferDetailModal({
  offer,
  state,
  open,
  onClose,
}: {
  offer: Offer;
  state: HelpBankState;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} title={offer.title} onClose={onClose}>
      {/* Showing interest opens its own dialog, so this one steps aside. */}
      <div
        className="help-offer-detail"
        onClickCapture={(event) => {
          if (
            (event.target as HTMLElement).closest('.help-offer-footer a, .help-offer-footer button')
          )
            onClose();
        }}
      >
        <OfferCover offer={offer} full />
        <OfferTags offer={offer} />
        <p className="help-offer-detail-text">{offer.description}</p>
        <OfferFacts offer={offer} />
        {!offer.isMine && <OfferContactLink offer={offer} />}
        <OfferFooter offer={offer} state={state} />
      </div>
    </Modal>
  );
}

/** One offer in the Help Bank listings. Tapping it opens the whole offer. */
export function OfferCard({ offer, state }: { offer: Offer; state: HelpBankState }) {
  const [open, setOpen] = useState(false);
  // The card opens the offer, except where a link or button inside it was tapped.
  const openFromCard = (event: MouseEvent) => {
    if (!(event.target as HTMLElement).closest('a, button')) setOpen(true);
  };
  return (
    <>
      <article className="help-offer" onClick={openFromCard}>
        <OfferCover offer={offer} />
        <div className="help-offer-body">
          <OfferTags offer={offer} />
          <h3>
            <button className="help-offer-open" type="button" onClick={() => setOpen(true)}>
              {offer.title}
            </button>
          </h3>
          <p>{offer.description}</p>
          <OfferFacts offer={offer} />
          {!offer.isMine && <OfferContactLink offer={offer} />}
          <OfferFooter offer={offer} state={state} />
        </div>
      </article>
      <OfferDetailModal offer={offer} state={state} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
