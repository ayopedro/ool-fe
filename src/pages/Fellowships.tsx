import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, MonitorPlay, UsersRound } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import {
  approveMembershipRequest,
  createFellowship,
  createFellowshipPost,
  getFellowship,
  getFellowshipReplies,
  getFellowshipWall,
  getMeetingLocation,
  getMembershipRequests,
  listFellowships,
  mergeReplies,
  rejectMembershipRequest,
  requestFellowshipMembership,
} from '../fellowships/api'
import type { CreateFellowshipInput, Fellowship, FellowshipPost, MeetingMode, MembershipRequest } from '../fellowships/api'
import './Fellowships.css'

const meetingDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

function meetingDay(day: number) {
  return meetingDays[day] ?? 'Weekly'
}

function leaderName(fellowship: Fellowship) {
  return fellowship.leader.displayName
}

function meetingLabel(fellowship: Fellowship) {
  return `${meetingDay(fellowship.meetingDayOfWeek)}s at ${fellowship.meetingStartTime} (${fellowship.timezone})`
}

function safeMeetingUrl(value: string | null | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

export function FellowshipDirectory() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [area, setArea] = useState('')
  const [search, setSearch] = useState('')
  const [fellowships, setFellowships] = useState<Fellowship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [moreError, setMoreError] = useState<string | null>(null)
  const [mode, setMode] = useState<MeetingMode>('ONLINE')
  const searchVersion = useRef(0)

  useEffect(() => {
    let active = true
    searchVersion.current += 1
    setLoading(true)
    setError(null)
    setMoreError(null)
    listFellowships(area).then((page) => {
      if (active) {
        setFellowships(page.items)
        setNextCursor(page.nextCursor)
      }
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'House fellowships could not be loaded.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [area, attempt])

  async function loadMore() {
    if (!nextCursor || loadingMore) return
    const version = searchVersion.current
    setLoadingMore(true)
    setMoreError(null)
    try {
      const page = await listFellowships(area, nextCursor)
      if (searchVersion.current !== version) return
      setFellowships((current) => [...current, ...page.items])
      setNextCursor(page.nextCursor)
    } catch (failure) {
      if (searchVersion.current === version) setMoreError(failure instanceof Error ? failure.message : 'More fellowships could not be loaded.')
    } finally {
      setLoadingMore(false)
    }
  }

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setArea(search.trim())
  }

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (creating) return
    const form = new FormData(event.currentTarget)
    const input: CreateFellowshipInput = {
      name: String(form.get('name')).trim(),
      description: String(form.get('description')).trim(),
      area: String(form.get('area')).trim(),
      meetingDayOfWeek: Number(form.get('meetingDayOfWeek')),
      meetingStartTime: String(form.get('meetingStartTime')),
      timezone: String(form.get('timezone')).trim(),
      meetingMode: mode,
      ...(mode !== 'IN_PERSON' && String(form.get('onlineMeetingUrl')).trim()
        ? { onlineMeetingUrl: String(form.get('onlineMeetingUrl')).trim() }
        : {}),
      ...(mode !== 'ONLINE' && String(form.get('address')).trim()
        ? { address: String(form.get('address')).trim() }
        : {}),
      ...(mode !== 'ONLINE' && String(form.get('venueName')).trim()
        ? { venueName: String(form.get('venueName')).trim() }
        : {}),
    }
    if (!input.name || !input.description || !input.area) {
      setCreateError('Enter a name, description and area for the fellowship.')
      return
    }
    if (input.onlineMeetingUrl && !safeMeetingUrl(input.onlineMeetingUrl)) {
      setCreateError('Enter a valid online meeting link beginning with http:// or https://.')
      return
    }
    try {
      new Intl.DateTimeFormat('en', { timeZone: input.timezone })
    } catch {
      setCreateError('Enter a valid IANA time zone, such as Europe/London.')
      return
    }
    setCreating(true)
    setCreateError(null)
    try {
      const fellowship = await createFellowship(input)
      navigate(`/fellowships/${encodeURIComponent(fellowship.id)}`)
    } catch (failure) {
      setCreateError(failure instanceof Error ? failure.message : 'The fellowship could not be created.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="fellowships page-top">
      <header className="fellowships-heading">
        <div>
          <h1>House fellowships</h1>
          <p>Find a nearby group to share faith, friendship and the week ahead.</p>
          <p className="fellowship-manual-link"><Link className="link" to="/fellowship-manual">Read the shared fellowship manual</Link></p>
        </div>
        {user && <button className="btn btn-ghost" type="button" onClick={() => setShowCreate((shown) => !shown)}>
          {showCreate ? 'Close form' : 'Start a fellowship'}
        </button>}
      </header>

      {showCreate && user && (
        <form className="fellowship-form fellowship-create-form" onSubmit={submitCreate}>
          <div className="fellowship-form-heading"><h2>Start a house fellowship</h2><p>You’ll be its first leader. Membership requests need your approval.</p></div>
          <label>Fellowship name<input name="name" required maxLength={200} /></label>
          <label>About this fellowship<textarea name="description" rows={3} required maxLength={10000} /></label>
          <label>Area<input name="area" required maxLength={120} placeholder="Neighbourhood or town" /></label>
          <div className="fellowship-form-row">
            <label>Meeting day<select name="meetingDayOfWeek" defaultValue="0">{meetingDays.map((day, index) => <option value={index} key={day}>{day}</option>)}</select></label>
            <label>Start time<input name="meetingStartTime" type="time" required defaultValue="19:00" /></label>
            <label>Time zone<input name="timezone" required defaultValue={currentTimezone} /></label>
          </div>
          <label>Meeting format<select name="meetingMode" value={mode} onChange={(event) => setMode(event.target.value as MeetingMode)}>
            <option value="ONLINE">Online</option>
            <option value="IN_PERSON">In person</option>
            <option value="HYBRID">Online and in person</option>
          </select></label>
          {mode !== 'IN_PERSON' && <label>Online meeting link<input name="onlineMeetingUrl" type="url" required maxLength={2048} placeholder="https://" /></label>}
          {mode !== 'ONLINE' && <>
            <label>Venue name <span className="fellowship-field-hint">Optional</span><input name="venueName" maxLength={200} /></label>
            <label>Meeting address <span className="fellowship-field-hint">Optional; only signed-in users can view it</span><textarea name="address" rows={2} maxLength={1000} /></label>
          </>}
          {createError && <p className="fellowship-error" role="alert">{createError}</p>}
          <button className="btn" type="submit" disabled={creating}>{creating ? 'Creating…' : 'Create fellowship'}</button>
        </form>
      )}

      <form className="fellowship-search" onSubmit={submitSearch}>
        <label htmlFor="fellowship-area">Search by area</label>
        <div><input id="fellowship-area" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Enter a neighbourhood or town" />
          <button className="btn" type="submit">Search</button>
          {area && <button className="fellowship-clear" type="button" onClick={() => { setSearch(''); setArea('') }}>Clear</button>}
        </div>
        {area && <p className="fellowship-search-caption">Showing fellowships near “{area}”.</p>}
      </form>

      {loading && <p className="fellowship-status" role="status">Finding house fellowships…</p>}
      {error && <div className="fellowship-message fellowship-message-error" role="alert"><p>{error}</p><button className="btn btn-small" type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>}
      {!loading && !error && fellowships.length === 0 && <div className="fellowship-empty">
        <h2>{area ? 'No fellowships found in this area yet' : 'No house fellowships listed yet'}</h2>
        <p>{area ? 'Try another neighbourhood or town.' : 'Start one and invite people nearby to grow together.'}</p>
        {user && <button type="button" className="btn btn-small" onClick={() => setShowCreate(true)}>Start a fellowship</button>}
      </div>}
      {!loading && !error && fellowships.length > 0 && (
        <div className="fellowship-results" aria-live="polite">
          <p className="fellowship-result-count">{fellowships.length} {fellowships.length === 1 ? 'fellowship' : 'fellowships'} shown</p>
          {fellowships.map((fellowship) => <article className="fellowship-result" key={fellowship.id}>
            <div className="fellowship-result-main">
              <p className="fellowship-area"><MapPin size={16} aria-hidden="true" />{fellowship.area}</p>
              <h2><Link to={`/fellowships/${encodeURIComponent(fellowship.id)}`}>{fellowship.name}</Link></h2>
              <p>{fellowship.description}</p>
              <p className="fellowship-leader">Led by {leaderName(fellowship)}</p>
            </div>
            <div className="fellowship-result-meta">
              <span>{meetingLabel(fellowship)}</span>
              <span>{fellowship.meetingMode === 'ONLINE' ? 'Online' : fellowship.meetingMode === 'HYBRID' ? 'Online + in person' : 'In person'}</span>
              <span><UsersRound size={16} aria-hidden="true" />{fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}</span>
              <Link className="fellowship-open-link" to={`/fellowships/${encodeURIComponent(fellowship.id)}`}>Visit fellowship <span aria-hidden="true">→</span></Link>
            </div>
          </article>)}
          {moreError && <p className="fellowship-error" role="alert">{moreError}</p>}
          {nextCursor && <button className="btn btn-ghost" type="button" disabled={loadingMore} onClick={loadMore}>{loadingMore ? 'Loading…' : 'Load more'}</button>}
        </div>
      )}
    </div>
  )
}

export function FellowshipDetail() {
  const { id = '' } = useParams()
  const { user, loading: authLoading } = useAuth()
  const [fellowship, setFellowship] = useState<Fellowship | null>(null)
  const [posts, setPosts] = useState<FellowshipPost[]>([])
  const [location, setLocation] = useState<string | null>(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [wallLoading, setWallLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [wallError, setWallError] = useState<string | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [membershipMessage, setMembershipMessage] = useState<string | null>(null)
  const [membershipError, setMembershipError] = useState<string | null>(null)
  const [requests, setRequests] = useState<MembershipRequest[]>([])
  const [requestsError, setRequestsError] = useState<string | null>(null)
  const [requestsLoading, setRequestsLoading] = useState(false)
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [reviewMessage, setReviewMessage] = useState<string | null>(null)
  const [requestBusy, setRequestBusy] = useState(false)
  const [postBusy, setPostBusy] = useState(false)
  const [postBody, setPostBody] = useState('')
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [replyOpen, setReplyOpen] = useState<Record<string, boolean>>({})
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null)
  const [detailAttempt, setDetailAttempt] = useState(0)
  const [wallAttempt, setWallAttempt] = useState(0)
  const [wallCursor, setWallCursor] = useState<string | null>(null)
  const [loadingMorePosts, setLoadingMorePosts] = useState(false)
  const [replyPages, setReplyPages] = useState<Record<string, { loading: boolean; error: string | null; empty: boolean }>>({})
  const replyRequests = useRef(new Set<string>())
  const wallVersion = useRef(0)
  const fellowshipId = fellowship?.id
  const locationFellowshipId = fellowship?.meetingMode !== 'ONLINE' ? fellowship?.id : undefined

  useEffect(() => {
    if (authLoading) return
    let active = true
    setLoading(true)
    setFellowship(null)
    setError(null)
    getFellowship(id).then((item) => {
      if (active) setFellowship(item)
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'This fellowship could not be loaded.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id, user?.id, authLoading, detailAttempt])

  useEffect(() => {
    if (!fellowshipId) return
    let active = true
    wallVersion.current += 1
    replyRequests.current.clear()
    setReplyPages({})
    setWallLoading(true)
    setWallError(null)
    getFellowshipWall(fellowshipId).then((page) => {
      if (active) {
        setPosts(page.items)
        setWallCursor(page.nextCursor)
      }
    }).catch((failure: unknown) => {
      if (active) setWallError(failure instanceof Error ? failure.message : 'The fellowship wall could not be loaded.')
    }).finally(() => {
      if (active) setWallLoading(false)
    })
    return () => {
      active = false
      wallVersion.current += 1
    }
  }, [fellowshipId, wallAttempt])

  useEffect(() => {
    if (!user || !locationFellowshipId) {
      setLocation(null)
      setLocationError(null)
      return
    }
    let active = true
    setLocation(null)
    setLocationError(null)
    setLocationLoading(true)
    getMeetingLocation(locationFellowshipId).then(({ address }) => {
      if (active) setLocation(address)
    }).catch((failure: unknown) => {
      if (active) setLocationError(failure instanceof Error ? failure.message : 'The meeting address could not be loaded.')
    }).finally(() => {
      if (active) setLocationLoading(false)
    })
    return () => { active = false }
  }, [user, locationFellowshipId])

  const isLeader = Boolean(user && fellowship?.currentUserMembershipState === 'LEADER')
  const canPost = Boolean(user && fellowship && ['MEMBER', 'LEADER'].includes(fellowship.currentUserMembershipState ?? ''))

  useEffect(() => {
    if (!isLeader || !fellowshipId) {
      setRequests([])
      setRequestsError(null)
      return
    }
    let active = true
    setRequestsLoading(true)
    setRequestsError(null)
    getMembershipRequests(fellowshipId).then((items) => {
      if (active) setRequests(items)
    }).catch((failure: unknown) => {
      if (active) setRequestsError(failure instanceof Error ? failure.message : 'Membership requests could not be loaded.')
    }).finally(() => {
      if (active) setRequestsLoading(false)
    })
    return () => { active = false }
  }, [fellowshipId, isLeader])

  async function joinFellowship() {
    if (requestBusy) return
    setRequestBusy(true)
    setMembershipError(null)
    setMembershipMessage(null)
    try {
      if (!fellowshipId) return
      const result = await requestFellowshipMembership(fellowshipId)
      setFellowship((current) => current ? { ...current, currentUserMembershipState: result.status } : current)
      setMembershipMessage(result.status === 'PENDING' ? 'Your request has been sent to the fellowship leader.' : 'You’re already a member of this fellowship.')
    } catch (failure) {
      setMembershipError(failure instanceof Error ? failure.message : 'Your membership request could not be sent.')
    } finally {
      setRequestBusy(false)
    }
  }

  async function submitPost(event: FormEvent<HTMLFormElement>, parentId?: string) {
    event.preventDefault()
    const body = parentId ? replyDrafts[parentId]?.trim() : postBody.trim()
    if (!body || postBusy) return
    setPostBusy(true)
    setActionError(null)
    setActionMessage(null)
    try {
      if (!fellowshipId) return
      const post = await createFellowshipPost(fellowshipId, body, parentId)
      setPosts((current) => parentId
        ? current.map((item) => item.id === parentId ? { ...item, replies: mergeReplies(item.replies ?? [], [post]) } : item)
        : [{ ...post, replies: [] }, ...current])
      if (parentId) {
        setReplyDrafts((current) => ({ ...current, [parentId]: '' }))
        setReplyOpen((current) => ({ ...current, [parentId]: false }))
      } else setPostBody('')
      setActionMessage('Your post has been shared.')
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : 'Your post could not be shared.')
    } finally {
      setPostBusy(false)
    }
  }

  async function reviewRequest(memberId: string, approve: boolean) {
    setBusyMemberId(memberId)
    setReviewError(null)
    setReviewMessage(null)
    try {
      if (!fellowshipId) return
      if (approve) await approveMembershipRequest(fellowshipId, memberId)
      else await rejectMembershipRequest(fellowshipId, memberId)
      setRequests((current) => current.filter((request) => request.member.id !== memberId))
      if (approve) setFellowship((current) => current ? { ...current, memberCount: current.memberCount + 1 } : current)
      setReviewMessage(approve ? 'Membership approved.' : 'Membership request declined.')
    } catch (failure) {
      setReviewError(failure instanceof Error ? failure.message : 'The membership request could not be updated.')
    } finally {
      setBusyMemberId(null)
    }
  }

  async function loadMorePosts() {
    if (!wallCursor || !fellowshipId || loadingMorePosts) return
    setLoadingMorePosts(true)
    setActionError(null)
    try {
      const page = await getFellowshipWall(fellowshipId, wallCursor)
      setPosts((current) => [...current, ...page.items])
      setWallCursor(page.nextCursor)
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : 'More posts could not be loaded.')
    } finally {
      setLoadingMorePosts(false)
    }
  }

  async function loadMoreReplies(post: FellowshipPost) {
    if (!fellowshipId || !post.repliesNextCursor || replyRequests.current.has(post.id)) return
    const version = wallVersion.current
    replyRequests.current.add(post.id)
    setReplyPages((current) => ({ ...current, [post.id]: { loading: true, error: null, empty: false } }))
    try {
      const page = await getFellowshipReplies(fellowshipId, post.id, post.repliesNextCursor)
      if (wallVersion.current !== version) return
      setPosts((current) => current.map((item) => item.id === post.id
        ? { ...item, replies: mergeReplies(item.replies ?? [], page.items), repliesNextCursor: page.nextCursor }
        : item))
      setReplyPages((current) => ({ ...current, [post.id]: { loading: false, error: null, empty: page.items.length === 0 && !page.nextCursor } }))
    } catch (failure) {
      if (wallVersion.current !== version) return
      setReplyPages((current) => ({ ...current, [post.id]: { loading: false, error: failure instanceof Error ? failure.message : 'More replies could not be loaded.', empty: false } }))
    } finally {
      if (wallVersion.current === version) replyRequests.current.delete(post.id)
    }
  }

  function renderPost(post: FellowshipPost, depth = 0): React.ReactNode {
    const children = post.replies ?? []
    const replyPage = replyPages[post.id]
    const authorName = post.author.displayName
    return (
      <article className="fellowship-post" key={post.id} style={{ '--thread-depth': Math.min(depth, 4) } as React.CSSProperties}>
        <div className="fellowship-post-byline"><strong>{authorName || 'Fellowship member'}</strong><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString()}</time></div>
        <p className="fellowship-post-body">{post.content}</p>
        {canPost && depth === 0 && <button className="fellowship-reply-toggle" type="button" aria-expanded={Boolean(replyOpen[post.id])} onClick={() => setReplyOpen((current) => ({ ...current, [post.id]: !current[post.id] }))}>
          {replyOpen[post.id] ? 'Cancel reply' : 'Reply'}
        </button>}
        {canPost && replyOpen[post.id] && <form className="fellowship-composer fellowship-reply-form" onSubmit={(event) => submitPost(event, post.id)}>
          <label className="sr-only" htmlFor={`reply-${post.id}`}>Write a reply</label>
          <textarea id={`reply-${post.id}`} value={replyDrafts[post.id] ?? ''} onChange={(event) => setReplyDrafts((current) => ({ ...current, [post.id]: event.target.value }))} rows={2} maxLength={5000} required placeholder="Write a thoughtful reply…" />
          <button className="btn btn-small" type="submit" disabled={postBusy || !replyDrafts[post.id]?.trim()}>{postBusy ? 'Sharing…' : 'Share reply'}</button>
        </form>}
        {children.length > 0 && <div className="fellowship-replies">{children.map((child) => renderPost(child, depth + 1))}</div>}
        {depth === 0 && (post.repliesNextCursor || replyPage?.error || replyPage?.empty) && <div className="fellowship-reply-pagination">
          {replyPage?.error && <p className="fellowship-error" role="alert">{replyPage.error}</p>}
          {replyPage?.empty && <p role="status">No more replies.</p>}
          {post.repliesNextCursor && <button className="btn btn-ghost btn-small" type="button" disabled={replyPage?.loading} onClick={() => loadMoreReplies(post)}>
            {replyPage?.loading ? 'Loading replies…' : replyPage?.error ? 'Try loading replies again' : 'Load more replies'}
          </button>}
          {replyPage?.loading && <span className="sr-only" role="status">Loading replies…</span>}
        </div>}
      </article>
    )
  }

  if (loading) return <div className="fellowships fellowship-detail page-top"><p role="status">Loading fellowship…</p></div>
  if (error || !fellowship) return <div className="fellowships fellowship-detail page-top">
    <Link className="fellowship-back" to="/fellowships"><ArrowLeft size={17} aria-hidden="true" /> All house fellowships</Link>
    <div className="fellowship-message fellowship-message-error" role="alert"><p>{error ?? 'This fellowship could not be found.'}</p><button className="btn btn-small" type="button" onClick={() => setDetailAttempt((value) => value + 1)}>Try again</button></div>
  </div>

  const membershipStatus = fellowship.currentUserMembershipState
  const onlineMeetingUrl = safeMeetingUrl(fellowship.onlineMeetingUrl)

  return (
    <div className="fellowships fellowship-detail page-top">
      <Link className="fellowship-back" to="/fellowships"><ArrowLeft size={17} aria-hidden="true" /> All house fellowships</Link>
      <header className="fellowship-detail-heading">
        <div>
          <p className="fellowship-area"><MapPin size={16} aria-hidden="true" />{fellowship.area}</p>
          <h1>{fellowship.name}</h1>
          <p className="fellowship-detail-description">{fellowship.description}</p>
        </div>
        <div className="fellowship-leader-block"><span className="fellowship-leader-icon"><UsersRound size={20} aria-hidden="true" /></span><span><small>Led by</small><strong>{leaderName(fellowship)}</strong></span></div>
      </header>

      <section className="fellowship-meeting" aria-labelledby="fellowship-meeting-title">
        <div className="fellowship-meeting-icon" aria-hidden="true">{fellowship.meetingMode === 'IN_PERSON' ? <MapPin /> : <MonitorPlay />}</div>
        <div className="fellowship-meeting-copy">
          <h2 id="fellowship-meeting-title">Weekly gathering</h2>
          <p>{meetingLabel(fellowship)}</p>
          <p>{fellowship.meetingMode === 'ONLINE' ? 'Online' : fellowship.meetingMode === 'HYBRID' ? 'Online and in person' : 'In person'}{fellowship.venueName ? ` · ${fellowship.venueName}` : ''}</p>
          {fellowship.meetingMode !== 'ONLINE' && <div className="fellowship-location">
            {user ? location ? <p><MapPin size={16} aria-hidden="true" />{location}</p> : locationError ? <p className="fellowship-error" role="alert">{locationError}</p> : locationLoading ? <p role="status">Loading meeting address…</p> : <p>No meeting address has been provided.</p>
              : <p><MapPin size={16} aria-hidden="true" />Sign in to see the meeting address.</p>}
          </div>}
          {fellowship.meetingMode !== 'IN_PERSON' && onlineMeetingUrl && <a className="link" href={onlineMeetingUrl} target="_blank" rel="noopener noreferrer">Open online meeting</a>}
          {fellowship.meetingMode !== 'IN_PERSON' && fellowship.onlineMeetingUrl && !onlineMeetingUrl && <p className="fellowship-error">The online meeting link is invalid. Contact the fellowship leader.</p>}
        </div>
        <p className="fellowship-member-count"><UsersRound size={17} aria-hidden="true" />{fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}</p>
      </section>

      <section className="fellowship-membership">
        {authLoading && <p role="status">Checking your session…</p>}
        {!authLoading && (!user || membershipStatus === 'NONE') && (user
          ? <button className="btn" type="button" disabled={requestBusy} onClick={joinFellowship}>{requestBusy ? 'Sending request…' : 'Request to join'}</button>
          : <p><Link className="link" to="/login" state={{ returnTo: `/fellowships/${encodeURIComponent(id)}` }}>Sign in</Link> to request membership and join the conversation.</p>)}
        {user && membershipStatus === 'PENDING' && <p className="fellowship-pending" role="status">Your membership request is awaiting leader approval.</p>}
        {user && (membershipStatus === 'MEMBER' || membershipStatus === 'LEADER') && <p className="fellowship-approved">You’re {membershipStatus === 'LEADER' ? 'the leader' : 'a member'} of this fellowship.</p>}
        {user && membershipStatus === null && <p className="fellowship-error">Membership status is unavailable. Refresh the page to try again.</p>}
        {membershipMessage && <p className="fellowship-success" role="status">{membershipMessage}</p>}
        {membershipError && <p className="fellowship-error" role="alert">{membershipError}</p>}
      </section>
      <p className="fellowship-manual-link"><Link className="link" to="/fellowship-manual">Read the shared fellowship manual</Link></p>

      {isLeader && <section className="fellowship-requests" aria-labelledby="fellowship-requests-title">
        <h2 id="fellowship-requests-title">Membership requests</h2>
        {requestsLoading && <p role="status">Loading membership requests…</p>}
        {requestsError && <p className="fellowship-error" role="alert">{requestsError}</p>}
        {reviewError && <p className="fellowship-error" role="alert">{reviewError}</p>}
        {reviewMessage && <p className="fellowship-success" role="status">{reviewMessage}</p>}
        {requests.length === 0 && !requestsError && !requestsLoading ? <p className="muted">No requests waiting for approval.</p> : requests.map((request) => <article className="fellowship-request" key={request.member.id}>
          <div><strong>{request.member.firstName} {request.member.lastName}</strong><time dateTime={request.createdAt}>Requested {new Date(request.createdAt).toLocaleDateString()}</time></div>
          <div className="fellowship-request-actions">
            <button type="button" className="btn btn-small" disabled={busyMemberId !== null} onClick={() => reviewRequest(request.member.id, true)}>Approve</button>
            <button type="button" className="btn btn-ghost btn-small" disabled={busyMemberId !== null} onClick={() => reviewRequest(request.member.id, false)}>Decline</button>
          </div>
        </article>)}
      </section>}

      <section className="fellowship-wall" aria-labelledby="fellowship-wall-title">
        <div className="fellowship-wall-heading"><div><h2 id="fellowship-wall-title">Community wall</h2><p>Public updates and conversations from this fellowship.</p></div></div>
        {canPost ? <form className="fellowship-composer fellowship-main-composer" onSubmit={(event) => submitPost(event)}>
          <label htmlFor="fellowship-post">Share with the fellowship</label>
          <textarea id="fellowship-post" value={postBody} onChange={(event) => setPostBody(event.target.value)} rows={3} maxLength={5000} required placeholder="Share an update or start a conversation…" />
          <button className="btn" type="submit" disabled={postBusy || !postBody.trim()}>{postBusy ? 'Sharing…' : 'Share post'}</button>
        </form> : <p className="fellowship-posting-note">{user ? 'Only approved members can post or reply.' : 'Posts are public. Sign in and request membership to join the conversation.'}</p>}
        {actionMessage && <p className="fellowship-success" role="status">{actionMessage}</p>}
        {actionError && <p className="fellowship-error" role="alert">{actionError}</p>}
        {wallLoading && <p role="status">Loading the wall…</p>}
        {wallError && <div className="fellowship-message fellowship-message-error" role="alert"><p>{wallError}</p><button className="btn btn-small" type="button" onClick={() => setWallAttempt((value) => value + 1)}>Try again</button></div>}
        {!wallLoading && !wallError && posts.length === 0 && <p className="fellowship-empty-wall">There are no posts yet. {canPost ? 'Start the conversation.' : 'Check back for updates.'}</p>}
        {!wallLoading && !wallError && posts.length > 0 && <div className="fellowship-post-list">{posts.map((post) => renderPost(post))}</div>}
        {!wallError && wallCursor && <button className="btn btn-ghost" type="button" disabled={loadingMorePosts} onClick={loadMorePosts}>{loadingMorePosts ? 'Loading…' : 'Load more posts'}</button>}
      </section>
    </div>
  )
}
