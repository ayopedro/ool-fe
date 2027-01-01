import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { deleteRecognition } from '../../../common/recognition-feedback/api/recognition-feedback';
import { errorMessage } from '../../../common/lib/errors';

/** Delete, with a confirmation step. Its reactions and comments go too. */
export function DeleteRecognition({ id, onDeleted }: { id: string; onDeleted: () => void }) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await deleteRecognition(id);
      toast.success('The recognition has been deleted.');
      void queryClient.invalidateQueries({ queryKey: ['recognitions'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      onDeleted();
    } catch (failure) {
      toast.error(errorMessage(failure, 'The recognition could not be deleted.'));
      setBusy(false);
    }
  }

  if (!confirming)
    return (
      <button
        className="recognition-text-button recognition-delete"
        type="button"
        onClick={() => setConfirming(true)}
      >
        <Trash2 size={16} aria-hidden="true" />
        Delete
      </button>
    );
  return (
    <div className="recognition-confirm" role="group" aria-label="Delete this recognition?">
      <p>Delete this recognition? Its reactions and comments will go too.</p>
      <button
        className="btn btn-small recognition-delete-confirm"
        type="button"
        disabled={busy}
        onClick={remove}
      >
        {busy ? 'Deleting…' : 'Yes, delete'}
      </button>
      <button
        className="btn btn-small btn-ghost"
        type="button"
        disabled={busy}
        onClick={() => setConfirming(false)}
      >
        Keep it
      </button>
    </div>
  );
}
