import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { SmilePlus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../auth/useAuth'
import { createFeedPost, deleteFeedPost, getFeed, mergeFeedItems, setFeedReaction } from '../feed/api'
import type { FeedItem, FeedReaction } from '../feed/api'
import './MemberFeed.css'

const labels: Record<FeedItem['type'], string> = {
  ANNOUNCEMENT: 'Church announcement',
  FELLOWSHIP_POST: 'Fellowship update',
  RECOGNITION: 'Recognition',
  MEMBER_POST: 'Member post',
}

const reactions: { type: FeedReaction; emoji: string; label: string }[] = [
  { type: 'LIKE', emoji: '👍', label: 'Like' },
  { type: 'LOVE', emoji: '❤️', label: 'Love' },
  { type: 'PRAY', emoji: '🙏', label: 'Pray' },
  { type: 'CELEBRATE', emoji: '🎉', label: 'Celebrate' },
  { type: 'LAUGH', emoji: '😂', label: 'Laugh' },
]

function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function FeedTimestamp({ item }: { item: Pick<FeedItem, 'type' | 'createdAt'> }) {
  return item.createdAt
    ? <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
    : <span>Publication date unavailable</span>
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function ReactionPicker({ item, busy, onReact }: {
  item: FeedItem
  busy: boolean
  onReact: (reaction: FeedReaction) => void
}) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const total = reactions.reduce((sum, reaction) => sum + item.reactionCounts[reaction.type], 0)
  const selected = reactions.find((reaction) => reaction.type === item.myReaction)

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return <div className="member-feed-reaction-picker" ref={container} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }} onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    }
  }}>
    <button ref={trigger} className="member-feed-reaction-trigger" type="button" aria-expanded={open} aria-label={`Choose a reaction, ${total} ${total === 1 ? 'reaction' : 'reactions'}${selected ? `, your reaction: ${selected.label}` : ''}`} title="Choose a reaction" onClick={() => setOpen(!open)}>
      <SmilePlus size={20} aria-hidden="true" />
      {total > 0 && <span aria-hidden="true">{total}</span>}
    </button>
    {open && <div className="member-feed-reactions" role="group" aria-label="Reactions">
      {reactions.map(({ type, emoji, label }) => <button className="member-feed-reaction" type="button" key={type} aria-label={`${label}, ${item.reactionCounts[type]} ${item.reactionCounts[type] === 1 ? 'reaction' : 'reactions'}`} aria-pressed={item.myReaction === type} disabled={busy} onClick={() => {
        trigger.current?.focus()
        setOpen(false)
        onReact(type)
      }}><span aria-hidden="true">{emoji}</span> <span aria-hidden="true">{item.reactionCounts[type]}</span></button>)}
    </div>}
  </div>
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
  const itemCursors = useRef(new Map<string, string | undefined>())
  const reactionPending = useRef(false)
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
    itemCursors.current.clear()
    reactionPending.current = false
    if (!hasProfile) {
      setLoading(false)
      return () => { version.current += 1 }
    }
    getFeed().then((page) => {
      if (version.current === current) {
        page.items.forEach((item) => itemCursors.current.set(item.id, undefined))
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
        itemCursors.current.set(post.id, undefined)
        setItems((previous) => mergeFeedItems([post], previous))
        setDraft('')
        toast.success('Your post has been shared.')
      }
    } catch (failure) {
      if (version.current === current) toast.error(errorMessage(failure, 'Your post could not be shared.'))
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
        toast.success('Your post has been deleted.')
      }
    } catch (failure) {
      if (version.current === current) toast.error(errorMessage(failure, 'Your post could not be deleted.'))
    } finally {
      if (version.current === current) setBusy(null)
    }
  }

  async function react(item: FeedItem, selected: FeedReaction) {
    if (busy || reactionPending.current) return
    reactionPending.current = true
    const current = version.current
    const reaction = item.myReaction === selected ? null : selected
    const reactionCounts = { ...item.reactionCounts }
    if (item.myReaction) reactionCounts[item.myReaction] = Math.max(0, reactionCounts[item.myReaction] - 1)
    if (reaction) reactionCounts[reaction] += 1
    setBusy(`reaction:${item.id}`)
    setItems((previous) => previous.map((entry) => entry.id === item.id ? {
      ...entry, myReaction: reaction, reactionCounts,
    } : entry))
    try {
      await setFeedReaction(item, reaction)
    } catch (failure) {
      if (version.current === current) {
        setItems((previous) => previous.map((entry) => entry.id === item.id ? {
          ...entry, myReaction: item.myReaction, reactionCounts: item.reactionCounts,
        } : entry))
        toast.error(errorMessage(failure, 'Your reaction could not be saved. Please try again.'))
        setBusy(null)
        reactionPending.current = false
      }
      return
    }
    try {
      const page = await getFeed(itemCursors.current.get(item.id))
      if (version.current === current) {
        const refreshed = page.items.find((entry) => entry.id === item.id)
        if (!refreshed) throw new Error('Reaction saved, but the count could not be refreshed.')
        setItems((previous) => previous.map((entry) => entry.id === item.id ? {
          ...entry, reactionCounts: refreshed.reactionCounts, myReaction: refreshed.myReaction,
        } : entry))
        toast.success(reaction ? 'Reaction saved.' : 'Reaction removed.')
      }
    } catch {
      if (version.current === current) toast.error('Reaction saved, but the count could not be refreshed. Reload the feed to update it.')
    } finally {
      if (version.current === current) {
        setBusy(null)
        reactionPending.current = false
      }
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
        page.items.forEach((item) => {
          if (!itemCursors.current.has(item.id)) itemCursors.current.set(item.id, cursor)
        })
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
          <div className="member-feed-item-header">
            <span className="member-feed-avatar" aria-hidden="true">{(item.author?.displayName ?? (item.type === 'ANNOUNCEMENT' ? 'Oasis of Life' : 'Anonymous')).trim().charAt(0).toUpperCase()}</span>
            <div className="member-feed-meta">
              <strong>{item.author?.displayName ?? (item.type === 'ANNOUNCEMENT' ? 'Oasis of Life' : 'Anonymous')}</strong>
              <span>{labels[item.type]}{item.fellowshipName ? ` · ${item.fellowshipName}` : ''}</span>
              <FeedTimestamp item={item} />
            </div>
            {item.type === 'MEMBER_POST' && item.isOwner && <button className="member-feed-delete" type="button" aria-label="Delete post" title="Delete post" aria-expanded={confirmDelete === item.id} disabled={Boolean(busy)} onClick={() => setConfirmDelete(confirmDelete === item.id ? null : item.id)}><Trash2 size={19} aria-hidden="true" /></button>}
          </div>
          {item.title && <h3>{item.title}</h3>}
          {item.type === 'RECOGNITION' && item.recipientName && <p className="member-feed-recipient">Celebrating {item.recipientName}</p>}
          <p className={`member-feed-text${item.type === 'ANNOUNCEMENT' ? ' member-feed-announcement-text' : ''}`}>{item.text}</p>
          <div className="member-feed-actions">
            <ReactionPicker item={item} busy={Boolean(busy)} onReact={(type) => { void react(item, type) }} />
            {item.type === 'ANNOUNCEMENT' && <Link to={`/announcements/${encodeURIComponent(item.sourceId)}`}>See details</Link>}
            {item.type === 'RECOGNITION' && <Link to={`/recognitions/${encodeURIComponent(item.sourceId)}`}>View recognition</Link>}
            {item.type === 'FELLOWSHIP_POST' && item.fellowshipId && <Link to={`/portal/fellowships/${encodeURIComponent(item.fellowshipId)}`}>Visit fellowship wall</Link>}
            {item.type === 'MEMBER_POST' && item.isOwner && confirmDelete === item.id && <>
              <span>Delete this post?</span>
              <button type="button" disabled={Boolean(busy)} onClick={() => remove(item)}>{busy === item.id ? 'Deleting…' : 'Yes, delete'}</button>
              <button type="button" disabled={Boolean(busy)} onClick={(event) => {
                event.currentTarget.closest('article')?.querySelector<HTMLButtonElement>('.member-feed-delete')?.focus()
                setConfirmDelete(null)
              }}>Cancel</button>
            </>}
          </div>
        </article>
      ))}</div>}
      {cursor && !error && !loading && <button className="member-feed-more" type="button" disabled={Boolean(busy)} onClick={loadMore}>{busy === 'more' ? 'Loading…' : 'Load more'}</button>}
    </section>
  </div>
}
