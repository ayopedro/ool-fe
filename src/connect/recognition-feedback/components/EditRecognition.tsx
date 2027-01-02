import { useState, type FormEvent } from 'react';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  updateRecognition,
  type NamedRecipient,
  type Recognition,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { errorMessage } from '../../../common/lib/errors';
import { FormError } from '../../../common/components/FormError';
import { Modal } from '../../../common/components/Modal';
import { RecipientPicker } from './RecipientPicker';

/** For its author: change the message and add people or groups, in a modal. */
export function EditRecognition({
  recognition,
  onUpdated,
}: {
  recognition: Recognition;
  onUpdated: (updated: Recognition) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="recognition-text-button" type="button" onClick={() => setOpen(true)}>
        <Pencil size={16} aria-hidden="true" />
        Edit
      </button>
      <Modal
        open={open}
        title="Edit recognition"
        description="Change the message or add people and groups. Everyone you add will be told."
        onClose={() => setOpen(false)}
        size="large"
      >
        {open && (
          <EditForm
            recognition={recognition}
            onDone={(updated) => {
              setOpen(false);
              onUpdated(updated);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function EditForm({
  recognition,
  onDone,
}: {
  recognition: Recognition;
  onDone: (updated: Recognition) => void;
}) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState(recognition.content);
  const [chosen, setChosen] = useState<NamedRecipient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!content.trim()) {
      setError('Write a message.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const updated = await updateRecognition(recognition.id, {
        content,
        recipients: chosen.map(({ type, id }) => ({ type, id })),
      });
      void queryClient.invalidateQueries({ queryKey: ['recognitions'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success('The recognition has been updated.');
      onDone(updated);
    } catch (failure) {
      setError(errorMessage(failure, 'The recognition could not be updated. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <form className="recognition-panel is-in-modal" onSubmit={save} noValidate>
      <label htmlFor="recognition-edit-content">Message</label>
      <textarea
        placeholder="Write your message of thanks"
        id="recognition-edit-content"
        rows={5}
        maxLength={5000}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        aria-invalid={Boolean(error) && !content.trim()}
        aria-describedby={error ? 'recognition-edit-error' : undefined}
      />
      {recognition.canAddRecipients && (
        <RecipientPicker
          chosen={chosen}
          onChange={setChosen}
          named={recognition.recipients}
          invalid={false}
          errorId="recognition-edit-error"
          legend="Add people or groups (optional)"
        />
      )}
      <FormError id="recognition-edit-error" message={error ?? undefined} />
      <button className="btn" type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}
