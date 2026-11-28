import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { createFeedPost, deleteFeedPost, getFeed, mergeFeedItems } from '../feed/api'
import type { FeedItem } from '../feed/api'
import './MemberFeed.css'

const labels: Record<FeedItem['type'], string> = {
  ANNOUNCEMENT: 'Church announcement',
  FELLOWSHIP_POST: 'Fellowship update',
  RECOGNITION: 'Recognition',
  MEMBER_POST: 'Member post',
}

function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function MemberFeed() {
  const { user } = useAuth()
  const [items, setItems] = useState<FeedItem[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const version = useRef(0)
  const hasProfile = Boolean(user?.profile)

  useEffect(() => { setDraft('') }, [user?.id])

  useEffect(() => {
    const current = ++version.current
    setItems([])
    setCursor(null)
    setLoading(true)
    setError(null)
    setActionError(null)
    setBusy(null)
    setConfirmDelete(null)
    if (!hasProfile) {
      setLoading(false)
      return () => { version.current += 1 }
    }
    getFeed().then((page) => {
      if (version.current === current) {
        setItems(page.items)
        setCursor(page.nextCursor)
      }
    }).catch((failure: unknown) => {
      if (version.current === current) setError(errorMessage(failure, 'Your feed could not be loaded.'))
    }).finally(() => {
      if (version.current === current) setLoading(false)
    })
    return () => { version.current += 1 }
  }, [user?.id, hasProfile, attempt])

  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || content.length > 5000 || busy || loading || error) return
    const current = version.current
    setBusy('share')
    setActionError(null)
    try {
      const post = await createFeedPost(content)
      if (version.current === current) {
        setItems((previous) => mergeFeedItems([post], previous))
        setDraft('')
      }
    } catch (failure) {
      if (version.current === current) setActionError(errorMessage(failure, 'Your post could not be shared.'))
    } finally {
      if (version.current === current) setBusy(null)
    }
  }

  async function remove(item: FeedItem) {
    if (busy) return
    const current = version.current
    setBusy(item.id)
    setActionError(null)
    try {
      await deleteFeedPost(item.sourceId)
      if (version.current === current) {
        setItems((previous) => previous.filter((entry) => entry.id !== item.id))
        setConfirmDelete(null)
      }
    } catch (failure) {
      if (version.current === current) setActionError(errorMessage(failure, 'Your post could not be deleted.'))
    } finally {
      if (version.current === current) setBusy(null)
    }
  }

  async function loadMore() {
    if (!cursor || busy) return
    const current = version.current
    setBusy('more')
    setActionError(null)
    try {
      const page = await getFeed(cursor)
      if (version.current === current) {
        setItems((previous) => mergeFeedItems(previous, page.items))
        setCursor(page.nextCursor)
      }
    } catch (failure) {
      if (version.current === current) setActionError(errorMessage(failure, 'More updates could not be loaded.'))
    } finally {
      if (version.current === current) setBusy(null)
    }
  }

  return <div className="member-feed">
    <header className="member-feed-header">
      <h1>Your community feed</h1>
      <p>Church news, fellowship updates and moments shared by our community.</p>
    </header>
    <form className="member-feed-composer" onSubmit={share}>
      <label htmlFor="feed-post">Share with the community</label>
      <p id="feed-post-help">Your post will be visible to signed-in members.</p>
      <textarea id="feed-post" value={draft} onChange={(event) => setDraft(event.target.value)} rows={3} maxLength={5000} aria-describedby="feed-post-help" placeholder="Share an update or encouragement…" disabled={!user?.profile || loading || Boolean(error) || busy === 'share'} />
      {!hasProfile && <p>Complete your <Link to="/portal/profile">profile</Link> to read and share updates.</p>}
      <button className="btn btn-small" type="submit" disabled={!user?.profile || loading || Boolean(error) || !draft.trim() || Boolean(busy)}>{busy === 'share' ? 'Sharing…' : 'Share post'}</button>
    </form>
    <section className="member-feed-updates" aria-labelledby="feed-updates-heading">
      <h2 id="feed-updates-heading">Latest updates</h2>
      {actionError && <p className="member-feed-error" role="alert">{actionError}</p>}
      {!hasProfile ? <div className="member-feed-state"><h3>Your profile is needed</h3><p>Complete your <Link to="/portal/profile">profile</Link> to see your community feed.</p></div> : loading ? <p role="status">Loading your feed…</p> : error ? (
        <div className="member-feed-state" role="alert"><p>{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>
      ) : items.length === 0 ? (
        <div className="member-feed-state"><h3>Nothing here yet</h3><p>Church news and posts from your community will appear here.</p></div>
      ) : <div className="member-feed-list">{items.map((item) => (
        <article className="member-feed-item" key={item.id}>
          <div className="member-feed-meta">
            <strong>{item.author?.displayName ?? (item.type === 'ANNOUNCEMENT' ? 'Oasis of Life' : 'Anonymous')}</strong>
            <span>{labels[item.type]}{item.fellowshipName ? ` · ${item.fellowshipName}` : ''}</span>
            <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
          </div>
          {item.title && <h3>{item.title}</h3>}
          {item.type === 'RECOGNITION' && item.recipientName && <p className="member-feed-recipient">Celebrating {item.recipientName}</p>}
          <p className="member-feed-text">{item.text}</p>
          <div className="member-feed-actions">
            {item.type === 'ANNOUNCEMENT' && <Link to={`/announcements/${encodeURIComponent(item.sourceId)}`}>View announcement</Link>}
            {item.type === 'RECOGNITION' && <Link to={`/recognitions/${encodeURIComponent(item.sourceId)}`}>View recognition</Link>}
            {item.type === 'FELLOWSHIP_POST' && item.fellowshipId && <Link to={`/fellowships/${encodeURIComponent(item.fellowshipId)}`}>Visit fellowship wall</Link>}
            {item.type === 'MEMBER_POST' && item.isOwner && (confirmDelete === item.id ? <>
              <span>Delete this post?</span>
              <button type="button" disabled={Boolean(busy)} onClick={() => remove(item)}>{busy === item.id ? 'Deleting…' : 'Yes, delete'}</button>
              <button type="button" disabled={Boolean(busy)} onClick={() => setConfirmDelete(null)}>Cancel</button>
            </> : <button type="button" disabled={Boolean(busy)} onClick={() => setConfirmDelete(item.id)}>Delete post</button>)}
          </div>
        </article>
      ))}</div>}
      {cursor && !error && !loading && <button className="member-feed-more" type="button" disabled={Boolean(busy)} onClick={loadMore}>{busy === 'more' ? 'Loading…' : 'Load more'}</button>}
    </section>
  </div>
}
