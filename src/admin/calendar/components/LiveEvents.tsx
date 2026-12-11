import { useState } from 'react';
import { Link } from 'react-router-dom';
import { canSeeAdminLink } from '../../../common/auth/navigationAccess';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useAuth } from '../../../common/auth/useAuth';
import { useContent } from '../../../common/content/ContentContext';
import type { Entry } from '../../../common/content/schema';
import '../../../common/groups/pages/Groups.css';
import { usePendingEvents } from '../../../common/calendar/queries';
import { EventEditor } from './EventEditor';
import { EventsDirectory } from './EventsDirectory';
import { PendingEvents } from './PendingEvents';
import './LiveEvents.css';

export function LiveEvents() {
  const { user, loading } = useAuth();
  const {
    content: { events },
    eventsStatus,
    retryCommunity,
  } = useContent();
  const [editing, setEditing] = useState<Entry | 'new' | null>(null);
  // Set after creating an event with an announcement draft, to point at the drafts.
  const [announced, setAnnounced] = useState(false);
  const canWrite = hasAdminScope(user, 'events:write');
  const canAnnounce = hasAdminScope(user, 'announcements:write');
  const canPublish = hasAdminScope(user, 'content:publish');
  const { pending, reload: reloadPending } = usePendingEvents(canWrite || canPublish);

  function edit(entry: Entry | 'new') {
    setEditing(entry);
    setAnnounced(false);
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">CONTENT</p>
          <h1>Events</h1>
          <p>Gatherings for the church community.</p>
        </div>
        {canWrite && (
          <button
            className="admin-outline-button admin-add-event"
            type="button"
            onClick={() => edit('new')}
          >
            Add event
          </button>
        )}
      </div>
      {!canWrite && !canPublish && (
        <p className="admin-access-notice">
          You need event management access to create or edit events.
        </p>
      )}
      {announced && canSeeAdminLink('/admin/announcements', loading ? null : user) && (
        <p>
          <Link className="link" to="/admin/announcements">
            Review announcement drafts
          </Link>
        </p>
      )}
      {canWrite && editing && (
        <EventEditor
          key={editing === 'new' ? 'new' : editing.id}
          entry={editing}
          events={events}
          canAnnounce={canAnnounce}
          canPublish={canPublish}
          onClose={() => setEditing(null)}
          onSaved={({ created, announcement }) => {
            if (created) {
              void reloadPending();
              setAnnounced(announcement);
            }
            setEditing(null);
            retryCommunity();
          }}
        />
      )}
      {(canWrite || canPublish) && pending.length > 0 && (
        <PendingEvents
          pending={pending}
          canPublish={canPublish}
          onMoved={async () => {
            await reloadPending();
            retryCommunity();
          }}
        />
      )}
      <EventsDirectory
        events={events}
        status={eventsStatus}
        onRetry={retryCommunity}
        canWrite={canWrite}
        onEdit={edit}
      />
    </div>
  );
}
