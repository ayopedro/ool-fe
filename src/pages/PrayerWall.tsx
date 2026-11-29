import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Archive, ArchiveRestore, HandHeart } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { getPrayerWall, setPrayed, setPrayerArchived } from '../prayer/api'
import type { PrayerAccess, PrayerWallItem } from '../prayer/api'
import './Prayer.css'

type Status = 'open' | 'archived'

function timeAgo(value: string) {
  const date = new Date(value)
  const seconds = Math.round((date.getTime() - Date.now()) / 1000)
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]] as const) {
    if (Math.abs(seconds) >= size) return Math.abs(seconds) >= 86400 * 7 ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date) : format.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

export function PrayerWall() {
  const { user } = useAuth()
  const [status, setStatus] = useState<Status>('open')
  const [items, setItems] = useState<PrayerWallItem[] | null>(null)
  const [access, setAccess] = useState<PrayerAccess | null>(null)
  const [nextOffset, setNextOffset] = useState<number | null>(null)
  const [error, setError] = useState<{ message: string; forbidden: boolean } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getPrayerWall(status).then((page) => {
      if (!active) return
      setItems(page.items); setAccess(page.access); setNextOffset(page.nextOffset); setError(null)
    }).catch((failure: unknown) => {
      if (!active) return
      const forbidden = typeof failure === 'object' && failure !== null && 'status' in failure && failure.status === 403
      setError({ forbidden, message: failure instanceof Error ? failure.message : 'The prayer wall could not be loaded.' })
    })
    return () => { active = false }
  }, [status, attempt, user?.id])

  function changeStatus(next: Status) {
    if (next === status) return
    setItems(null); setNextOffset(null); setStatus(next)
  }

  async function loadMore() {
    if (nextOffset === null || busy) return
    setBusy('more')
    try {
      const page = await getPrayerWall(status, nextOffset)
      setItems((current) => [...(current ?? []), ...page.items.filter((item) => !current?.some((entry) => entry.id === item.id))])
      setNextOffset(page.nextOffset)
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'More requests could not be loaded.') } finally { setBusy(null) }
  }

  async function togglePrayed(item: PrayerWallItem) {
    if (busy) return
    setBusy(item.id)
    try {
      const result = await setPrayed(item.id, !item.prayedByMe)
      setItems((current) => current?.map((entry) => entry.id === item.id ? { ...entry, ...result } : entry) ?? null)
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not update this request.') } finally { setBusy(null) }
  }

  async function toggleArchived(item: PrayerWallItem) {
    if (busy) return
    setBusy(item.id)
    try {
      await setPrayerArchived(item.id, !item.archivedAt)
      setItems((current) => current?.filter((entry) => entry.id !== item.id) ?? null)
      toast.success(item.archivedAt ? 'Request moved back to the wall.' : 'Request archived.')
    } catch (failure) { toast.error(failure instanceof Error ? failure.message : 'Could not update this request.') } finally { setBusy(null) }
  }

  return <div className="prayer-wall">
    <div className="prayer-wall-header">
      <div>
        <h1>Intercessors prayer wall</h1>
        <p>Prayer requests shared through the website. Please keep them confidential, and mark each one as you pray.</p>
      </div>
      {!error?.forbidden && <div className="prayer-wall-tabs" role="group" aria-label="Show requests">
        <button type="button" aria-pressed={status === 'open'} onClick={() => changeStatus('open')}>Open</button>
        <button type="button" aria-pressed={status === 'archived'} onClick={() => changeStatus('archived')}>Archived</button>
      </div>}
    </div>
    {error ? (error.forbidden
      ? <div className="prayer-wall-state"><h2>This wall is for the Intercessors department</h2><p>Ask the department leader to add you if you’d like to pray with the team. Anyone can <Link className="link" to="/prayer">share a prayer request</Link>.</p></div>
      : <div className="prayer-wall-state" role="alert"><p>{error.message}</p><button className="prayer-wall-more" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></div>)
      : !items ? <p role="status">Loading prayer requests…</p>
        : items.length === 0 ? <div className="prayer-wall-state"><h2>{status === 'open' ? 'No open requests right now' : 'No archived requests'}</h2><p>{status === 'open' ? 'New requests shared through the website will appear here.' : 'Requests the leader archives will appear here.'}</p></div>
          : <ul className="prayer-wall-list">
            {items.map((item) => <li key={item.id} className={`prayer-wall-item${item.prayedByMe ? ' is-prayed' : ''}`}>
              <div className="prayer-wall-meta">
                <span aria-hidden="true">{(item.displayName ?? 'A').charAt(0).toUpperCase()}</span>
                <div>
                  <strong>{item.displayName ?? 'Anonymous'}</strong>
                  <time dateTime={item.createdAt}>{timeAgo(item.createdAt)}</time>
                  {item.email && <a href={`mailto:${item.email}`}>{item.email}</a>}
                </div>
              </div>
              <p>{item.message}</p>
              <div className="prayer-wall-actions">
                <button className="prayer-wall-pray" type="button" aria-pressed={item.prayedByMe} disabled={busy === item.id} onClick={() => { void togglePrayed(item) }}>
                  <HandHeart size={16} aria-hidden="true" />{item.prayedByMe ? 'I prayed' : 'I’ll pray'}
                </button>
                <span className="prayer-wall-count">{item.prayedCount === 0 ? 'No one yet' : `${item.prayedCount} prayed`}</span>
                {access?.canManage && <button className="prayer-wall-archive" type="button" disabled={busy === item.id} onClick={() => { void toggleArchived(item) }}>
                  {item.archivedAt ? <><ArchiveRestore size={15} aria-hidden="true" /> Restore</> : <><Archive size={15} aria-hidden="true" /> Archive</>}
                </button>}
              </div>
            </li>)}
          </ul>}
    {items && nextOffset !== null && <button className="prayer-wall-more" type="button" disabled={busy === 'more'} onClick={() => { void loadMore() }}>{busy === 'more' ? 'Loading…' : 'Load more'}</button>}
  </div>
}
