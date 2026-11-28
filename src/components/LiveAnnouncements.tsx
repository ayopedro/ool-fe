import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { formErrorMessage } from '../auth/formErrors'
import { useContent } from '../content/ContentContext'
import type { Announcement } from '../content/community'
import { isStreamUrl } from '../content/livestream'
import { AnnouncementEditor, type AnnouncementEdit } from './AnnouncementEditor'

const emptyDraft = { title: '', body: '', date: null, location: null, imageUrl: null, imageAlt: null }

export function LiveAnnouncements() {
  const { user, request } = useAuth()
  const { announcements, announcementsStatus, retryCommunity } = useContent()
  const [drafts, setDrafts] = useState<Announcement[]>([])
  const [editing, setEditing] = useState<Announcement | 'new' | null>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveFailure, setSaveFailure] = useState<unknown>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const canWrite = hasAdminScope(user, 'announcements:write')

  const getDrafts = useCallback(async () => {
    const items = await request<Announcement[]>('announcements/drafts', 'GET')
    if (!Array.isArray(items)) throw new Error('Unexpected announcement drafts response.')
    return items
  }, [request])

  const loadDrafts = useCallback(async () => {
    try {
      const items = await getDrafts()
      setDrafts(items)
      setError(null)
      setLoadFailed(false)
    } catch (failure) {
      setLoadFailed(true)
      setError(failure instanceof Error ? failure.message : 'Could not load announcement drafts.')
    } finally { setLoading(false) }
  }, [getDrafts])

  useEffect(() => {
    if (!canWrite) return
    let active = true
    getDrafts().then((items) => {
      if (active) { setDrafts(items); setError(null); setLoadFailed(false) }
    }).catch((failure: unknown) => {
      if (active) {
        setLoadFailed(true)
        setError(failure instanceof Error ? failure.message : 'Could not load announcement drafts.')
      }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [canWrite, getDrafts])

  async function save(values: AnnouncementEdit) {
    if (!editing || busy) return
    setBusy(true)
    setError(null)
    setSaveFailure(null)
    setNotice(null)
    try {
      let imageUrl = editing === 'new' ? null : editing.imageUrl
      if (values.removeImage) imageUrl = null
      if (values.image) {
        const form = new FormData()
        form.append('file', values.image)
        const result = await request<{ url: string }>('uploads/images', 'POST', form)
        if (!result || !isStreamUrl(result.url)) throw new Error('The image upload returned an invalid URL.')
        imageUrl = result.url
      }
      const body = {
        title: values.title, body: values.body, date: values.date || null, location: values.location || null,
        imageUrl, imageAlt: imageUrl ? values.imageAlt || null : null,
      }
      if (editing === 'new') await request<Announcement>('announcements', 'POST', body)
      else await request<Announcement>(`announcements/${encodeURIComponent(editing.id)}`, 'PATCH', body)
      setEditing(null)
      setNotice('Announcement draft saved.')
      await loadDrafts()
    } catch (failure) {
      setSaveFailure(failure)
      setError(formErrorMessage(failure, 'Could not save the draft.', ['title', 'body', 'date', 'location', 'imageAlt']))
    } finally { setBusy(false) }
  }

  async function publish(draft: Announcement) {
    if (busy || !window.confirm(`Publish "${draft.title}" for everyone to see?`)) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await request(`announcements/${encodeURIComponent(draft.id)}/publish`, 'POST')
      setNotice('Announcement published.')
      await loadDrafts()
      retryCommunity()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not publish the announcement.')
    } finally { setBusy(false) }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><h1>Announcements</h1><p>Review drafts and share updates with your community.</p></div>
      {canWrite && !editing && <button className="admin-outline-button admin-add-event" type="button" onClick={() => { setError(null); setSaveFailure(null); setEditing('new') }}>Add announcement</button>}
    </div>
    {!canWrite && <p className="admin-access-notice">You need announcement management access to create or publish announcements.</p>}
    {notice && <p role="status">{notice}</p>}
    {canWrite && editing && <section className="admin-panel admin-event-editor"><AnnouncementEditor key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? emptyDraft : editing} saving={busy} error={error} failure={saveFailure} onSave={(values) => { void save(values) }} onCancel={() => { setEditing(null); setError(null); setSaveFailure(null) }} /></section>}
    {!editing && error && <p role="alert">{error} <button className="admin-outline-button" type="button" onClick={() => { setLoading(true); void loadDrafts() }}>Try again</button></p>}
    {canWrite && <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Drafts</h2><p>Drafts are private until published.</p></div></div>
      {loading ? <p className="admin-empty" role="status">Loading drafts…</p> : loadFailed ? null : drafts.length === 0 ? <p className="admin-empty">No drafts yet.</p> :
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Announcement drafts">
          <table className="admin-table"><thead><tr><th scope="col">Title</th><th scope="col">Message</th><th scope="col">Actions</th></tr></thead><tbody>
            {drafts.map((draft) => <tr key={draft.id}><th scope="row">{draft.title}</th><td>{draft.body}</td><td><div className="cms-actions">
              <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { setError(null); setSaveFailure(null); setEditing(draft) }}>Edit</button>
              <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void publish(draft) }}>Publish</button>
            </div></td></tr>)}
          </tbody></table>
        </div>}
    </section>}
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Published announcements</h2><p>Visible to everyone.</p></div></div>
      {announcementsStatus === 'loading' ? <p className="admin-empty" role="status">Loading announcements…</p> : announcementsStatus === 'error' ?
        <p className="admin-empty" role="alert">Could not load published announcements. <button className="admin-outline-button" type="button" onClick={retryCommunity}>Try again</button></p> :
        announcements.length === 0 ? <p className="admin-empty">No published announcements.</p> :
          <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Published announcements"><table className="admin-table">
            <thead><tr><th scope="col">Title</th><th scope="col">Message</th></tr></thead><tbody>{announcements.map((item) => <tr key={item.id}><th scope="row">{item.title}</th><td>{item.body}</td></tr>)}</tbody>
          </table></div>}
    </section>
  </div>
}
