import { Modal } from '../../../common/components/Modal';
import { useContent } from '../../../common/content/ContentContext';
import { announcementEventPath } from '../../../common/content/announcementEvent';
import type { AnnouncementAdmin } from '../useAnnouncementAdmin';
import { AnnouncementEditor } from './AnnouncementEditor';

const emptyDraft = {
  title: '',
  body: '',
  date: null,
  location: null,
  imageUrl: null,
  imageAlt: null,
};

/** Creates a new announcement draft or edits an existing one. */
export function AnnouncementEditorModal({ admin }: { admin: AnnouncementAdmin }) {
  const {
    content: { events },
    eventsStatus,
  } = useContent();
  const { editing, busy, error, saveFailure, edit, save } = admin;
  if (!editing) return null;
  const eventPath = editing === 'new' ? null : announcementEventPath(editing.eventId, events);
  return (
    <Modal
      open
      size="large"
      title={editing === 'new' ? 'New announcement' : 'Edit announcement'}
      onClose={() => {
        if (!busy) edit(null);
      }}
    >
      <AnnouncementEditor
        key={editing === 'new' ? 'new' : editing.id}
        initial={editing === 'new' ? emptyDraft : editing}
        eventPath={eventPath}
        saving={busy}
        error={error}
        failure={saveFailure}
        onSave={(values) => {
          void save(values);
        }}
        onCancel={() => edit(null)}
      />
      {editing !== 'new' && editing.eventId && !eventPath && (
        <p>
          {eventsStatus === 'loading'
            ? 'Checking linked event…'
            : eventsStatus === 'error' || eventsStatus === 'unavailable'
              ? 'Could not check the linked event. Try loading events again.'
              : 'The event link will appear when the event is published and visible.'}
        </p>
      )}
    </Modal>
  );
}
