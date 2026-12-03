import { useCallback, useEffect, useState } from 'react'
import { Loading } from './Loading'
import { toast } from 'sonner'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { formErrorMessage } from '../auth/formErrors'
import { useContent } from '../content/ContentContext'
import type { Announcement } from '../content/community'
import { isStreamUrl } from '../content/livestream'
import { Modal } from './Modal'
import { AnnouncementEditor, type AnnouncementEdit } from './AnnouncementEditor'
import { useConfirmation } from './Confirmation'
import { announcementEventPath } from '../content/announcementEvent'
import { Link } from 'react-router-dom'

const emptyDraft = { title: '', body: '', date: null, location: null, imageUrl: null, imageAlt: null }

export function LiveAnnouncements() {
  const confirm = useConfirmation()
  const { user, request } = useAuth()
  const { announcements, announcementsStatus, retryCommunity, content: { events }, eventsStatus } = useContent()
  const [drafts, setDrafts] = useState<Announcement[]>([])
  const [editing, setEditing] = useState<Announcement | 'new' | null>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saveFailure, setSaveFailure] = useState<unknown>(null)
  const canWrite = hasAdminScope(user, 'announcements:write')
  const canPublish = hasAdminScope(user, 'content:publish')
  const [queue, setQueue] = useState<'all' | 'DRAFT' | 'PENDING_APPROVAL'>('all')

  const getDrafts = useCallback(async () => {
    const items = await request<Announcement[]>('announcements/drafts', 'GET')
    if (!Array.isArray(items)) throw new Error('Unexpected announcement drafts response.')
    return items
  }, [request])

  const loadDrafts = useCallback(async () => {
    try {
      const items = await getDrafts()
      setDrafts(items)
      setLoadError(null)
    } catch (failure) {
      setLoadError(failure instanceof Error ? failure.message : 'Could not load announcement drafts.')
    } finally { setLoading(false) }
  }, [getDrafts])

  useEffect(() => {
    if (!canWrite) return
    let active = true
    getDrafts().then((items) => {
      if (active) { setDrafts(items); setLoadError(null) }
    }).catch((failure: unknown) => {
      if (active) {
        setLoadError(failure instanceof Error ? failure.message : 'Could not load announcement drafts.')
      }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [canWrite, getDrafts])

  async function save(values: AnnouncementEdit) {
    if (!editing || busy) return
    setBusy(true)
    setError(null)
    setSaveFailure(null)
    try {
      let imageUrl = editing === 'new' ? null : editing.imageUrl
      if (values.removeImage) imageUrl = null
      if (values.image) {
        const form = new FormData()
        form.append('file', values.image)
        const result = await request<{ url: string }>('uploads/images?folder=announcements', 'POST', form)
        if (!result || !isStreamUrl(result.url)) throw new Error('The image upload returned an invalid URL.')
        imageUrl = result.url
      }
      const body = {
        title: values.title, body: values.body, date: values.date || null, time: values.time || null, location: values.location || null,
        imageUrl, imageAlt: imageUrl ? values.imageAlt || null : null,
      }
      if (editing === 'new') await request<Announcement>('announcements', 'POST', body)
      else await request<Announcement>(`announcements/${encodeURIComponent(editing.id)}`, 'PATCH', body)
      setEditing(null)
      toast.success('Announcement draft saved.')
      await loadDrafts()
    } catch (failure) {
      setSaveFailure(failure)
      const message = formErrorMessage(failure, 'Could not save the draft.', ['title', 'body', 'date', 'time', 'location', 'imageAlt'])
      setError(message)
      toast.error(message)
    } finally { setBusy(false) }
  }

  async function publish(draft: Announcement) {
    if (busy || !await confirm({ message: `Publish "${draft.title}" for everyone to see?`, confirmLabel: 'Publish' })) return
    await move(draft, 'publish', 'Announcement published.', 'Could not publish the announcement.')
    retryCommunity()
  }

  async function move(draft: Announcement, action: 'publish' | 'submit' | 'reject', success: string, fallback: string) {
    setBusy(true)
    setError(null)
    try {
      await request(`announcements/${encodeURIComponent(draft.id)}/${action}`, 'POST')
      toast.success(success)
      await loadDrafts()
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : fallback)
    } finally { setBusy(false) }
  }

  async function remove(announcement: Announcement) {
    if (busy || !await confirm({ message: `Delete "${announcement.title}"? This permanently removes its reactions and notifications, but not any linked event.`, confirmLabel: 'Delete' })) return
    setBusy(true)
    try {
      await request(`announcements/${encodeURIComponent(announcement.id)}`, 'DELETE')
      if (announcement.status !== 'PUBLISHED') setDrafts((previous) => previous.filter((item) => item.id !== announcement.id))
      else retryCommunity()
      toast.success('Announcement deleted.')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not delete the announcement.')
    } finally { setBusy(false) }
  }

  const shownDrafts = queue === 'all' ? drafts : drafts.filter((item) => item.status === queue)

  return <div className="admin-page">
    <div className="admin-page-heading"><div><p className="admin-overline">COMMUNICATIONS</p><h1>Announcements</h1><p>Review drafts and share updates with your community.</p></div>
      {canWrite && <button className="admin-outline-button admin-add-event" type="button" onClick={() => { setError(null); setSaveFailure(null); setEditing('new') }}>Add announcement</button>}
    </div>
    {!canWrite && !canPublish && <p className="admin-access-notice">You need announcement management access to create or publish announcements.</p>}
    {canWrite && editing && <Modal open size="large" title={editing === 'new' ? 'New announcement' : 'Edit announcement'} onClose={() => { if (!busy) { setEditing(null); setError(null); setSaveFailure(null) } }}><AnnouncementEditor key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? emptyDraft : editing} eventPath={editing === 'new' ? null : announcementEventPath(editing.eventId, events)} saving={busy} error={error} failure={saveFailure} onSave={(values) => { void save(values) }} onCancel={() => { setEditing(null); setError(null); setSaveFailure(null) }} />{editing !== 'new' && editing.eventId && !announcementEventPath(editing.eventId, events) && <p>{eventsStatus === 'loading' ? 'Checking linked event…' : eventsStatus === 'error' || eventsStatus === 'unavailable' ? 'Could not check the linked event. Try loading events again.' : 'The event link will appear when the event is published and visible.'}</p>}</Modal>}
    {!editing && loadError && <p role="alert">{loadError} <button className="admin-outline-button" type="button" onClick={() => { setLoading(true); void loadDrafts() }}>Try again</button></p>}
    <div className="admin-announcement-sections">
    {(canWrite || canPublish) && <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Drafts and approvals</h2><p>Drafts are private until published. {canPublish ? 'Approve or reject pending ones.' : 'Submit drafts for approval to have them published.'}</p></div>
        <label className="admin-filter">Show <select value={queue} onChange={(event) => setQueue(event.target.value as typeof queue)}>
          <option value="all">All</option><option value="DRAFT">Drafts</option><option value="PENDING_APPROVAL">Pending approval ({drafts.filter((item) => item.status === 'PENDING_APPROVAL').length})</option>
        </select></label></div>
      {loading ? <Loading className="admin-empty">Loading drafts…</Loading> : loadError ? null : shownDrafts.length === 0 ? <p className="admin-empty">{queue === 'PENDING_APPROVAL' ? 'Nothing is waiting for approval.' : 'No drafts yet.'}</p> :
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Announcement drafts">
          <table className="admin-table"><thead><tr><th scope="col">Title</th><th scope="col">Message</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>
            {shownDrafts.map((draft) => {
              const eventPath = announcementEventPath(draft.eventId, events)
              return <tr key={draft.id}><th scope="row">{draft.title}</th><td><span className="admin-clamp">{draft.body}</span>{eventPath && <Link className="link" to={eventPath} target="_blank" rel="noopener noreferrer">View event</Link>}{draft.eventId && !eventPath && <small>{eventsStatus === 'loading' ? 'Checking linked event…' : eventsStatus === 'error' || eventsStatus === 'unavailable' ? 'Could not check the linked event.' : 'Event link available when the event is published and visible.'}</small>}</td><td>{draft.status === 'PENDING_APPROVAL' ? 'Pending approval' : 'Draft'}</td><td><div className="cms-actions">
              {canWrite && draft.status === 'DRAFT' && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { setError(null); setSaveFailure(null); setEditing(draft) }}>Edit</button>}
              {canPublish && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void publish(draft) }}>{draft.status === 'PENDING_APPROVAL' ? 'Approve' : 'Publish'}</button>}
              {canPublish && draft.status === 'PENDING_APPROVAL' && <button className="admin-outline-button" type="button" disabled={busy} aria-label={`Reject ${draft.title}`} onClick={() => { void move(draft, 'reject', 'Announcement sent back to draft.', 'Could not reject the announcement.') }}>Reject</button>}
              {!canPublish && canWrite && draft.status === 'DRAFT' && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void move(draft, 'submit', 'Submitted for approval.', 'Could not submit the announcement.') }}>Submit for approval</button>}
              {canWrite && <button className="admin-outline-button" type="button" disabled={busy || Boolean(editing)} aria-label={`Delete ${draft.title}`} onClick={() => { void remove(draft) }}>Delete</button>}
            </div></td></tr>})}
          </tbody></table>
        </div>}
    </section>}
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Published announcements</h2><p>Visible to everyone.</p></div></div>
      {announcementsStatus === 'loading' ? <Loading className="admin-empty">Loading announcements…</Loading> : announcementsStatus === 'error' ?
        <p className="admin-empty" role="alert">Could not load published announcements. <button className="admin-outline-button" type="button" onClick={retryCommunity}>Try again</button></p> :
        announcements.length === 0 ? <p className="admin-empty">No published announcements.</p> :
          <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Published announcements"><table className="admin-table">
            <thead><tr><th scope="col">Title</th><th scope="col">Message</th>{canWrite && <th scope="col">Actions</th>}</tr></thead><tbody>{announcements.map((item) => <tr key={item.id}><th scope="row">{item.title}</th><td><span className="admin-clamp">{item.body}</span></td>{canWrite && <td><button className="admin-outline-button" type="button" disabled={busy || Boolean(editing)} aria-label={`Delete ${item.title}`} onClick={() => { void remove(item) }}>Delete</button></td>}</tr>)}</tbody>
          </table></div>}
    </section>
    </div>
  </div>
}
