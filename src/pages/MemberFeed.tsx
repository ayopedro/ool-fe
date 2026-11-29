import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Award, MessageCircle, Send, SmilePlus, Trash2, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { createFeedPost, deleteFeedPost, getFeed, mergeFeedItems, setFeedReaction } from '../feed/api'
import { deleteFellowshipPost } from '../fellowships/api'
import { VerseOfTheDay } from '../bible/VerseOfTheDay'
import type { FeedItem, FeedReaction } from '../feed/api'
import { FeedCelebrations, FeedGreeting } from '../feed/FeedHighlights'
import { CommentThread } from '../feed/Comments'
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

const avatarHues = [158, 200, 32, 280, 340, 120, 12, 230]

function initial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?'
}

function avatarStyle(name: string) {
  let hash = 0
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0
  const hue = avatarHues[Math.abs(hash) % avatarHues.length]
  return { background: `hsl(${hue} 55% 92%)`, color: `hsl(${hue} 45% 28%)` }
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
  const canModerate = hasAdminScope(user, 'feed:moderate')
  const canManageFellowships = hasAdminScope(user, 'fellowships:manage')
  // Fellowship items always report isOwner: false, so compare the author's user ID.
  // Leaders can delete fellowship posts too, but the feed can't tell who leads, so they use the wall.
  const owned = (item: FeedItem) => item.isOwner || Boolean(user && item.author?.id === user.id)
  const canDelete = (item: FeedItem) => item.type === 'MEMBER_POST' ? owned(item) || canModerate
    : item.type === 'FELLOWSHIP_POST' && Boolean(item.fellowshipId) && (owned(item) || canManageFellowships)
  const composer = useRef<HTMLTextAreaElement>(null)
  const [openComments, setOpenComments] = useState<Set<string>>(() => new Set())
  const [focusComments, setFocusComments] = useState<string | null>(null)
  const [searchParams] = useSearchParams()
  const linkedPost = searchParams.get('post')

  // Opening a comment notification links to ?post=<id>: that post's comments start open and it scrolls into view.
  const [closedLinked, setClosedLinked] = useState<string | null>(null)
  const linkedItemId = linkedPost ? items.find((entry) => entry.type === 'MEMBER_POST' && entry.sourceId === linkedPost)?.id : undefined
  const isCommentsOpen = (id: string) => openComments.has(id) || (id === linkedItemId && closedLinked !== id)
  useEffect(() => {
    if (!linkedItemId || !linkedPost) return
    requestAnimationFrame(() => document.getElementById(`feed-item-${linkedPost}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [linkedItemId, linkedPost])

  function toggleComments(id: string) {
    setFocusComments(id)
    if (isCommentsOpen(id)) {
      if (id === linkedItemId) setClosedLinked(id)
      setOpenComments((current) => { const next = new Set(current); next.delete(id); return next })
    } else {
      if (id === linkedItemId) setClosedLinked(null)
      setOpenComments((current) => new Set(current).add(id))
    }
  }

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
      if (item.type === 'FELLOWSHIP_POST' && item.fellowshipId) await deleteFellowshipPost(item.fellowshipId, item.sourceId)
      else await deleteFeedPost(item.sourceId)
      if (version.current === current) {
        setItems((previous) => previous.filter((entry) => entry.id !== item.id))
        setConfirmDelete(null)
        toast.success(owned(item) ? 'Your post has been deleted.' : 'The post has been removed.')
      }
    } catch (failure) {
      if (version.current === current) toast.error(errorMessage(failure, owned(item) ? 'Your post could not be deleted.' : 'The post could not be removed.'))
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

  const firstName = user?.profile?.firstName
  const composerDisabled = !user?.profile || loading || Boolean(error) || busy === 'share'

  return <div className="member-feed">
    <FeedGreeting firstName={firstName} />
    <div className="member-feed-layout">
      <div className="member-feed-main">
        <form className="member-feed-composer" onSubmit={share}>
          <span className="member-feed-avatar" aria-hidden="true" style={avatarStyle(firstName ?? 'You')}>{initial(firstName ?? 'You')}</span>
          <div className="member-feed-composer-body">
            <label htmlFor="feed-post" className="sr-only">Share with the community</label>
            <textarea ref={composer} id="feed-post" value={draft} onChange={(event) => setDraft(event.target.value)} rows={draft ? 3 : 2} maxLength={5000} aria-describedby="feed-post-help" placeholder={firstName ? `What’s on your heart, ${firstName}?` : 'Share an update or encouragement…'} disabled={composerDisabled} />
            {!hasProfile && <p>Complete your <Link to="/portal/profile">profile</Link> to read and share updates.</p>}
            <div className="member-feed-composer-footer">
              <p id="feed-post-help"><Users size={14} aria-hidden="true" />Visible to signed-in members{draft.length > 4500 ? ` · ${5000 - draft.length} characters left` : ''}</p>
              <button className="btn btn-small" type="submit" disabled={!user?.profile || loading || Boolean(error) || !draft.trim() || Boolean(busy)}><Send size={15} aria-hidden="true" />{busy === 'share' ? 'Sharing…' : 'Share post'}</button>
            </div>
          </div>
        </form>
        <section className="member-feed-updates" aria-labelledby="feed-updates-heading">
          <h2 id="feed-updates-heading">Your community feed</h2>
          {actionError && <p className="member-feed-error" role="alert">{actionError}</p>}
          {!hasProfile ? <div className="member-feed-state"><h3>Your profile is needed</h3><p>Complete your <Link to="/portal/profile">profile</Link> to see your community feed.</p></div> : loading ? <FeedSkeleton /> : error ? (
            <div className="member-feed-state" role="alert"><p>{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>
          ) : items.length === 0 ? (
            <div className="member-feed-state"><h3>Nothing here yet</h3><p>Church news and posts from your community will appear here. Why not share the first encouragement?</p></div>
          ) : <div className="member-feed-list">{items.map((item) => {
            const author = item.author?.displayName ?? (item.type === 'ANNOUNCEMENT' ? 'Oasis of Life' : 'Anonymous')
            return <article className={`member-feed-item member-feed-item-${item.type.toLowerCase().replace('_', '-')}`} key={item.id} id={`feed-item-${item.sourceId}`}>
              <div className="member-feed-item-header">
                <span className="member-feed-avatar" aria-hidden="true" style={avatarStyle(author)}>{initial(author)}</span>
                <div className="member-feed-meta">
                  <strong>{author}</strong>
                  <span className="member-feed-meta-line">
                    <span className="member-feed-type">{labels[item.type]}{item.fellowshipName ? ` · ${item.fellowshipName}` : ''}</span>
                    <FeedTimestamp item={item} />
                  </span>
                </div>
                {canDelete(item) && <button className="member-feed-delete" type="button" aria-label={owned(item) ? 'Delete post' : `Remove post by ${author}`} title={owned(item) ? 'Delete post' : 'Remove post'} aria-expanded={confirmDelete === item.id} disabled={Boolean(busy)} onClick={() => setConfirmDelete(confirmDelete === item.id ? null : item.id)}><Trash2 size={18} aria-hidden="true" /></button>}
              </div>
              {item.title && <h3>{item.title}</h3>}
              {item.type === 'RECOGNITION' && item.recipientName && <p className="member-feed-recipient"><Award size={16} aria-hidden="true" />Celebrating {item.recipientName}</p>}
              <p className={`member-feed-text${item.type === 'ANNOUNCEMENT' ? ' member-feed-announcement-text' : ''}`}>{item.text}</p>
              <div className="member-feed-actions">
                <ReactionPicker item={item} busy={Boolean(busy)} onReact={(type) => { void react(item, type) }} />
                {item.commentCount !== null && item.commentCount !== undefined && <button className="member-feed-comment-toggle" type="button" aria-expanded={isCommentsOpen(item.id)} aria-controls={`comments-${item.id}`} onClick={() => toggleComments(item.id)}>
                  <MessageCircle size={18} aria-hidden="true" />
                  {item.commentCount > 0 ? `${item.commentCount} ${item.commentCount === 1 ? 'comment' : 'comments'}` : 'Comment'}
                </button>}
                {item.type === 'ANNOUNCEMENT' && <Link to={`/announcements/${encodeURIComponent(item.sourceId)}`}>See details</Link>}
                {item.type === 'RECOGNITION' && <Link to={`/portal/recognitions/${encodeURIComponent(item.sourceId)}`}>View recognition</Link>}
                {item.type === 'FELLOWSHIP_POST' && item.fellowshipId && <Link to={`/portal/fellowships/${encodeURIComponent(item.fellowshipId)}`}>Visit fellowship wall</Link>}
                {canDelete(item) && confirmDelete === item.id && <span className="member-feed-confirm">
                  <span>{owned(item) ? 'Delete this post?' : `Remove this post by ${author} for everyone?`}{item.type === 'FELLOWSHIP_POST' ? ' Its replies on the fellowship wall will be deleted too.' : ''}</span>
                  <button type="button" disabled={Boolean(busy)} onClick={() => remove(item)}>{busy === item.id ? (owned(item) ? 'Deleting…' : 'Removing…') : (owned(item) ? 'Yes, delete' : 'Yes, remove')}</button>
                  <button type="button" disabled={Boolean(busy)} onClick={(event) => {
                    event.currentTarget.closest('article')?.querySelector<HTMLButtonElement>('.member-feed-delete')?.focus()
                    setConfirmDelete(null)
                  }}>Cancel</button>
                </span>}
              </div>
              {isCommentsOpen(item.id) && <div id={`comments-${item.id}`}>
                <CommentThread item={item} autoFocus={focusComments === item.id} viewerInitial={initial(firstName ?? 'You')}
                  onCountChange={(delta) => setItems((previous) => previous.map((entry) => entry.id === item.id ? { ...entry, commentCount: Math.max(0, (entry.commentCount ?? 0) + delta) } : entry))} />
              </div>}
            </article>
          })}</div>}
          {cursor && !error && !loading && <button className="member-feed-more" type="button" disabled={Boolean(busy)} onClick={loadMore}>{busy === 'more' ? 'Loading…' : 'Load more updates'}</button>}
        </section>
      </div>
      <aside className="member-feed-aside" aria-label="Community highlights">
        <VerseOfTheDay />
        <FeedCelebrations enabled={hasProfile} onSendWishes={(message) => {
          setDraft(message)
          composer.current?.focus()
          composer.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }} />
      </aside>
    </div>
  </div>
}

function FeedSkeleton() {
  return <div className="member-feed-list" role="status" aria-label="Loading your feed">
    {[0, 1, 2].map((index) => <div className="member-feed-item member-feed-skeleton" key={index} aria-hidden="true">
      <div className="member-feed-item-header"><span className="member-feed-avatar" /><div className="member-feed-meta"><span className="skeleton-line short" /><span className="skeleton-line tiny" /></div></div>
      <span className="skeleton-line" /><span className="skeleton-line medium" />
    </div>)}
    <span className="sr-only">Loading your feed…</span>
  </div>
}
