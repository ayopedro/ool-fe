import { useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '../../../common/components/Modal';
import { errorMessage } from '../../../common/lib/errors';
import { decideOffer } from '../../../common/help-bank/api/help-bank';
import type { ReviewOffer } from '../../../common/help-bank/api/types';
import type { Decision } from '../../../common/help-bank/reviewFormat';

export function OfferDecisionModal({
  deciding,
  onClose,
  onDecided,
}: {
  deciding: { offer: ReviewOffer; decision: Decision };
  onClose: () => void;
  onDecided: (offerId: string) => void;
}) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    if (deciding.decision !== 'APPROVED' && !note.trim()) {
      toast.error('Add a note so they know what to change.');
      return;
    }
    setBusy(true);
    try {
      await decideOffer(deciding.offer.id, deciding.decision, note);
      toast.success(
        deciding.decision === 'APPROVED'
          ? 'Offer approved and now live.'
          : deciding.decision === 'DECLINED'
            ? 'Offer declined.'
            : 'Changes requested.',
      );
      onDecided(deciding.offer.id);
    } catch (failure) {
      toast.error(errorMessage(failure, 'The decision could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  return (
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
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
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
  );
}
