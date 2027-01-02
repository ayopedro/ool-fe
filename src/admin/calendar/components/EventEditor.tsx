import { FormError } from '../../../common/components/FormError';
import { Modal } from '../../../common/components/Modal';
import type { Entry } from '../../../common/content/schema';
import { useEventEditor } from '../useEventEditor';
import { EventDetailsFields } from './EventDetailsFields';
import { EventScheduleFields } from './EventScheduleFields';

/** Creates or edits one event. Mount it afresh (with a `key`) for each event. */
export function EventEditor({
  entry,
  events,
  canAnnounce,
  canPublish,
  onClose,
  onSaved,
}: {
  entry: Entry | 'new';
  events: Entry[];
  canAnnounce: boolean;
  canPublish: boolean;
  onClose: () => void;
  onSaved: (result: { created: boolean; announcement: boolean }) => void;
}) {
  const editor = useEventEditor({ entry, events, canPublish, onSaved });
  const { form, busy, error } = editor;
  const errors = form.formState.errors;
  const isNew = entry === 'new';
  return (
    <Modal
      open
      size="large"
      title={isNew ? 'New event' : 'Edit event'}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <form className="cms-editor admin-modal-form" onSubmit={editor.save} noValidate>
        <label>
          Title
          <input
            placeholder="e.g. Youth service"
            {...form.register('title')}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'event-title-error' : undefined}
            required
            maxLength={200}
          />
          <FormError id="event-title-error" message={errors.title?.message} />
        </label>
        <EventScheduleFields schedule={editor.schedule} />
        <EventDetailsFields form={form} image={editor.image} busy={busy} />
        {isNew && canAnnounce && (
          <label className="cms-checkbox">
            <input
              type="checkbox"
              checked={editor.createAnnouncement}
              onChange={(e) => editor.setCreateAnnouncement(e.target.checked)}
            />{' '}
            Create an announcement draft for review
          </label>
        )}
        {isNew && !canAnnounce && (
          <p className="small">
            Announcement management access is required to create a draft with this event.
          </p>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="cms-actions">
          <button className="btn btn-small" disabled={busy} type="submit">
            {busy ? 'Saving…' : 'Save event'}
          </button>
          <button
            className="btn btn-ghost btn-small"
            disabled={busy}
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
