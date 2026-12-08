import { useCallback, useEffect, useState } from 'react';
import { Loading } from './Loading';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { formErrorMessage } from '../auth/formErrors';
import { useContent } from '../content/ContentContext';
import type { Announcement } from '../content/community';
import { isStreamUrl } from '../content/livestream';
import { Modal } from './Modal';
import { AnnouncementEditor, type AnnouncementEdit } from './AnnouncementEditor';
import { useConfirmation } from './Confirmation';
import { announcementEventPath } from '../content/announcementEvent';
import { Link } from 'react-router-dom';
import { RowActions } from './RowActions';
import './LiveAnnouncements.css';
import { formatEventDate } from '../content/events';
import { clockLabel } from '../content/eventTime';
import { Check, Eye, Pencil, Send, Trash2, Undo2 } from 'lucide-react';

const emptyDraft = {
  title: '',
  body: '',
  date: null,
  location: null,
  imageUrl: null,
  imageAlt: null,
};

export function LiveAnnouncements() {
  const confirm = useConfirmation();
  const { user, request } = useAuth();
  const {
    announcements,
    announcementsStatus,
    retryCommunity,
    content: { events },
    eventsStatus,
  } = useContent();
  const [drafts, setDrafts] = useState<Announcement[]>([]);
  const [editing, setEditing] = useState<Announcement | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveFailure, setSaveFailure] = useState<unknown>(null);
  const canWrite = hasAdminScope(user, 'announcements:write');
  const canPublish = hasAdminScope(user, 'content:publish');
  const [queue, setQueue] = useState<'all' | 'DRAFT' | 'PENDING_APPROVAL'>('all');
  // The announcement being read in full, so a reviewer can approve it from there.
  const [viewing, setViewing] = useState<Announcement | null>(null);

  const getDrafts = useCallback(async () => {
    const items = await request<Announcement[]>('announcements/drafts', 'GET');
    if (!Array.isArray(items)) throw new Error('Unexpected announcement drafts response.');
    return items;
  }, [request]);

  const loadDrafts = useCallback(async () => {
    try {
      const items = await getDrafts();
      setDrafts(items);
      setLoadError(null);
    } catch (failure) {
      setLoadError(
        failure instanceof Error ? failure.message : 'Could not load announcement drafts.',
      );
    } finally {
      setLoading(false);
    }
  }, [getDrafts]);

  useEffect(() => {
    if (!canWrite) return;
    let active = true;
    getDrafts()
      .then((items) => {
        if (active) {
          setDrafts(items);
          setLoadError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) {
          setLoadError(
            failure instanceof Error ? failure.message : 'Could not load announcement drafts.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canWrite, getDrafts]);

  async function save(values: AnnouncementEdit) {
    if (!editing || busy) return;
    setBusy(true);
    setError(null);
    setSaveFailure(null);
    try {
      let imageUrl = editing === 'new' ? null : editing.imageUrl;
      if (values.removeImage) imageUrl = null;
      if (values.image) {
        const form = new FormData();
        form.append('file', values.image);
        const result = await request<{ url: string }>(
          'uploads/images?folder=announcements',
          'POST',
          form,
        );
        if (!result || !isStreamUrl(result.url))
          throw new Error('The image upload returned an invalid URL.');
        imageUrl = result.url;
      }
      const body = {
        title: values.title,
        body: values.body,
        date: values.date || null,
        time: values.time || null,
        location: values.location || null,
        imageUrl,
        imageAlt: imageUrl ? values.imageAlt || null : null,
      };
      if (editing === 'new') await request<Announcement>('announcements', 'POST', body);
      else
        await request<Announcement>(
          `announcements/${encodeURIComponent(editing.id)}`,
          'PATCH',
          body,
        );
      setEditing(null);
      toast.success('Announcement draft saved.');
      await loadDrafts();
    } catch (failure) {
      setSaveFailure(failure);
      const message = formErrorMessage(failure, 'Could not save the draft.', [
        'title',
        'body',
        'date',
        'time',
        'location',
        'imageAlt',
      ]);
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function publish(draft: Announcement) {
    if (
      busy ||
      !(await confirm({
        message: `Publish "${draft.title}" for everyone to see?`,
        confirmLabel: 'Publish',
      }))
    )
      return;
    await move(draft, 'publish', 'Announcement published.', 'Could not publish the announcement.');
    retryCommunity();
  }

  async function move(
    draft: Announcement,
    action: 'publish' | 'submit' | 'reject',
    success: string,
    fallback: string,
  ) {
    setBusy(true);
    setError(null);
    try {
      await request(`announcements/${encodeURIComponent(draft.id)}/${action}`, 'POST');
      toast.success(success);
      await loadDrafts();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : fallback);
    } finally {
      setBusy(false);
    }
  }

  async function remove(announcement: Announcement) {
    if (
      busy ||
      !(await confirm({
        message: `Delete "${announcement.title}"? This permanently removes its reactions and notifications, but not any linked event.`,
        confirmLabel: 'Delete',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`announcements/${encodeURIComponent(announcement.id)}`, 'DELETE');
      if (announcement.status !== 'PUBLISHED')
        setDrafts((previous) => previous.filter((item) => item.id !== announcement.id));
      else retryCommunity();
      toast.success('Announcement deleted.');
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'Could not delete the announcement.',
      );
    } finally {
      setBusy(false);
    }
  }

  const shownDrafts = queue === 'all' ? drafts : drafts.filter((item) => item.status === queue);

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
            onClick={() => {
              setError(null);
              setSaveFailure(null);
              setEditing('new');
            }}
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
      {canWrite && editing && (
        <Modal
          open
          size="large"
          title={editing === 'new' ? 'New announcement' : 'Edit announcement'}
          onClose={() => {
            if (!busy) {
              setEditing(null);
              setError(null);
              setSaveFailure(null);
            }
          }}
        >
          <AnnouncementEditor
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? emptyDraft : editing}
            eventPath={editing === 'new' ? null : announcementEventPath(editing.eventId, events)}
            saving={busy}
            error={error}
            failure={saveFailure}
            onSave={(values) => {
              void save(values);
            }}
            onCancel={() => {
              setEditing(null);
              setError(null);
              setSaveFailure(null);
            }}
          />
          {editing !== 'new' &&
            editing.eventId &&
            !announcementEventPath(editing.eventId, events) && (
              <p>
                {eventsStatus === 'loading'
                  ? 'Checking linked event…'
                  : eventsStatus === 'error' || eventsStatus === 'unavailable'
                    ? 'Could not check the linked event. Try loading events again.'
                    : 'The event link will appear when the event is published and visible.'}
              </p>
            )}
        </Modal>
      )}
      {!editing && loadError && (
        <p role="alert">
          {loadError}{' '}
          <button
            className="admin-outline-button"
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDrafts();
            }}
          >
            Try again
          </button>
        </p>
      )}
      <div className="admin-announcement-sections">
        {(canWrite || canPublish) && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Drafts and approvals</h2>
                <p>
                  Drafts are private until published.{' '}
                  {canPublish
                    ? 'Approve or reject pending ones.'
                    : 'Submit drafts for approval to have them published.'}
                </p>
              </div>
              <label className="admin-filter">
                Show{' '}
                <select
                  value={queue}
                  onChange={(event) => setQueue(event.target.value as typeof queue)}
                >
                  <option value="all">All</option>
                  <option value="DRAFT">Drafts</option>
                  <option value="PENDING_APPROVAL">
                    Pending approval (
                    {drafts.filter((item) => item.status === 'PENDING_APPROVAL').length})
                  </option>
                </select>
              </label>
            </div>
            {loading ? (
              <Loading className="admin-empty">Loading drafts…</Loading>
            ) : loadError ? null : shownDrafts.length === 0 ? (
              <p className="admin-empty">
                {queue === 'PENDING_APPROVAL'
                  ? 'Nothing is waiting for approval.'
                  : 'No drafts yet.'}
              </p>
            ) : (
              <div
                className="admin-table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Announcement drafts"
              >
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Title</th>
                      <th scope="col">Message</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="row-actions-cell">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownDrafts.map((draft) => {
                      const eventPath = announcementEventPath(draft.eventId, events);
                      return (
                        <tr key={draft.id}>
                          <th scope="row">{draft.title}</th>
                          <td>
                            <span className="admin-clamp">{draft.body}</span>
                            {eventPath && (
                              <Link
                                className="link"
                                to={eventPath}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View event
                              </Link>
                            )}
                            {draft.eventId && !eventPath && (
                              <small>
                                {eventsStatus === 'loading'
                                  ? 'Checking linked event…'
                                  : eventsStatus === 'error' || eventsStatus === 'unavailable'
                                    ? 'Could not check the linked event.'
                                    : 'Event link available when the event is published and visible.'}
                              </small>
                            )}
                          </td>
                          <td>
                            {draft.status === 'PENDING_APPROVAL' ? 'Pending approval' : 'Draft'}
                          </td>
                          <td className="row-actions-cell">
                            <RowActions
                              label={draft.title}
                              disabled={busy}
                              actions={[
                                {
                                  label: 'View',
                                  icon: Eye,
                                  onSelect: () => setViewing(draft),
                                },
                                {
                                  label: 'Edit',
                                  icon: Pencil,
                                  hidden: !(canWrite && draft.status === 'DRAFT'),
                                  disabled: Boolean(editing),
                                  onSelect: () => {
                                    setError(null);
                                    setSaveFailure(null);
                                    setEditing(draft);
                                  },
                                },
                                {
                                  label:
                                    draft.status === 'PENDING_APPROVAL' ? 'Approve' : 'Publish',
                                  icon: Check,
                                  hidden: !canPublish,
                                  onSelect: () => {
                                    void publish(draft);
                                  },
                                },
                                {
                                  label: 'Reject',
                                  icon: Undo2,
                                  hidden: !(canPublish && draft.status === 'PENDING_APPROVAL'),
                                  onSelect: () => {
                                    void move(
                                      draft,
                                      'reject',
                                      'Announcement sent back to draft.',
                                      'Could not reject the announcement.',
                                    );
                                  },
                                },
                                {
                                  label: 'Submit for approval',
                                  icon: Send,
                                  hidden: !(!canPublish && canWrite && draft.status === 'DRAFT'),
                                  onSelect: () => {
                                    void move(
                                      draft,
                                      'submit',
                                      'Submitted for approval.',
                                      'Could not submit the announcement.',
                                    );
                                  },
                                },
                                {
                                  label: 'Delete',
                                  icon: Trash2,
                                  danger: true,
                                  hidden: !canWrite,
                                  disabled: Boolean(editing),
                                  onSelect: () => {
                                    void remove(draft);
                                  },
                                },
                              ]}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Published announcements</h2>
              <p>Visible to everyone.</p>
            </div>
          </div>
          {announcementsStatus === 'loading' ? (
            <Loading className="admin-empty">Loading announcements…</Loading>
          ) : announcementsStatus === 'error' ? (
            <p className="admin-empty" role="alert">
              Could not load published announcements.{' '}
              <button className="admin-outline-button" type="button" onClick={retryCommunity}>
                Try again
              </button>
            </p>
          ) : announcements.length === 0 ? (
            <p className="admin-empty">No published announcements.</p>
          ) : (
            <div
              className="admin-table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Published announcements"
            >
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Title</th>
                    <th scope="col">Message</th>
                    <th scope="col" className="row-actions-cell">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((item) => (
                    <tr key={item.id}>
                      <th scope="row">{item.title}</th>
                      <td>
                        <span className="admin-clamp">{item.body}</span>
                      </td>
                      <td className="row-actions-cell">
                        <RowActions
                          label={item.title}
                          disabled={busy}
                          actions={[
                            {
                              label: 'View',
                              icon: Eye,
                              onSelect: () => setViewing(item),
                            },
                            {
                              label: 'Delete',
                              icon: Trash2,
                              danger: true,
                              hidden: !canWrite,
                              disabled: Boolean(editing),
                              onSelect: () => {
                                void remove(item);
                              },
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      {viewing && (
        <AnnouncementPreview
          announcement={viewing}
          eventPath={announcementEventPath(viewing.eventId, events)}
          busy={busy}
          onClose={() => setViewing(null)}
          actions={
            viewing.status === 'PUBLISHED' ? null : (
              <>
                {canWrite && viewing.status === 'DRAFT' && (
                  <button
                    className="admin-outline-button"
                    type="button"
                    disabled={busy || Boolean(editing)}
                    onClick={() => {
                      const draft = viewing;
                      setViewing(null);
                      setError(null);
                      setSaveFailure(null);
                      setEditing(draft);
                    }}
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Edit
                  </button>
                )}
                {canPublish && viewing.status === 'PENDING_APPROVAL' && (
                  <button
                    className="admin-outline-button"
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      const draft = viewing;
                      setViewing(null);
                      void move(
                        draft,
                        'reject',
                        'Announcement sent back to draft.',
                        'Could not reject the announcement.',
                      );
                    }}
                  >
                    <Undo2 size={15} aria-hidden="true" />
                    Reject
                  </button>
                )}
                {!canPublish && canWrite && viewing.status === 'DRAFT' && (
                  <button
                    className="btn btn-small"
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      const draft = viewing;
                      setViewing(null);
                      void move(
                        draft,
                        'submit',
                        'Submitted for approval.',
                        'Could not submit the announcement.',
                      );
                    }}
                  >
                    <Send size={15} aria-hidden="true" />
                    Submit for approval
                  </button>
                )}
                {canPublish && (
                  <button
                    className="btn btn-small"
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      const draft = viewing;
                      setViewing(null);
                      void publish(draft);
                    }}
                  >
                    <Check size={15} aria-hidden="true" />
                    {viewing.status === 'PENDING_APPROVAL' ? 'Approve and publish' : 'Publish'}
                  </button>
                )}
              </>
            )
          }
        />
      )}
    </div>
  );
}

const STATUS_LABELS: Record<Announcement['status'], string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending approval',
  PUBLISHED: 'Published',
};

/** The whole announcement, as members will see it, with the reviewer's decisions underneath. */
function AnnouncementPreview({
  announcement,
  eventPath,
  busy,
  actions,
  onClose,
}: {
  announcement: Announcement;
  eventPath: string | null;
  busy: boolean;
  actions: React.ReactNode;
  onClose: () => void;
}) {
  const when = [
    announcement.date ? formatEventDate(announcement.date) : null,
    announcement.time && /^\d{2}:\d{2}$/.test(announcement.time)
      ? clockLabel(announcement.time)
      : null,
    announcement.location,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Modal
      open
      size="large"
      title={announcement.title}
      description={STATUS_LABELS[announcement.status]}
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>
            Close
          </button>
          {actions}
        </>
      }
    >
      <article className="announcement-preview">
        {when && <p className="announcement-preview-when">{when}</p>}
        {announcement.imageUrl && isStreamUrl(announcement.imageUrl) && (
          <img
            className="announcement-preview-image"
            src={announcement.imageUrl}
            alt={announcement.imageAlt ?? ''}
          />
        )}
        <p className="announcement-preview-body">{announcement.body}</p>
        {eventPath && (
          <Link className="link" to={eventPath} target="_blank" rel="noopener noreferrer">
            View event
          </Link>
        )}
      </article>
    </Modal>
  );
}
