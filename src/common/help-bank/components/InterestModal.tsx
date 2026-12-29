import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Modal, ModalActions } from '../../components/Modal';
import type { Offer } from '../api/types';

type Props = {
  offer: Offer;
  busy: boolean;
  onSend: (note: string) => void;
  onClose: () => void;
};

/** Asks for an optional note before telling the person sharing an offer. */
export function InterestModal({ offer, busy, onSend, onClose }: Props) {
  const [note, setNote] = useState('');
  return (
    <Modal
      open
      title={`Interested in “${offer.title}”?`}
      description={`${offer.sharedBy ?? 'The person sharing it'} will see your name and email so they can get in touch.`}
      onClose={onClose}
      footer={
        <ModalActions
          onCancel={onClose}
          onConfirm={() => onSend(note)}
          busy={busy}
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
    </Modal>
  );
}
