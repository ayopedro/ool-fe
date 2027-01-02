import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Lock, Undo2 } from 'lucide-react';
import { Modal, ModalActions } from '../../components/Modal';
import { errorMessage } from '../../lib/errors';
import { addHandover, removeHandover } from '../api/help-bank';
import type { MyActivity } from '../api/types';
import { dayDate as date } from '../reviewFormat';

type MyOffer = MyActivity['offers'][number];

/** Words for marking an offer as gone, by what it is. */
const wording = {
  ITEM: { action: 'Mark as taken', went: 'Went to', question: 'Who did it go to?' },
  ROOM: { action: 'Mark as let', went: 'Let to', question: 'Who is taking the room?' },
  SERVICE: {
    action: 'Record someone you helped',
    went: 'Helped',
    question: 'Who did you help?',
  },
} as const;

const SOMEONE_ELSE = '';

/**
 * Who an offer went to: one person for an item or room (which then leaves the listings), each
 * person helped for a service (which stays up). The names are private to the owner, the
 * recipient and the Help Bank team; everyone else sees only "Taken" or a count.
 */
export function OfferHandovers({ offer, onChanged }: { offer: MyOffer; onChanged: () => void }) {
  const [choosing, setChoosing] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const words = wording[offer.type];
  const service = offer.type === 'SERVICE';
  const recorded = new Set(offer.handovers.map((handover) => handover.name));
  // People already recorded for a service aren't offered again.
  const people = offer.interests.filter((interest) => !service || !recorded.has(interest.name));
  const canAdd = offer.status === 'APPROVED';

  async function save() {
    if (choice === null) return;
    setBusy(true);
    try {
      await addHandover(offer.id, choice === SOMEONE_ELSE ? null : choice);
      toast.success(service ? 'Recorded. Thank you for helping!' : 'Marked as taken.');
      setChoosing(false);
      setChoice(null);
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'That could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  async function undo(handoverId: string) {
    setBusy(true);
    try {
      await removeHandover(offer.id, handoverId);
      toast.success(service ? 'Removed.' : 'It’s back on the Help Bank.');
      onChanged();
    } catch (failure) {
      toast.error(errorMessage(failure, 'That could not be undone.'));
    } finally {
      setBusy(false);
    }
  }

  if (!canAdd && !offer.handovers.length) return null;
  return (
    <div className="help-handovers">
      {offer.handovers.length > 0 && (
        <>
          <p className="help-handovers-title">
            <CheckCircle2 size={16} aria-hidden="true" />
            {service
              ? `Helped ${offer.handovers.length} ${offer.handovers.length === 1 ? 'person' : 'people'}`
              : words.went}
          </p>
          <ul>
            {offer.handovers.map((handover) => (
              <li key={handover.id}>
                <span>
                  {handover.name ?? 'Someone not on the Help Bank'} · {date(handover.createdAt)}
                </span>
                <button
                  className="help-handover-undo"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void undo(handover.id);
                  }}
                >
                  <Undo2 size={16} aria-hidden="true" />
                  Undo
                </button>
              </li>
            ))}
          </ul>
          <p className="help-handovers-private">
            <Lock size={16} aria-hidden="true" />
            Only you, they and the Help Bank team can see this.
          </p>
        </>
      )}
      {canAdd && (
        <button className="admin-outline-button" type="button" onClick={() => setChoosing(true)}>
          <CheckCircle2 size={16} aria-hidden="true" />
          {words.action}
        </button>
      )}
      <Modal
        open={choosing}
        title={words.question}
        description={
          service
            ? 'It stays on the Help Bank, which shows how many people it has helped, never who.'
            : 'It comes off the Help Bank and shows as taken. Only you, they and the Help Bank team see who.'
        }
        onClose={() => setChoosing(false)}
        footer={
          <ModalActions
            onCancel={() => setChoosing(false)}
            onConfirm={save}
            disabled={choice === null}
            busy={busy}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            {service ? 'Record' : words.action}
          </ModalActions>
        }
      >
        <fieldset className="help-handover-choices">
          <legend className="sr-only">{words.question}</legend>
          {people.map((person) => (
            <label key={person.userId}>
              <input
                type="radio"
                name={`handover-${offer.id}`}
                checked={choice === person.userId}
                onChange={() => setChoice(person.userId)}
              />
              {person.name ?? 'A member'}
            </label>
          ))}
          <label>
            <input
              type="radio"
              name={`handover-${offer.id}`}
              checked={choice === SOMEONE_ELSE}
              onChange={() => setChoice(SOMEONE_ELSE)}
            />
            Someone not on the Help Bank
          </label>
        </fieldset>
      </Modal>
    </div>
  );
}
