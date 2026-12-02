import { useCallback, useEffect, useState } from 'react'
import { ImageUpload } from './ImageUpload'
import { Loading } from './Loading'
import { toast } from 'sonner'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { canSeeAdminLink } from '../auth/navigationAccess'
import { useContent } from '../content/ContentContext'
import type { Announcement, CommunityEvent } from '../content/community'
import { formatEventDate } from '../content/events'
import { AmbiguousEventStart, eventStart, localEventStart } from '../content/eventStart'
import { timesLabel } from '../content/eventTime'
import type { Entry } from '../content/schema'
import { applyServerErrors, formErrorMessage, serverFieldMessage } from '../auth/formErrors'
import { FormError } from './FormError'
import { Modal } from './Modal'
import { RepeatFields } from '../calendar/RepeatFields'
import { DURATIONS, noRepeat, occursOn, repeatBody, repeatLabel, type Repeat, type RepeatSettings } from '../calendar/repeat'

const empty = { title: '', location: '', description: '', image: '', imageAlt: '', calendarUrl: '', registrationUrl: '' }
const optionalUrl = z.string().max(2048).refine((value) => {
  if (!value) return true
  try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false }
}, 'Enter a link beginning with http:// or https://.')
const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  location: z.string().max(500), description: z.string().max(5000), image: optionalUrl,
  imageAlt: z.string().max(500), calendarUrl: optionalUrl, registrationUrl: optionalUrl,
})
type EventForm = z.infer<typeof schema>
type PendingEvent = { id: string; title: string; date: string; times: string; status: 'DRAFT' | 'PENDING_APPROVAL' }

export function LiveEvents() {
  const { user, loading, request } = useAuth()
  const { content: { events }, eventsStatus, retryCommunity } = useContent()
  const [editing, setEditing] = useState<Entry | 'new' | null>(null)
  const { register, handleSubmit, reset, setValue, control, setError: setFieldError, formState: { errors } } = useForm<EventForm>({
    resolver: zodResolver(schema), defaultValues: empty,
  })
  const image = useWatch({ control, name: 'image' })
  const [createAnnouncement, setCreateAnnouncement] = useState(false)
  const [sendReminder, setSendReminder] = useState(true)
  const [isCsr, setIsCsr] = useState(false)
  const [repeat, setRepeat] = useState<RepeatSettings>(noRepeat)
  const [duration, setDuration] = useState('')
  // One picker for the day and time ("2026-12-24T18:00", UK time unless the event used another zone).
  const [starts, setStarts] = useState('')
  const date = starts.slice(0, 10)
  // How the time reads on the website; empty means "work it out from the start and length".
  const [shownAs, setShownAs] = useState('')
  const [replaces, setReplaces] = useState('')
  const editingId = editing && editing !== 'new' ? editing.id : null
  // Regular church events (like the Sunday service) that happen on the chosen date.
  const regulars = (day: string) => events.filter((item) => item.repeat && !item.hostName && item.id !== editingId && occursOn(item, day))
  const candidates = date && !repeat.repeat ? regulars(date) : []
  const [startTimezone, setStartTimezone] = useState('Europe/London')
  const [ambiguity, setAmbiguity] = useState<{ earlier: string; later: string } | null>(null)
  const [occurrence, setOccurrence] = useState<'' | 'earlier' | 'later'>('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const canWrite = hasAdminScope(user, 'events:write')
  const canAnnounce = hasAdminScope(user, 'announcements:write')
  const canPublish = hasAdminScope(user, 'content:publish')
  const [pending, setPending] = useState<PendingEvent[]>([])

  const loadPending = useCallback(async () => {
    try {
      const items = await request<PendingEvent[]>('events/pending', 'GET')
      setPending(Array.isArray(items) ? items : [])
    } catch { setPending([]) }
  }, [request])
  useEffect(() => { if (canWrite || canPublish) void loadPending() }, [canWrite, canPublish, loadPending])

  async function move(item: PendingEvent, action: 'publish' | 'submit' | 'reject', success: string) {
    if (busy) return
    setBusy(true)
    try {
      await request(`events/${encodeURIComponent(item.id)}/${action}`, 'POST')
      toast.success(success)
      await loadPending()
      retryCommunity()
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not update the event.')
    } finally { setBusy(false) }
  }

  function edit(entry: Entry | 'new') {
    setEditing(entry)
    reset(entry === 'new' ? empty : {
      title: entry.title, location: entry.location,
      description: entry.description, image: entry.image, imageAlt: entry.imageAlt,
      calendarUrl: entry.calendarUrl, registrationUrl: entry.registrationUrl,
    })
    setCreateAnnouncement(false)
    setSendReminder(entry === 'new' || entry.sendReminder !== 'no')
    setIsCsr(entry !== 'new' && entry.isCsr === 'yes')
    setRepeat(entry === 'new' ? noRepeat : { repeat: (entry.repeat || '') as Repeat, repeatUntil: entry.repeatUntil || '', skipDates: entry.skipDates ? entry.skipDates.split(',') : [] })
    setDuration(entry === 'new' ? '' : entry.durationMinutes || '')
    setReplaces(entry === 'new' ? '' : entry.replacesEventId || '')
    setAmbiguity(null)
    setOccurrence('')
    setError(null)
    setStartTimezone(entry !== 'new' && entry.startTimezone ? entry.startTimezone : 'Europe/London')
    let start = ''
    if (entry !== 'new' && entry.startsAt && entry.startTimezone) {
      try {
        const local = localEventStart(entry.startsAt, entry.startTimezone)
        start = `${local.date}T${local.time}`
      } catch {
        start = ''
      }
    }
    // Older events without an exact start keep their day; the time is picked again.
    setStarts(start || (entry !== 'new' ? `${entry.date}T` : ''))
    const worked = start ? timesLabel(start.slice(11), entry !== 'new' && entry.durationMinutes ? Number(entry.durationMinutes) : null) : ''
    setShownAs(entry !== 'new' && entry.times && entry.times !== worked ? entry.times : '')
    setNotice(null)
  }

  async function save(values: EventForm) {
    if (!editing || busy) return
    const startTime = starts.slice(11, 16)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(startTime)) { setError('Choose the day and time the event starts.'); return }
    if (ambiguity && !occurrence) { setError('The clocks go back that night: choose which occurrence of that time you mean.'); return }
    const times = shownAs.trim() || timesLabel(startTime, duration ? Number(duration) : null)
    setBusy(true)
    setError(null)
    const body = {
      title: values.title.trim(), date, times, location: values.location.trim() || null,
      description: values.description.trim() || null, imageUrl: values.image.trim() || null, imageAlt: values.imageAlt.trim() || null,
      calendarUrl: values.calendarUrl.trim() || null, registrationUrl: values.registrationUrl.trim() || null,
      sendReminder: sendReminder && !repeat.repeat, isCsr,
      ...repeatBody(repeat), durationMinutes: duration ? Number(duration) : null,
      replacesEventId: !repeat.repeat && candidates.some((item) => item.id === replaces) ? replaces : null,
    }
    try {
      const start = { startsAt: eventStart(date, startTime, startTimezone, occurrence || undefined), startTimezone }
      if (editing === 'new') {
        const result = await request<{ event: CommunityEvent; announcement: Announcement | null }>('events', 'POST', { ...body, ...start, createAnnouncement })
        toast.success(result.announcement ? 'Event created. Its announcement is ready to review in Drafts.' : canPublish ? 'Event created.' : 'Event submitted for approval.')
        void loadPending()
        setNotice(result.announcement ? 'announcement' : null)
      } else {
        await request(`events/${encodeURIComponent(editing.id)}`, 'PATCH', { ...body, ...start })
        toast.success('Event updated.')
      }
      setEditing(null)
      retryCommunity()
    } catch (failure) {
      if (failure instanceof AmbiguousEventStart) setAmbiguity({ earlier: failure.earlierOffset, later: failure.laterOffset })
      applyServerErrors(failure, ['title', 'location', 'description', 'imageAlt', 'calendarUrl', 'registrationUrl'], setFieldError)
      const imageError = serverFieldMessage(failure, 'imageUrl')
      if (imageError) setFieldError('image', { type: 'server', message: imageError })
      if (failure instanceof AmbiguousEventStart) setError(formErrorMessage(failure, 'Could not save the event.', ['title', 'date', 'times', 'location', 'description', 'imageUrl', 'imageAlt', 'calendarUrl', 'registrationUrl']))
      else toast.error(formErrorMessage(failure, 'Could not save the event.', ['title', 'date', 'times', 'location', 'description', 'imageUrl', 'imageAlt', 'calendarUrl', 'registrationUrl']))
    } finally { setBusy(false) }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><p className="admin-overline">CONTENT</p><h1>Events</h1><p>Gatherings for the church community.</p></div>
      {canWrite && <button className="admin-outline-button admin-add-event" type="button" onClick={() => edit('new')}>Add event</button>}
    </div>
    {!canWrite && !canPublish && <p className="admin-access-notice">You need event management access to create or edit events.</p>}
    {notice && canSeeAdminLink('/admin/announcements', loading ? null : user) && <p><Link className="link" to="/admin/announcements">Review announcement drafts</Link></p>}
    {canWrite && editing && <Modal open size="large" title={editing === 'new' ? 'New event' : 'Edit event'} onClose={() => { if (!busy) setEditing(null) }}><form className="cms-editor admin-modal-form" onSubmit={handleSubmit(save)} noValidate>
      <label>Title<input {...register('title')} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'event-title-error' : undefined} required maxLength={200} /><FormError id="event-title-error" message={errors.title?.message} /></label>
      <label>Starts<input type="datetime-local" required value={starts} aria-describedby="event-starts-hint" onChange={(e) => {
        const next = e.target.value
        setAmbiguity(null); setOccurrence('')
        // A special event on a service day usually takes the service's place.
        if (next.slice(0, 10) !== date) setReplaces(regulars(next.slice(0, 10))[0]?.id ?? '')
        setStarts(next)
      }} />
        <span className="small" id="event-starts-hint">{startTimezone === 'Europe/London' ? 'UK time.' : `In ${startTimezone}.`} Used for reminders and people’s calendars.</span>
      </label>
      {ambiguity && <label>Which occurrence?
        <select required value={occurrence} onChange={(e) => {
          const value = e.target.value
          if (value === '' || value === 'earlier' || value === 'later') setOccurrence(value)
        }}>
          <option value="">The clocks go back that night: choose one</option>
          <option value="earlier">First time round (UTC{ambiguity.earlier})</option>
          <option value="later">Second time round (UTC{ambiguity.later})</option>
        </select>
      </label>}
      <label>How long it lasts (optional)
        <select value={duration} onChange={(e) => setDuration(e.target.value)}>{DURATIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
        <span className="small">Used when people add it to their calendar. Without it, calendars show an hour.</span>
      </label>
      <label>Time as shown (optional)<input value={shownAs} maxLength={200} placeholder={/^\d{2}:\d{2}$/.test(starts.slice(11, 16)) ? timesLabel(starts.slice(11, 16), duration ? Number(duration) : null) : 'e.g. 9am & 11am'} onChange={(e) => setShownAs(e.target.value)} />
        <span className="small">Leave empty to show it from the start time and length. Fill it in for something like two sittings.</span>
      </label>
      <RepeatFields idPrefix="event" date={date} value={repeat} onChange={setRepeat} />
      {candidates.length > 0 && <label>Replaces a regular event?
        <select value={candidates.some((item) => item.id === replaces) ? replaces : ''} onChange={(e) => setReplaces(e.target.value)}>
          {candidates.map((item) => <option key={item.id} value={item.id}>Yes, instead of the usual {item.title}</option>)}
          <option value="">No, it’s in addition to {candidates.length === 1 ? `the ${candidates[0].title}` : 'the regular events'}</option>
        </select>
        <span className="small">Replaced events are left off the calendar that day, for example a special service instead of the usual Sunday service.</span>
      </label>}
      {!repeat.repeat && <label className="cms-checkbox"><input type="checkbox" checked={sendReminder} onChange={(e) => setSendReminder(e.target.checked)} /> Send a reminder the day before</label>}
      <label className="cms-checkbox"><input type="checkbox" checked={isCsr} onChange={(e) => setIsCsr(e.target.checked)} /> Christian social responsibility (CSR) event, also shown on the CSR page</label>
      <label>Location (optional)<input {...register('location')} aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? 'event-location-error' : undefined} maxLength={500} /><FormError id="event-location-error" message={errors.location?.message} /></label>
      <label>Details (optional)<textarea {...register('description')} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'event-description-error' : undefined} maxLength={5000} /><FormError id="event-description-error" message={errors.description?.message} /></label>
      <div><ImageUpload label="Event picture (optional)" folder="events" value={image ?? ''} disabled={busy} hint="Shown on the event page, the calendar and the feed’s Coming up list." onChange={(url) => setValue('image', url, { shouldDirty: true, shouldValidate: true })} /><FormError id="event-image-error" message={errors.image?.message} /></div>
      <label>Image description (optional)<input {...register('imageAlt')} aria-invalid={Boolean(errors.imageAlt)} aria-describedby={errors.imageAlt ? 'event-alt-error' : undefined} maxLength={500} /><FormError id="event-alt-error" message={errors.imageAlt?.message} /></label>
      <label>Calendar link (optional)<input {...register('calendarUrl')} aria-invalid={Boolean(errors.calendarUrl)} aria-describedby={errors.calendarUrl ? 'event-calendar-error' : undefined} type="url" pattern="https?://.+" maxLength={2048} /><FormError id="event-calendar-error" message={errors.calendarUrl?.message} /></label>
      <label>Registration link (optional)<input {...register('registrationUrl')} aria-invalid={Boolean(errors.registrationUrl)} aria-describedby={errors.registrationUrl ? 'event-registration-error' : undefined} type="url" pattern="https?://.+" maxLength={2048} /><FormError id="event-registration-error" message={errors.registrationUrl?.message} /></label>
      {editing === 'new' && canAnnounce && <label className="cms-checkbox"><input type="checkbox" checked={createAnnouncement} onChange={(e) => setCreateAnnouncement(e.target.checked)} /> Create an announcement draft for review</label>}
      {editing === 'new' && !canAnnounce && <p className="small">Announcement management access is required to create a draft with this event.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <div className="cms-actions"><button className="btn btn-small" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save event'}</button><button className="btn btn-ghost btn-small" disabled={busy} type="button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form></Modal>}
    {(canWrite || canPublish) && pending.length > 0 && <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Awaiting approval</h2><p>These events are not visible until published.</p></div></div>
      <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Events awaiting approval"><table className="admin-table"><thead><tr><th scope="col">Event</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
        <tbody>{pending.map((item) => <tr key={item.id}><th scope="row">{item.title}</th><td>{formatEventDate(item.date)}</td><td>{item.status === 'PENDING_APPROVAL' ? 'Pending approval' : 'Draft'}</td><td><div className="cms-actions">
          {canPublish && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void move(item, 'publish', 'Event published.') }}>{item.status === 'PENDING_APPROVAL' ? 'Approve' : 'Publish'}</button>}
          {canPublish && item.status === 'PENDING_APPROVAL' && <button className="admin-outline-button" type="button" disabled={busy} aria-label={`Reject ${item.title}`} onClick={() => { void move(item, 'reject', 'Event sent back to draft.') }}>Reject</button>}
          {!canPublish && item.status === 'DRAFT' && <button className="admin-outline-button" type="button" disabled={busy} onClick={() => { void move(item, 'submit', 'Submitted for approval.') }}>Submit for approval</button>}
        </div></td></tr>)}</tbody></table></div></section>}
    <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Events directory</h2><p>Events are visible to everyone.</p></div></div>
      {eventsStatus === 'loading' ? <Loading className="admin-empty">Loading events…</Loading> : eventsStatus === 'error' ?
        <p className="admin-empty" role="alert">Could not load events. <button className="admin-outline-button" type="button" onClick={retryCommunity}>Try again</button></p> : events.length === 0 ?
          <p className="admin-empty">No events yet.</p> : <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Events table"><table className="admin-table"><thead><tr><th scope="col">Event</th><th scope="col">Date</th><th scope="col">Time</th>{canWrite && <th scope="col">Actions</th>}</tr></thead>
            <tbody>{events.map((item) => <tr key={item.id}><th scope="row">{item.title}{item.hostName && <small className="admin-event-host"> · {item.hostName}</small>}{item.replacesTitle && <small className="admin-event-host"> · instead of {item.replacesTitle}</small>}</th><td>{item.repeat ? <>{repeatLabel(item.repeat, item.date)}{item.nextDate ? <small className="admin-event-host"> · next {formatEventDate(item.nextDate)}</small> : <small className="admin-event-host"> · ended</small>}</> : formatEventDate(item.date)}</td><td>{item.times}</td>            {canWrite && <td><button className="admin-outline-button" type="button" disabled={busy} onClick={() => edit(item)}>Edit</button></td>}</tr>)}</tbody>
          </table></div>}
    </section>
  </div>
}
