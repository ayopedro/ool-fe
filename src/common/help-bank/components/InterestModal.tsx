import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Modal, ModalActions } from '../../components/Modal';
import type { Offer } from '../api/types';
import { HelpBankTermsList, TermsCheckbox } from '../terms/HelpBankTerms';
import { useHelpBankTerms } from '../terms/useHelpBankTerms';

type Props = {
  offer: Offer;
  busy: boolean;
  onSend: (note: string) => void;
  onClose: () => void;
};

/** Asks for an optional note before telling the person sharing an offer. */
export function InterestModal({ offer, busy, onSend, onClose }: Props) {
  const [note, setNote] = useState('');
  // First time in the Help Bank: agree to the terms along with the interest.
  const terms = useHelpBankTerms();
  const [agreed, setAgreed] = useState(false);
  const needsTerms = !terms.accepted;
  const send = async () => {
    if (needsTerms && !(await terms.accept())) return;
    onSend(note);
  };
  return (
    <Modal
      open
      title={`Interested in “${offer.title}”?`}
      description={`${offer.sharedBy ?? 'The person sharing it'} will see your name and email so they can get in touch.`}
      onClose={onClose}
      footer={
        <ModalActions
          onCancel={onClose}
          onConfirm={send}
          disabled={(needsTerms && !agreed) || terms.loading}
          busy={busy || terms.busy}
          busyLabel="Sending…"
        >
          <Heart size={16} aria-hidden="true" />
          Send my interest
        </ModalActions>
      }
    >
      <label className="help-modal-field">
        Add a short note <span className="prayer-optional">Optional</span>
        <textarea
          rows={3}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="e.g. This would really help us. I can collect at the weekend."
          autoFocus
        />
      </label>
      {needsTerms && !terms.loading && (
        <div className="help-terms help-terms-compact">
          <p>
            <strong>First time using the Help Bank?</strong> Please read and agree to these first.
          </p>
          <HelpBankTermsList />
          <TermsCheckbox checked={agreed} onChange={setAgreed} />
        </div>
      )}
    </Modal>
  );
}
