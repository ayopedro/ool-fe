import { useState } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  addRecognitionRecipients,
  type NamedRecipient,
  type Recognition,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { errorMessage } from '../../../common/lib/errors';
import { FormError } from '../../../common/components/FormError';
import { RecipientPicker } from './RecipientPicker';

/** Naming more people or groups in a recognition. Only the newly named are told. */
export function AddRecipients({
  recognition,
  onAdded,
}: {
  recognition: Recognition;
  onAdded: (updated: Recognition) => void;
}) {
  const queryClient = useQueryClient();
  const [chosen, setChosen] = useState<NamedRecipient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pickerKey, setPickerKey] = useState(0);

  async function add() {
    if (!chosen.length) {
      setError('Choose who to add.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const updated = await addRecognitionRecipients(
        recognition.id,
        chosen.map(({ type, id }) => ({ type, id })),
      );
      onAdded(updated);
      setChosen([]);
      setPickerKey((key) => key + 1);
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success('Added to the recognition.');
    } catch (failure) {
      setError(errorMessage(failure, 'They could not be added. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="recognition-panel recognition-add"
      aria-labelledby="recognition-add-heading"
    >
      <div>
        <h2 id="recognition-add-heading">Add people or groups</h2>
        <p>Everyone you add will be told about this recognition.</p>
      </div>
      <RecipientPicker
        key={pickerKey}
        chosen={chosen}
        onChange={(next) => {
          setChosen(next);
          setError(null);
        }}
        named={recognition.recipients}
        invalid={Boolean(error)}
        errorId="recognition-add-error"
        legend="Who would you like to add?"
      />
      <FormError id="recognition-add-error" message={error ?? undefined} />
      <button className="btn" type="button" disabled={busy} onClick={add}>
        {busy ? 'Adding…' : chosen.length > 1 ? `Add ${chosen.length}` : 'Add'}
      </button>
    </section>
  );
}
