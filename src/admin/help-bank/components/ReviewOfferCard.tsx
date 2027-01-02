import { priceLabel } from '../../../common/help-bank/price';
import { Check, MessageSquareWarning, X } from 'lucide-react';
import type { OfferStatus, ReviewOffer } from '../../../common/help-bank/api/types';
import { offerTypeLabels } from '../../../common/help-bank/labels';
import { type Decision, date } from '../../../common/help-bank/reviewFormat';
import { OfferCover } from '../../../common/help-bank/components/OfferCover';

export function ReviewOfferCard({
  offer,
  status,
  onDecide,
}: {
  offer: ReviewOffer;
  status: OfferStatus;
  onDecide: (decision: Decision) => void;
}) {
  return (
    <li className="help-review-card">
      <OfferCover offer={offer} />
      <div className="help-review-body">
        <div className="group-card-tags">
          <span className="group-tag">{offerTypeLabels[offer.type]}</span>
          <span className="group-tag">{offer.category}</span>
          {offer.interestCount > 0 && (
            <span className="group-tag">{offer.interestCount} interested</span>
          )}
        </div>
        <h3>{offer.title}</h3>
        <p>{offer.description}</p>
        {(offer.location || priceLabel(offer)) && (
          <p className="help-activity-meta">
            {[priceLabel(offer), offer.roomAvailability, offer.location]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
        <p className="help-activity-meta">
          From {offer.ownerName ?? 'a member'} ·{' '}
          <a href={`mailto:${offer.ownerEmail}`}>{offer.ownerEmail}</a> · {date(offer.createdAt)}
        </p>
        {offer.reviewNote && (
          <p className="help-review-note">
            <strong>Last note:</strong> {offer.reviewNote}
          </p>
        )}
        {offer.handovers.length > 0 && (
          <p className="help-activity-meta">
            {/* Only the owner, the recipient and the Help Bank team see who things went to. */}
            <strong>{offer.type === 'SERVICE' ? 'Helped:' : 'Went to:'}</strong>{' '}
            {offer.handovers
              .map(
                (handover) =>
                  `${handover.name ?? 'someone not on the Help Bank'} (${date(handover.createdAt)})`,
              )
              .join(', ')}
          </p>
        )}
        <div className="help-activity-actions">
          {status !== 'APPROVED' && (
            <button className="btn btn-small" type="button" onClick={() => onDecide('APPROVED')}>
              <Check size={16} aria-hidden="true" />
              Approve
            </button>
          )}
          <button
            className="admin-outline-button"
            type="button"
            onClick={() => onDecide('CHANGES_REQUESTED')}
          >
            <MessageSquareWarning size={16} aria-hidden="true" />
            Request changes
          </button>
          {status !== 'DECLINED' && (
            <button
              className="admin-outline-button"
              type="button"
              onClick={() => onDecide('DECLINED')}
            >
              <X size={16} aria-hidden="true" />
              Decline
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
