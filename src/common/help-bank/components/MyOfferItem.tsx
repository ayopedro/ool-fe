import { Link } from 'react-router-dom';
import { Mail, Pencil, XCircle } from 'lucide-react';
import { usePortalPath } from '../../hooks/usePortalPath';
import type { getMyActivity } from '../api/help-bank';
import { offerStatusLabels, offerTypeLabels } from '../labels';
import { dayDate as date } from '../reviewFormat';
import { OfferCover } from './OfferCover';
import { OfferHandovers } from './OfferHandovers';

type MyOffer = Awaited<ReturnType<typeof getMyActivity>>['offers'][number];

export function MyOfferItem({
  offer,
  busy,
  onClose,
  onChanged,
}: {
  offer: MyOffer;
  busy: boolean;
  onClose: () => void;
  /** Something about it changed on the server (e.g. who it went to): load it again. */
  onChanged: () => void;
}) {
  const hb = usePortalPath();
  return (
    <li className="help-activity-offer">
      <OfferCover offer={offer} />
      <div className="help-activity-body">
        <div className="group-card-tags">
          <span className={`help-status help-status-${offer.status.toLowerCase()}`}>
            {offerStatusLabels[offer.status]}
          </span>
          <span className="group-tag">{offerTypeLabels[offer.type]}</span>
        </div>
        <h3>{offer.title}</h3>
        <p className="help-activity-meta">Shared {date(offer.createdAt)}</p>
        {offer.reviewNote && (
          <p className="help-review-note">
            <strong>Note from the Help Bank team:</strong> {offer.reviewNote}
          </p>
        )}
        {offer.interests.length > 0 && (
          <div className="help-interests">
            <p>
              <strong>
                {offer.interests.length} {offer.interests.length === 1 ? 'person is' : 'people are'}{' '}
                interested
              </strong>
            </p>
            <ul>
              {offer.interests.map((interest) => (
                <li key={interest.userId}>
                  <span>{interest.name ?? 'A member'}</span>
                  {interest.message && <q>{interest.message}</q>}
                  <a
                    href={`mailto:${interest.email}?subject=${encodeURIComponent(`Your interest in “${offer.title}”`)}`}
                  >
                    <Mail size={16} aria-hidden="true" />
                    {interest.email}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <OfferHandovers offer={offer} onChanged={onChanged} />
        {offer.status !== 'CLOSED' && offer.status !== 'DECLINED' && offer.status !== 'TAKEN' && (
          <div className="help-activity-actions">
            <Link
              className="admin-outline-button"
              to={hb(`/help-bank/offer?edit=${encodeURIComponent(offer.id)}`)}
            >
              <Pencil size={16} aria-hidden="true" />
              Edit
            </Link>
            <button
              className="admin-outline-button"
              type="button"
              disabled={busy}
              onClick={onClose}
            >
              <XCircle size={16} aria-hidden="true" />
              Close offer
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
