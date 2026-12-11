import { useAnnouncementAdmin } from '../useAnnouncementAdmin';
import { AnnouncementEditorModal } from './AnnouncementEditorModal';
import { AnnouncementDrafts } from './AnnouncementDrafts';
import { PublishedAnnouncements } from './PublishedAnnouncements';
import { AnnouncementReview } from './AnnouncementReview';
import './LiveAnnouncements.css';

export function LiveAnnouncements() {
  const admin = useAnnouncementAdmin();
  const { canWrite, canPublish, editing, draftsError } = admin;

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">COMMUNICATIONS</p>
          <h1>Announcements</h1>
          <p>Review drafts and share updates with your community.</p>
        </div>
        {canWrite && (
          <button
            className="admin-outline-button admin-add-event"
            type="button"
            onClick={() => admin.edit('new')}
          >
            Add announcement
          </button>
        )}
      </div>
      {!canWrite && !canPublish && (
        <p className="admin-access-notice">
          You need announcement management access to create or publish announcements.
        </p>
      )}
      {canWrite && <AnnouncementEditorModal admin={admin} />}
      {!editing && draftsError && (
        <p role="alert">
          {draftsError}{' '}
          <button className="admin-outline-button" type="button" onClick={admin.reloadDrafts}>
            Try again
          </button>
        </p>
      )}
      <div className="admin-announcement-sections">
        {(canWrite || canPublish) && <AnnouncementDrafts admin={admin} />}
        <PublishedAnnouncements admin={admin} />
      </div>
      <AnnouncementReview admin={admin} />
    </div>
  );
}
