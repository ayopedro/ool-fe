import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { FormEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, MonitorPlay, Trash2, UsersRound } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { usePortalPath } from '../hooks/usePortalPath'
import { hasAdminScope } from '../auth/permissions'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { NewTabIndicator } from '../components/NewTabIndicator'
import { useConfirmation } from '../components/Confirmation'
import {
  approveMembershipRequest,
  createFellowship,
  createFellowshipPost,
  deleteFellowshipPost,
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
import type { CreateFellowshipInput, Fellowship, FellowshipPost, MembershipRequest } from '../fellowships/api'
import './Fellowships.css'
import { ExploreHeading, YourMemberships } from '../components/YourMemberships'
import { useMyMemberships } from '../community/memberships'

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

const createSchema = z.object({
  name: z.string().trim().min(1, 'Enter a fellowship name.').max(200),
  description: z.string().trim().min(1, 'Enter a description.').max(10000),
  area: z.string().trim().min(1, 'Enter an area.').max(120),
  meetingDayOfWeek: z.number().int().min(0).max(6),
  meetingStartTime: z.string().min(1, 'Enter a start time.'),
  timezone: z.string().trim().min(1, 'Enter a time zone.').refine((value) => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true } catch { return false }
  }, 'Enter a valid IANA time zone, such as Europe/London.'),
  meetingMode: z.enum(['ONLINE', 'IN_PERSON', 'HYBRID']),
  onlineMeetingUrl: z.string().max(2048), venueName: z.string().max(200), address: z.string().max(1000),
}).superRefine((value, ctx) => {
  if (value.meetingMode !== 'IN_PERSON' && !safeMeetingUrl(value.onlineMeetingUrl.trim())) {
    ctx.addIssue({ code: 'custom', path: ['onlineMeetingUrl'], message: 'Enter a valid online meeting link beginning with http:// or https://.' })
  }
})
type CreateValues = z.infer<typeof createSchema>

const postSchema = z.object({ content: z.string().trim().min(1, 'Write a message before sharing.').max(5000) })
type PostValues = z.infer<typeof postSchema>

function PostComposer({ id, draft, onDraftChange, onShare, busy, reply = false }: {
  id: string
  draft: string
  onDraftChange: (value: string) => void
  onShare: (content: string) => Promise<void>
  busy: boolean
  reply?: boolean
}) {
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<PostValues>({
    resolver: zodResolver(postSchema), defaultValues: { content: draft },
  })
  async function submit({ content }: PostValues) {
    try {
      await onShare(content)
      reset({ content: '' })
    } catch (failure) {
      applyServerErrors(failure, ['content'], setError)
    }
  }
  const errorId = `${id}-error`
  return <form className={`fellowship-composer ${reply ? 'fellowship-reply-form' : 'fellowship-main-composer'}`} onSubmit={handleSubmit(submit)} noValidate>
    <label className={reply ? 'sr-only' : undefined} htmlFor={id}>{reply ? 'Write a reply' : 'Share with the fellowship'}</label>
    <textarea {...register('content', { onChange: (event) => onDraftChange(event.target.value) })} id={id} aria-invalid={Boolean(errors.content)} aria-describedby={errors.content ? errorId : undefined} rows={reply ? 2 : 3} maxLength={5000} required placeholder={reply ? 'Write a thoughtful reply…' : 'Share an update or start a conversation…'} />
    <FormError id={errorId} message={errors.content?.message} />
    <button className={`btn${reply ? ' btn-small' : ''}`} type="submit" disabled={busy || !draft.trim()}>{busy ? 'Sharing…' : reply ? 'Share reply' : 'Share post'}</button>
  </form>
}

export function FellowshipDirectory() {
  const portalPath = usePortalPath()
  const isPortal = portalPath('/fellowships') !== '/fellowships'
  const mine = useMyMemberships('fellowships', isPortal)
  const mineIds = new Set((mine.items ?? []).filter((item) => !item.pending).map((item) => item.id))
  const { user, loading: authLoading } = useAuth()
  const canCreate = !authLoading && hasAdminScope(user, 'fellowships:create')
  const navigate = useNavigate()
  const [area, setArea] = useState('')
  const [search, setSearch] = useState('')
  const [fellowships, setFellowships] = useState<Fellowship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [moreError, setMoreError] = useState<string | null>(null)
  const { register, handleSubmit, control, setError: setFieldError, formState: { errors } } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: '', description: '', area: '', meetingDayOfWeek: 0, meetingStartTime: '19:00', timezone: currentTimezone, meetingMode: 'ONLINE', onlineMeetingUrl: '', venueName: '', address: '' },
  })
  const mode = useWatch({ control, name: 'meetingMode' })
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

  async function submitCreate(form: CreateValues) {
    if (creating || !canCreate) return
    const input: CreateFellowshipInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      area: form.area.trim(),
      meetingDayOfWeek: form.meetingDayOfWeek,
      meetingStartTime: form.meetingStartTime,
      timezone: form.timezone.trim(),
      meetingMode: mode,
      ...(mode !== 'IN_PERSON' && form.onlineMeetingUrl.trim()
        ? { onlineMeetingUrl: form.onlineMeetingUrl.trim() }
        : {}),
      ...(mode !== 'ONLINE' && form.address.trim()
        ? { address: form.address.trim() }
        : {}),
      ...(mode !== 'ONLINE' && form.venueName.trim()
        ? { venueName: form.venueName.trim() }
        : {}),
    }
    setCreating(true)
    try {
      const fellowship = await createFellowship(input)
      toast.success('Fellowship created.')
      navigate(portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`))
    } catch (failure) {
      const fields: (keyof CreateValues)[] = ['name', 'description', 'area', 'meetingDayOfWeek', 'meetingStartTime', 'timezone', 'meetingMode', ...(mode !== 'IN_PERSON' ? ['onlineMeetingUrl' as const] : []), ...(mode !== 'ONLINE' ? ['address' as const, 'venueName' as const] : [])]
      applyServerErrors(failure, fields, setFieldError)
      toast.error(formErrorMessage(failure, 'The fellowship could not be created.', fields))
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
        {canCreate && <button className="btn btn-ghost" type="button" onClick={() => setShowCreate((shown) => !shown)}>
          {showCreate ? 'Close form' : 'Start a fellowship'}
        </button>}
      </header>

      {showCreate && canCreate && (
        <form className="fellowship-form fellowship-create-form" onSubmit={handleSubmit(submitCreate)} noValidate>
          <div className="fellowship-form-heading"><h2>Start a house fellowship</h2><p>You’ll be its first leader. Membership requests need your approval.</p></div>
          <label>Fellowship name<input {...register('name')} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'fellowship-name-error' : undefined} required maxLength={200} /><FormError id="fellowship-name-error" message={errors.name?.message} /></label>
          <label>About this fellowship<textarea {...register('description')} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'fellowship-description-error' : undefined} rows={3} required maxLength={10000} /><FormError id="fellowship-description-error" message={errors.description?.message} /></label>
          <label>Area<input {...register('area')} aria-invalid={Boolean(errors.area)} aria-describedby={errors.area ? 'fellowship-area-error' : undefined} required maxLength={120} placeholder="Neighbourhood or town" /><FormError id="fellowship-area-error" message={errors.area?.message} /></label>
          <div className="fellowship-form-row">
            <label>Meeting day<select {...register('meetingDayOfWeek', { valueAsNumber: true })} aria-invalid={Boolean(errors.meetingDayOfWeek)} aria-describedby={errors.meetingDayOfWeek ? 'fellowship-day-error' : undefined}>{meetingDays.map((day, index) => <option value={index} key={day}>{day}</option>)}</select><FormError id="fellowship-day-error" message={errors.meetingDayOfWeek?.message} /></label>
            <label>Start time<input {...register('meetingStartTime')} aria-invalid={Boolean(errors.meetingStartTime)} aria-describedby={errors.meetingStartTime ? 'fellowship-time-error' : undefined} type="time" required /><FormError id="fellowship-time-error" message={errors.meetingStartTime?.message} /></label>
            <label>Time zone<input {...register('timezone')} aria-invalid={Boolean(errors.timezone)} aria-describedby={errors.timezone ? 'fellowship-zone-error' : undefined} required /><FormError id="fellowship-zone-error" message={errors.timezone?.message} /></label>
          </div>
          <label>Meeting format<select {...register('meetingMode')} aria-invalid={Boolean(errors.meetingMode)} aria-describedby={errors.meetingMode ? 'fellowship-mode-error' : undefined}>
            <option value="ONLINE">Online</option>
            <option value="IN_PERSON">In person</option>
            <option value="HYBRID">Online and in person</option>
          </select><FormError id="fellowship-mode-error" message={errors.meetingMode?.message} /></label>
          {mode !== 'IN_PERSON' && <label>Online meeting link<input {...register('onlineMeetingUrl')} aria-invalid={Boolean(errors.onlineMeetingUrl)} aria-describedby={errors.onlineMeetingUrl ? 'fellowship-url-error' : undefined} type="url" required maxLength={2048} placeholder="https://" /><FormError id="fellowship-url-error" message={errors.onlineMeetingUrl?.message} /></label>}
          {mode !== 'ONLINE' && <>
            <label>Venue name <span className="fellowship-field-hint">Optional</span><input {...register('venueName')} aria-invalid={Boolean(errors.venueName)} aria-describedby={errors.venueName ? 'fellowship-venue-error' : undefined} maxLength={200} /><FormError id="fellowship-venue-error" message={errors.venueName?.message} /></label>
            <label>Meeting address <span className="fellowship-field-hint">Optional; only signed-in users can view it</span><textarea {...register('address')} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'fellowship-address-error' : undefined} rows={2} maxLength={1000} /><FormError id="fellowship-address-error" message={errors.address?.message} /></label>
          </>}
          <button className="btn" type="submit" disabled={creating}>{creating ? 'Creating…' : 'Create fellowship'}</button>
        </form>
      )}

      {isPortal && <>
        <YourMemberships kind="fellowships" items={mine.items} error={mine.error} onRetry={mine.retry} hrefFor={(item) => portalPath(`/fellowships/${encodeURIComponent(item.id)}`)} />
        <ExploreHeading kind="fellowships" />
      </>}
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
        <p>{area ? 'Try another neighbourhood or town.' : canCreate ? 'Start one and invite people nearby to grow together.' : 'Please check back later for a fellowship near you.'}</p>
        {canCreate && <button type="button" className="btn btn-small" onClick={() => setShowCreate(true)}>Start a fellowship</button>}
      </div>}
      {!loading && !error && fellowships.length > 0 && (
        <div className="fellowship-results" aria-live="polite">
          <p className="fellowship-result-count">{fellowships.length - fellowships.filter((item) => mineIds.has(item.id)).length} {isPortal ? 'more ' : ''}{fellowships.length - fellowships.filter((item) => mineIds.has(item.id)).length === 1 ? 'fellowship' : 'fellowships'} shown</p>
          {fellowships.filter((fellowship) => !mineIds.has(fellowship.id)).map((fellowship) => <article className="fellowship-result" key={fellowship.id}>
            <div className="fellowship-result-main">
              <p className="fellowship-area"><MapPin size={16} aria-hidden="true" />{fellowship.area}</p>
              <h2><Link to={portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`)}>{fellowship.name}</Link></h2>
              <p>{fellowship.description}</p>
              <p className="fellowship-leader">Led by {leaderName(fellowship)}</p>
            </div>
            <div className="fellowship-result-meta">
              <span>{meetingLabel(fellowship)}</span>
              <span>{fellowship.meetingMode === 'ONLINE' ? 'Online' : fellowship.meetingMode === 'HYBRID' ? 'Online + in person' : 'In person'}</span>
              <span><UsersRound size={16} aria-hidden="true" />{fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}</span>
              <Link className="fellowship-open-link" to={portalPath(`/fellowships/${encodeURIComponent(fellowship.id)}`)}>Visit fellowship <span aria-hidden="true">→</span></Link>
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
  const portalPath = usePortalPath()
  const { id = '' } = useParams()
  const { user, loading: authLoading } = useAuth()
  const confirm = useConfirmation()
  const [fellowship, setFellowship] = useState<Fellowship | null>(null)
  const [posts, setPosts] = useState<FellowshipPost[]>([])
  const [location, setLocation] = useState<string | null>(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [wallLoading, setWallLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [wallError, setWallError] = useState<string | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [requests, setRequests] = useState<MembershipRequest[]>([])
  const [requestsError, setRequestsError] = useState<string | null>(null)
  const [requestsLoading, setRequestsLoading] = useState(false)
  const [requestBusy, setRequestBusy] = useState(false)
  const [postBusy, setPostBusy] = useState(false)
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null)
  const [postBody, setPostBody] = useState('')
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [replyOpen, setReplyOpen] = useState<Record<string, boolean>>({})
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
  const isManager = hasAdminScope(user, 'fellowships:manage')
  const canReviewRequests = isLeader || isManager
  const canDeletePost = (post: FellowshipPost) => Boolean(user && (post.author.id === user.id || isLeader || isManager))

  useEffect(() => {
    if (!canReviewRequests || !fellowshipId) {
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
  }, [fellowshipId, canReviewRequests])

  async function joinFellowship() {
    if (requestBusy) return
    setRequestBusy(true)
    try {
      if (!fellowshipId) return
      const result = await requestFellowshipMembership(fellowshipId)
      setFellowship((current) => current ? { ...current, currentUserMembershipState: result.status } : current)
      toast.success(result.status === 'PENDING' ? 'Your request has been sent to the fellowship leader.' : 'You’re already a member of this fellowship.')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Your membership request could not be sent.')
    } finally {
      setRequestBusy(false)
    }
  }

  async function submitPost(body: string, parentId?: string) {
    if (postBusy || !fellowshipId) return
    setPostBusy(true)
    setActionError(null)
    try {
      const post = await createFellowshipPost(fellowshipId, body, parentId)
      setPosts((current) => parentId
        ? current.map((item) => item.id === parentId ? { ...item, replies: mergeReplies(item.replies ?? [], [post]) } : item)
        : [{ ...post, replies: [] }, ...current])
      if (parentId) {
        setReplyDrafts((current) => ({ ...current, [parentId]: '' }))
        setReplyOpen((current) => ({ ...current, [parentId]: false }))
      } else setPostBody('')
      toast.success('Your post has been shared.')
    } catch (failure) {
      toast.error(formErrorMessage(failure, 'Your post could not be shared.', ['content']))
      throw failure
    } finally {
      setPostBusy(false)
    }
  }

  async function deletePost(post: FellowshipPost) {
    if (deletingPostId || !fellowshipId || !user) return
    const own = post.author.id === user.id
    const kind = post.parentId ? 'reply' : 'post'
    const whose = own ? `your ${kind}` : `this ${kind} by ${post.author.displayName || 'a fellowship member'}`
    if (!await confirm({ message: `Delete ${whose}?${post.parentId ? '' : ' Its replies will be deleted too.'}`, confirmLabel: `Delete ${kind}` })) return
    setDeletingPostId(post.id)
    try {
      await deleteFellowshipPost(fellowshipId, post.id)
      setPosts((current) => post.parentId
        ? current.map((item) => item.id === post.parentId ? { ...item, replies: (item.replies ?? []).filter((reply) => reply.id !== post.id) } : item)
        : current.filter((item) => item.id !== post.id))
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : `The ${kind} could not be deleted.`)
    } finally {
      setDeletingPostId(null)
    }
  }

  async function reviewRequest(memberId: string, approve: boolean) {
    setBusyMemberId(memberId)
    try {
      if (!fellowshipId) return
      if (approve) await approveMembershipRequest(fellowshipId, memberId)
      else await rejectMembershipRequest(fellowshipId, memberId)
      setRequests((current) => current.filter((request) => request.member.id !== memberId))
      if (approve) setFellowship((current) => current ? { ...current, memberCount: current.memberCount + 1 } : current)
      toast.success(approve ? 'Membership approved.' : 'Membership request declined.')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The membership request could not be updated.')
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
        <div className="fellowship-post-byline"><strong>{authorName || 'Fellowship member'}</strong><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString()}</time>
          {canDeletePost(post) && <button className="fellowship-post-delete" type="button" disabled={deletingPostId !== null} aria-label={`Delete ${post.parentId ? 'reply' : 'post'} by ${authorName || 'fellowship member'}`} title={post.parentId ? 'Delete reply' : 'Delete post'} onClick={() => { void deletePost(post) }}>
            <Trash2 size={15} aria-hidden="true" />{deletingPostId === post.id && <span className="sr-only">Deleting…</span>}
          </button>}
        </div>
        <p className="fellowship-post-body">{post.content}</p>
        {canPost && depth === 0 && <button className="fellowship-reply-toggle" type="button" aria-expanded={Boolean(replyOpen[post.id])} onClick={() => setReplyOpen((current) => ({ ...current, [post.id]: !current[post.id] }))}>
          {replyOpen[post.id] ? 'Cancel reply' : 'Reply'}
        </button>}
        {canPost && replyOpen[post.id] && <PostComposer id={`reply-${post.id}`} draft={replyDrafts[post.id] ?? ''} onDraftChange={(value) => setReplyDrafts((current) => ({ ...current, [post.id]: value }))} onShare={(content) => submitPost(content, post.id)} busy={postBusy} reply />}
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
    <Link className="fellowship-back" to={portalPath('/fellowships')}><ArrowLeft size={17} aria-hidden="true" /> All house fellowships</Link>
    <div className="fellowship-message fellowship-message-error" role="alert"><p>{error ?? 'This fellowship could not be found.'}</p><button className="btn btn-small" type="button" onClick={() => setDetailAttempt((value) => value + 1)}>Try again</button></div>
  </div>

  const membershipStatus = fellowship.currentUserMembershipState
  const onlineMeetingUrl = safeMeetingUrl(fellowship.onlineMeetingUrl)

  return (
    <div className="fellowships fellowship-detail page-top">
      <Link className="fellowship-back" to={portalPath('/fellowships')}><ArrowLeft size={17} aria-hidden="true" /> All house fellowships</Link>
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
          {fellowship.meetingMode !== 'IN_PERSON' && onlineMeetingUrl && <a className="link" href={onlineMeetingUrl} target="_blank" rel="noopener noreferrer">Open online meeting <NewTabIndicator /></a>}
          {fellowship.meetingMode !== 'IN_PERSON' && fellowship.onlineMeetingUrl && !onlineMeetingUrl && <p className="fellowship-error">The online meeting link is invalid. Contact the fellowship leader.</p>}
        </div>
        <p className="fellowship-member-count"><UsersRound size={17} aria-hidden="true" />{fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}</p>
      </section>

      <section className="fellowship-membership">
        {authLoading && <p role="status">Checking your session…</p>}
        {!authLoading && (!user || membershipStatus === 'NONE') && (user
          ? <button className="btn" type="button" disabled={requestBusy} onClick={joinFellowship}>{requestBusy ? 'Sending request…' : 'Request to join'}</button>
          : <p><Link className="link" to="/login" state={{ returnTo: portalPath(`/fellowships/${encodeURIComponent(id)}`) }}>Sign in</Link> to request membership and join the conversation.</p>)}
        {user && membershipStatus === 'PENDING' && <p className="fellowship-pending" role="status">Your membership request is awaiting leader approval.</p>}
        {user && (membershipStatus === 'MEMBER' || membershipStatus === 'LEADER') && <p className="fellowship-approved">You’re {membershipStatus === 'LEADER' ? 'the leader' : 'a member'} of this fellowship.</p>}
        {user && membershipStatus === null && <p className="fellowship-error">Membership status is unavailable. Refresh the page to try again.</p>}
      </section>
      <p className="fellowship-manual-link"><Link className="link" to="/fellowship-manual">Read the shared fellowship manual</Link></p>

      {canReviewRequests && <section className="fellowship-requests" aria-labelledby="fellowship-requests-title">
        <h2 id="fellowship-requests-title">Membership requests</h2>
        {!isLeader && <p className="muted">You can review these because you manage fellowships.</p>}
        {requestsLoading && <p role="status">Loading membership requests…</p>}
        {requestsError && <p className="fellowship-error" role="alert">{requestsError}</p>}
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
        {canPost ? <PostComposer id="fellowship-post" draft={postBody} onDraftChange={setPostBody} onShare={submitPost} busy={postBusy} /> : <p className="fellowship-posting-note">{user ? 'Only approved members can post or reply.' : 'Posts are public. Sign in and request membership to join the conversation.'}</p>}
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
