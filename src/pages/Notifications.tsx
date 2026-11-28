import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import {
  getNotificationPreferences,
  getNotificationFellowships,
  getNotifications,
  markNotificationRead,
  setFellowshipMuted,
  setNotificationTypeMuted,
} from '../notifications/api'
import type { Notification, NotificationFellowship, NotificationPreferences, NotificationType } from '../notifications/api'
import './Notifications.css'

const types: { type: NotificationType; label: string; description: string }[] = [
  { type: 'ANNOUNCEMENT', label: 'Announcements', description: 'Published updates from the church.' },
  { type: 'EVENT_REMINDER', label: 'Event reminders', description: 'Reminders 24 hours before an event.' },
  { type: 'FELLOWSHIP_POST', label: 'Fellowship posts', description: 'New posts in your fellowships.' },
  { type: 'FELLOWSHIP_REPLY', label: 'Fellowship replies', description: 'New replies in your fellowships.' },
  { type: 'RECOGNITION', label: 'Recognitions', description: 'Public recognitions shared for you or your group.' },
]

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function NotificationTarget({ target }: { target: Notification['target'] }) {
  if (target.kind === 'FELLOWSHIP_POST' && target.fellowshipId) {
    return <Link to={`/fellowships/${encodeURIComponent(target.fellowshipId)}`}>Visit fellowship wall →</Link>
  }
  if (!target.id) return null
  if (target.kind === 'EVENT') return <Link to={`/events/${encodeURIComponent(target.id)}`}>View event →</Link>
  if (target.kind === 'ANNOUNCEMENT') return <Link to={`/announcements/${encodeURIComponent(target.id)}`}>View announcement →</Link>
  if (target.kind === 'RECOGNITION') return <Link to={`/recognitions/${encodeURIComponent(target.id)}`}>View recognition →</Link>
  return null
}

export function Notifications() {
  const { user, loading: authLoading, error: authError } = useAuth()
  const [items, setItems] = useState<Notification[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [listError, setListError] = useState<string | null>(null)
  const [moreError, setMoreError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
  const [preferencesError, setPreferencesError] = useState<string | null>(null)
  const [preferenceBusy, setPreferenceBusy] = useState(false)
  const [fellowships, setFellowships] = useState<NotificationFellowship[] | null>(null)
  const [fellowshipError, setFellowshipError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const version = useRef(0)

  useEffect(() => {
    const current = ++version.current
    setItems([])
    setCursor(null)
    setPreferences(null)
    setFellowships(null)
    setListError(null)
    setMoreError(null)
    setPreferencesError(null)
    setFellowshipError(null)
    setBusy(null)
    setPreferenceBusy(false)
    if (!user) {
      setLoading(false)
      return
    }
    setLoading(true)
    getNotifications().then((page) => {
      if (version.current === current) {
        setItems(page.items)
        setCursor(page.nextCursor)
      }
    }).catch((failure: unknown) => {
      if (version.current === current) setListError(message(failure, 'Notifications could not be loaded.'))
    }).finally(() => {
      if (version.current === current) setLoading(false)
    })
    getNotificationPreferences().then((result) => {
      if (version.current === current) setPreferences(result)
    }).catch((failure: unknown) => {
      if (version.current === current) setPreferencesError(message(failure, 'Notification preferences could not be loaded.'))
    })
    getNotificationFellowships().then((result) => {
      if (version.current === current) setFellowships(result)
    }).catch((failure: unknown) => {
      if (version.current === current) setFellowshipError(message(failure, 'Your fellowships could not be loaded.'))
    })
    return () => { version.current += 1 }
  }, [user, attempt])

  async function loadMore() {
    if (!cursor || busy) return
    const current = version.current
    setBusy('more')
    setMoreError(null)
    try {
      const page = await getNotifications(cursor)
      if (version.current === current) {
        setItems((previous) => [...previous, ...page.items])
        setCursor(page.nextCursor)
      }
    } catch (failure) {
      if (version.current === current) setMoreError(message(failure, 'More notifications could not be loaded.'))
    } finally {
      if (version.current === current) setBusy(null)
    }
  }

  async function markRead(id: string) {
    if (busy) return
    const current = version.current
    setBusy(id)
    setMoreError(null)
    try {
      const updated = await markNotificationRead(id)
      if (version.current === current) setItems((previous) => previous.map((item) => item.id === id ? updated : item))
    } catch (failure) {
      if (version.current === current) setMoreError(message(failure, 'Notification could not be marked as read.'))
    } finally {
      if (version.current === current) setBusy(null)
    }
  }

  async function updatePreference(update: () => Promise<NotificationPreferences>) {
    if (preferenceBusy) return
    const current = version.current
    setPreferenceBusy(true)
    setPreferencesError(null)
    try {
      const result = await update()
      if (version.current === current) setPreferences(result)
    } catch (failure) {
      if (version.current === current) setPreferencesError(message(failure, 'Your preference could not be saved.'))
    } finally {
      if (version.current === current) setPreferenceBusy(false)
    }
  }

  return (
    <div className="notifications">
      <header className="notifications-header">
        <h1>Notifications</h1>
        <p>Church updates and news from your fellowships, in one place.</p>
      </header>
      {authLoading ? <p role="status">Checking your session…</p> : authError ? (
        <p className="notifications-error" role="alert">{authError}</p>
      ) : !user ? null : (
        <div className="notifications-layout">
          <section aria-labelledby="notifications-recent">
            <div className="notifications-section-heading"><h2 id="notifications-recent">Recent activity</h2></div>
            {loading ? <p role="status">Loading notifications…</p> : listError ? (
              <div className="notifications-state" role="alert"><p>{listError}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>
            ) : items.length === 0 ? (
              <div className="notifications-state"><h3>You’re all caught up</h3><p>New notifications will appear here.</p></div>
            ) : (
              <div className="notifications-list">{items.map((item) => (
                <article className={`notification-item${item.readAt ? '' : ' is-unread'}`} key={item.id}>
                  <div className="notification-meta"><span>{item.readAt ? 'Read' : 'Unread'}</span><time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time></div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <div className="notification-actions">
                    <NotificationTarget target={item.target} />
                    {!item.readAt && <button type="button" disabled={busy !== null} onClick={() => markRead(item.id)}>{busy === item.id ? 'Saving…' : 'Mark as read'}</button>}
                  </div>
                </article>
              ))}</div>
            )}
            {moreError && <p className="notifications-error" role="alert">{moreError}</p>}
            {cursor && !listError && <button className="notifications-more" type="button" disabled={busy !== null} onClick={loadMore}>{busy === 'more' ? 'Loading…' : 'Load more'}</button>}
          </section>
          <section className="notifications-preferences" aria-labelledby="notification-preferences">
            <h2 id="notification-preferences">Notification preferences</h2>
            <p>Mute future notifications by type or fellowship. Existing notifications stay here.</p>
            {preferencesError && <p className="notifications-error" role="alert">{preferencesError}</p>}
            {!preferences && !preferencesError && <p role="status">Loading preferences…</p>}
            {!preferences && preferencesError && <button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button>}
            {preferences && <>
              <h3>By type</h3>
              <div className="notifications-options">{types.map(({ type, label, description }) => {
                const muted = preferences.mutedTypes.includes(type)
                return <label className="notifications-option" key={type}>
                  <span><strong>{label}</strong><small>{description}</small></span>
                  <span className="notifications-checkbox"><input type="checkbox" checked={muted} disabled={preferenceBusy} onChange={(event) => updatePreference(() => setNotificationTypeMuted(type, event.target.checked))} /> Muted</span>
                </label>
              })}</div>
              <h3>By fellowship</h3>
              {fellowshipError ? <div><p className="notifications-error" role="alert">{fellowshipError}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div> : !fellowships ? <p role="status">Loading fellowships…</p> : fellowships.length === 0 ? <p>You have no approved fellowships yet.</p> : (
                <div className="notifications-options">{fellowships.map((fellowship) => <label className="notifications-option" key={fellowship.id}>
                  <span><strong>{fellowship.name}</strong></span>
                  <span className="notifications-checkbox"><input type="checkbox" checked={preferences.mutedFellowshipIds.includes(fellowship.id)} disabled={preferenceBusy} onChange={(event) => updatePreference(() => setFellowshipMuted(fellowship.id, event.target.checked))} /> Muted</span>
                </label>)}</div>
              )}
            </>}
          </section>
        </div>
      )}
    </div>
  )
}
