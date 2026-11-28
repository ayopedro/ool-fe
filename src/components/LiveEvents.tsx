import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { canSeeAdminLink } from '../auth/navigationAccess'
import { useContent } from '../content/ContentContext'
import type { Announcement, CommunityEvent } from '../content/community'
import { formatEventDate } from '../content/events'
import { AmbiguousEventStart, eventStart, localEventStart } from '../content/eventStart'
import type { Entry } from '../content/schema'

const empty = { title: '', date: '', times: '', location: '', description: '', image: '', imageAlt: '', calendarUrl: '', registrationUrl: '' }

export function LiveEvents() {
  const { user, loading, request } = useAuth()
  const { content: { events }, eventsStatus, retryCommunity } = useContent()
  const [editing, setEditing] = useState<Entry | 'new' | null>(null)
  const [values, setValues] = useState(empty)
  const [createAnnouncement, setCreateAnnouncement] = useState(false)
  const [startAction, setStartAction] = useState<'none' | 'keep' | 'set'>('none')
  const [startTime, setStartTime] = useState('')
  const [startTimezone, setStartTimezone] = useState('')
  const [ambiguity, setAmbiguity] = useState<{ earlier: string; later: string } | null>(null)
  const [occurrence, setOccurrence] = useState<'' | 'earlier' | 'later'>('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const canWrite = user?.role === 'admin' && user.scopes.includes('events:write')
  const canAnnounce = user?.role === 'admin' && user.scopes.includes('announcements:write')

  function edit(entry: Entry | 'new') {
    setEditing(entry)
    setValues(entry === 'new' ? empty : {
      title: entry.title, date: entry.date, times: entry.times, location: entry.location,
      description: entry.description, image: entry.image, imageAlt: entry.imageAlt,
      calendarUrl: entry.calendarUrl, registrationUrl: entry.registrationUrl,
    })
    setCreateAnnouncement(false)
    setAmbiguity(null)
    setOccurrence('')
    setStartAction(entry !== 'new' && entry.startsAt ? 'keep' : 'none')
    setError(null)
    if (entry !== 'new' && entry.startsAt && entry.startTimezone) {
      try {
        setStartTime(localEventStart(entry.startsAt, entry.startTimezone).time)
        setStartTimezone(entry.startTimezone)
      } catch (failure) {
        setStartTime('')
        setStartTimezone('')
        setError(failure instanceof Error ? `Could not read the existing reminder time: ${failure.message}` : 'Could not read the existing reminder time.')
      }
    } else {
      setStartTime('')
      setStartTimezone('')
    }
    setNotice(null)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing || busy || !values.title.trim() || !values.times.trim()) return
    setBusy(true)
    setError(null)
    const body = {
      title: values.title.trim(), date: values.date, times: values.times.trim(), location: values.location.trim() || null,
      description: values.description.trim() || null, imageUrl: values.image.trim() || null, imageAlt: values.imageAlt.trim() || null,
      calendarUrl: values.calendarUrl.trim() || null, registrationUrl: values.registrationUrl.trim() || null,
    }
    try {
      if (editing !== 'new' && editing.startsAt && startAction === 'keep' && values.date !== editing.date) {
        throw new Error('The event date changed. Set a new reminder start time or remove the existing one.')
      }
      const start = startAction === 'set'
        ? { startsAt: eventStart(values.date, startTime, startTimezone.trim(), occurrence || undefined), startTimezone: startTimezone.trim() }
        : startAction === 'none' ? { startsAt: null, startTimezone: null } : {}
      if (editing === 'new') {
        const result = await request<{ event: CommunityEvent; announcement: Announcement | null }>('events', 'POST', { ...body, ...start, createAnnouncement })
        setNotice(result.announcement ? 'Event created. Its announcement is ready to review in Drafts.' : 'Event created.')
      } else {
        await request(`events/${encodeURIComponent(editing.id)}`, 'PATCH', { ...body, ...start })
        setNotice('Event updated.')
      }
      setEditing(null)
      retryCommunity()
    } catch (failure) {
      if (failure instanceof AmbiguousEventStart) setAmbiguity({ earlier: failure.earlierOffset, later: failure.laterOffset })
      setError(failure instanceof Error ? failure.message : 'Could not save the event.')
    } finally { setBusy(false) }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><h1>Events</h1><p>Gatherings for the church community.</p></div>
      {canWrite && !editing && <button className="admin-outline-button admin-add-event" type="button" onClick={() => edit('new')}>Add event</button>}
    </div>
    {!canWrite && <p className="admin-access-notice">You need event management access to create or edit events.</p>}
    {notice && <p role="status">{notice} {notice.includes('announcement') && canSeeAdminLink('/admin/announcements', loading ? null : user) && <Link className="link" to="/admin/announcements">Review drafts</Link>}</p>}
    {canWrite && editing && <section className="admin-panel admin-event-editor"><form className="cms-editor" onSubmit={(event) => { void save(event) }}>
      <h2>{editing === 'new' ? 'New event' : 'Edit event'}</h2>
      <label>Title<input required maxLength={200} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} /></label>
      <label>Date<input required type="date" value={values.date} onChange={(e) => { setValues({ ...values, date: e.target.value }); setAmbiguity(null); setOccurrence('') }} /></label>
      <label>Time<input required maxLength={200} value={values.times} onChange={(e) => setValues({ ...values, times: e.target.value })} /></label>
      <label>Exact start for reminders
        <select aria-label="Exact start for reminders" aria-describedby="event-start-hint" value={startAction} onChange={(e) => {
          const value = e.target.value
          if (value === 'none' || value === 'keep' || value === 'set') setStartAction(value)
        }}>
          {editing !== 'new' && editing.startsAt && <option value="keep">Keep current start ({editing.startsAt}{editing.startTimezone ? `, ${editing.startTimezone}` : ''})</option>}
          <option value="none">No exact start</option>
          <option value="set">Set exact start</option>
        </select>
        <span className="small" id="event-start-hint">Events without an exact start do not receive timed reminders.</span>
      </label>
      {startAction === 'set' && <>
        <label>Start time<input required type="time" value={startTime} onChange={(e) => { setStartTime(e.target.value); setAmbiguity(null); setOccurrence('') }} /></label>
        <label>Time zone
          <input required aria-label="Time zone" aria-describedby="event-timezone-hint" list="event-timezones" value={startTimezone} onChange={(e) => { setStartTimezone(e.target.value); setAmbiguity(null); setOccurrence('') }} placeholder="e.g. Europe/London" />
          <datalist id="event-timezones">
            <option value="UTC" />
            {(typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []).map((timezone) => <option key={timezone} value={timezone} />)}
          </datalist>
          <span className="small" id="event-timezone-hint">Choose an IANA time zone. Daylight saving changes are handled for the event date.</span>
        </label>
        {ambiguity && <label>Which occurrence?
          <select required value={occurrence} onChange={(e) => {
            const value = e.target.value
            if (value === '' || value === 'earlier' || value === 'later') setOccurrence(value)
          }}>
            <option value="">Choose an occurrence</option>
            <option value="earlier">First occurrence (UTC{ambiguity.earlier})</option>
            <option value="later">Second occurrence (UTC{ambiguity.later})</option>
          </select>
        </label>}
      </>}
      <label>Location (optional)<input maxLength={500} value={values.location} onChange={(e) => setValues({ ...values, location: e.target.value })} /></label>
      <label>Details (optional)<textarea maxLength={5000} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} /></label>
      <label>Event image URL (optional)<input type="url" pattern="https?://.+" maxLength={2048} value={values.image} onChange={(e) => setValues({ ...values, image: e.target.value })} /></label>
      <label>Image description (optional)<input maxLength={500} value={values.imageAlt} onChange={(e) => setValues({ ...values, imageAlt: e.target.value })} /></label>
      <label>Calendar link (optional)<input type="url" pattern="https?://.+" maxLength={2048} value={values.calendarUrl} onChange={(e) => setValues({ ...values, calendarUrl: e.target.value })} /></label>
      <label>Registration link (optional)<input type="url" pattern="https?://.+" maxLength={2048} value={values.registrationUrl} onChange={(e) => setValues({ ...values, registrationUrl: e.target.value })} /></label>
      {editing === 'new' && canAnnounce && <label className="cms-checkbox"><input type="checkbox" checked={createAnnouncement} onChange={(e) => setCreateAnnouncement(e.target.checked)} /> Create an announcement draft for review</label>}
      {editing === 'new' && !canAnnounce && <p className="small">Announcement management access is required to create a draft with this event.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <div className="cms-actions"><button className="btn btn-small" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save event'}</button><button className="btn btn-ghost btn-small" disabled={busy} type="button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form></section>}
    <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Events directory</h2><p>Events are visible to everyone.</p></div></div>
      {eventsStatus === 'loading' ? <p className="admin-empty" role="status">Loading events…</p> : eventsStatus === 'error' ?
        <p className="admin-empty" role="alert">Could not load events. <button type="button" onClick={retryCommunity}>Try again</button></p> : events.length === 0 ?
          <p className="admin-empty">No events yet.</p> : <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Events table"><table className="admin-table"><thead><tr><th scope="col">Event</th><th scope="col">Date</th><th scope="col">Time</th>{canWrite && <th scope="col">Actions</th>}</tr></thead>
            <tbody>{events.map((item) => <tr key={item.id}><th scope="row">{item.title}</th><td>{formatEventDate(item.date)}</td><td>{item.times}</td>{canWrite && <td><button type="button" disabled={busy} onClick={() => edit(item)}>Edit</button></td>}</tr>)}</tbody>
          </table></div>}
    </section>
  </div>
}
