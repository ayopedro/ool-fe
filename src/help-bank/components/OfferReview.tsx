import { useState } from 'react';
import type { OfferStatus, ReviewOffer } from '../api/types';
import { useLoad } from '../../hooks/useLoad';
import { getReviewOffers, decideOffer } from '../api/help-bank';
import { type Decision, offerTabs, date } from '../reviewFormat';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { offerStatusLabels, offerTypeLabels } from '../labels';
import { Loading } from '../../components/Loading';
import { OfferCover } from './OfferCover';
import { Check, MessageSquareWarning, X } from 'lucide-react';
import { Modal } from '../../components/Modal';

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
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!deciding || busy) return;
    if (deciding.decision !== 'APPROVED' && !note.trim()) {
      toast.error('Add a note so they know what to change.');
      return;
    }
    setBusy(true);
    try {
      await decideOffer(deciding.offer.id, deciding.decision, note);
      setOffers((current) => current?.filter((offer) => offer.id !== deciding.offer.id));
      toast.success(
        deciding.decision === 'APPROVED'
          ? 'Offer approved and now live.'
          : deciding.decision === 'DECLINED'
            ? 'Offer declined.'
            : 'Changes requested.',
      );
      setDeciding(null);
      setNote('');
    } catch (failure) {
      toast.error(errorMessage(failure, 'The decision could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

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
            <li key={offer.id} className="help-review-card">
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
                {(offer.location || offer.roomPrice) && (
                  <p className="help-activity-meta">
                    {[offer.roomPrice, offer.roomAvailability, offer.location]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                <p className="help-activity-meta">
                  From {offer.ownerName ?? 'a member'} ·{' '}
                  <a href={`mailto:${offer.ownerEmail}`}>{offer.ownerEmail}</a> ·{' '}
                  {date(offer.createdAt)}
                </p>
                {offer.reviewNote && (
                  <p className="help-review-note">
                    <strong>Last note:</strong> {offer.reviewNote}
                  </p>
                )}
                <div className="help-activity-actions">
                  {status !== 'APPROVED' && (
                    <button
                      className="btn btn-small"
                      type="button"
                      onClick={() => {
                        setNote('');
                        setDeciding({ offer, decision: 'APPROVED' });
                      }}
                    >
                      <Check size={16} aria-hidden="true" />
                      Approve
                    </button>
                  )}
                  <button
                    className="admin-outline-button"
                    type="button"
                    onClick={() => {
                      setNote('');
                      setDeciding({ offer, decision: 'CHANGES_REQUESTED' });
                    }}
                  >
                    <MessageSquareWarning size={16} aria-hidden="true" />
                    Request changes
                  </button>
                  {status !== 'DECLINED' && (
                    <button
                      className="admin-outline-button"
                      type="button"
                      onClick={() => {
                        setNote('');
                        setDeciding({ offer, decision: 'DECLINED' });
                      }}
                    >
                      <X size={16} aria-hidden="true" />
                      Decline
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deciding && (
        <Modal
          open
          title={
            deciding.decision === 'APPROVED'
              ? `Approve “${deciding.offer.title}”?`
              : deciding.decision === 'DECLINED'
                ? `Decline “${deciding.offer.title}”?`
                : `Request changes to “${deciding.offer.title}”`
          }
          description={
            deciding.decision === 'APPROVED'
              ? 'It will appear publicly in the Help Bank straight away.'
              : 'Your note is shown to the person who shared it.'
          }
          onClose={() => setDeciding(null)}
          footer={
            <>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => setDeciding(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-small"
                type="button"
                disabled={busy}
                onClick={() => {
                  void submit();
                }}
              >
                {busy
                  ? 'Saving…'
                  : deciding.decision === 'APPROVED'
                    ? 'Approve'
                    : deciding.decision === 'DECLINED'
                      ? 'Decline offer'
                      : 'Send note'}
              </button>
            </>
          }
        >
          <label className="help-modal-field">
            Note to {deciding.offer.ownerName ?? 'the member'}{' '}
            {deciding.decision === 'APPROVED' && <span className="prayer-optional">Optional</span>}
            <textarea
              rows={4}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={
                deciding.decision === 'APPROVED'
                  ? 'e.g. Thank you for sharing this!'
                  : 'e.g. Please remove the house number from the location.'
              }
              autoFocus
            />
          </label>
        </Modal>
      )}
    </>
  );
}
