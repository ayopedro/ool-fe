import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { formatDateTime } from '../../../common/lib/dates';
import { addNewcomerNote, type NewcomerDetail } from '../../../common/newcomers/api/newcomers';
import type { NewcomerDetailState } from '../useNewcomerDetail';
import { EmptyState } from '../../../common/components/StateMessage';

type Props = { id: string; person: NewcomerDetail; state: NewcomerDetailState };

/** The team's notes on following someone up, newest first. */
export function NewMemberNotes({ id, person, state }: Props) {
  const [note, setNote] = useState('');
  return (
    <section className="new-member-notes" aria-labelledby="new-member-notes">
      <h3 id="new-member-notes">
        <MessageSquare size={16} aria-hidden="true" />
        Follow-up notes
      </h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const body = note.trim();
          if (body)
            void state.run(
              'note',
              () => addNewcomerNote(id, body),
              () => {
                setNote('');
                return 'Note added.';
              },
            );
        }}
      >
        <label className="sr-only" htmlFor="new-member-note">
          Add a note
        </label>
        <textarea
          id="new-member-note"
          rows={2}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={2000}
          placeholder="e.g. Called on Tuesday, coming to the youth service on Friday"
        />
        <button
          className="btn btn-small"
          type="submit"
          disabled={!note.trim() || state.busy === 'note'}
        >
          {state.busy === 'note' ? 'Adding…' : 'Add note'}
        </button>
      </form>
      {person.notes.length === 0 ? (
        <EmptyState size="inline">No notes yet.</EmptyState>
      ) : (
        <ol>
          {person.notes.map((item) => (
            <li key={item.id}>
              <p>{item.body}</p>
              <small>
                {item.authorName} · {formatDateTime(item.createdAt)}
              </small>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
