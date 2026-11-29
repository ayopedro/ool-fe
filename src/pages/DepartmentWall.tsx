import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, MessageCircle, Send, Trash2, Users } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { useConfirmation } from '../components/Confirmation'
import { GroupCover } from '../components/GroupCard'
import { GroupDetail } from './Groups'
import { createWallPost, deleteWallPost, getDepartmentDetail, getWallAccess, getWallPosts, getWallReplies, replyToWallPost } from '../departments/wall'
import type { DepartmentDetail, WallAccess, WallPost, WallThread } from '../departments/wall'
import './DepartmentWall.css'

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback
}

function when(value: string) {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
}

const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?'

/** Portal department page: the private wall for members, or the public description for everyone else. */
export function DepartmentPage() {
  const { slug = '' } = useParams()
  const { user } = useAuth()
  const [access, setAccess] = useState<{ key: string; value: WallAccess | null; failed: boolean }>({ key: '', value: null, failed: false })
  const key = `${slug}:${user?.id ?? ''}`

  useEffect(() => {
    if (!user) return
    let active = true
    getWallAccess(slug).then((value) => { if (active) setAccess({ key, value, failed: false }) })
      .catch(() => { if (active) setAccess({ key, value: null, failed: true }) })
    return () => { active = false }
  }, [slug, user, key])

  if (access.key !== key) return <p role="status">Loading the department…</p>
  if (!access.value?.canView) return <GroupDetail kind="departments" />
  return <DepartmentWall key={slug} department={slug} access={access.value} />
}

function DepartmentWall({ department, access }: { department: string; access: WallAccess }) {
  const confirm = useConfirmation()
  const [detail, setDetail] = useState<DepartmentDetail | null>(null)
  const [threads, setThreads] = useState<WallThread[] | null>(null)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([getDepartmentDetail(department).catch(() => null), getWallPosts(department)]).then(([info, page]) => {
      if (!active) return
      setDetail(info); setThreads(page.items); setNextCursor(page.nextCursor); setError(null)
    }).catch((failure: unknown) => { if (active) setError(message(failure, 'The wall could not be loaded.')) })
    return () => { active = false }
  }, [department, attempt])

  async function share(event: FormEvent) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || busy) return
    setBusy('post')
    try {
      const post = await createWallPost(department, content)
      setThreads((current) => [{ ...post, replies: [], repliesNextCursor: null, replyCount: 0 }, ...(current ?? [])])
      setDraft('')
    } catch (failure) { toast.error(message(failure, 'Your post could not be shared.')) } finally { setBusy(null) }
  }

  async function loadMore() {
    if (!nextCursor || busy) return
    setBusy('more')
    try {
      const page = await getWallPosts(department, nextCursor)
      setThreads((current) => [...(current ?? []), ...page.items.filter((item) => !current?.some((entry) => entry.id === item.id))])
      setNextCursor(page.nextCursor)
    } catch (failure) { toast.error(message(failure, 'More posts could not be loaded.')) } finally { setBusy(null) }
  }

  async function remove(post: WallPost) {
    if (busy || !await confirm({ message: post.parentId ? 'Delete this reply?' : 'Delete this post and its replies?', confirmLabel: 'Delete' })) return
    setBusy(post.id)
    try {
      await deleteWallPost(department, post.id)
      setThreads((current) => post.parentId
        ? current?.map((thread) => thread.id === post.parentId ? { ...thread, replies: thread.replies.filter((reply) => reply.id !== post.id), replyCount: Math.max(0, thread.replyCount - 1) } : thread) ?? null
        : current?.filter((thread) => thread.id !== post.id) ?? null)
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.')
    } catch (failure) { toast.error(message(failure, 'It could not be deleted.')) } finally { setBusy(null) }
  }

  function updateThread(id: string, change: (thread: WallThread) => WallThread) {
    setThreads((current) => current?.map((thread) => thread.id === id ? change(thread) : thread) ?? null)
  }

  const members = detail?.members ?? []
  return <div className="dept-wall">
    <Link className="directory-back" to="/portal/departments"><ArrowLeft size={15} aria-hidden="true" />All departments</Link>
    <header className="dept-wall-hero">
      <GroupCover group={{ id: detail?.id ?? department, name: detail?.name ?? department, tagline: detail?.tagline ?? '', image: detail?.image ?? '', hue: detail?.hue ?? '' }} className="dept-wall-cover" />
      <div className="dept-wall-intro">
        <p className="dept-wall-eyebrow">Department</p>
        <h1>{detail?.name ?? 'Department'}</h1>
        {detail?.tagline && <p>{detail.tagline}</p>}
        <div className="dept-wall-people">
          {members.length > 0 && <span className="dept-wall-avatars" aria-hidden="true">{members.slice(0, 5).map((member) => <span key={member.id}>{initials(`${member.firstName} ${member.lastName}`)}</span>)}</span>}
          <span><Users size={15} aria-hidden="true" />{members.length} {members.length === 1 ? 'member' : 'members'}{detail?.leaderName ? ` · Led by ${detail.leaderName}` : ''}</span>
        </div>
      </div>
    </header>

    <section className="dept-wall-feed" aria-labelledby="dept-wall-title">
      <h2 id="dept-wall-title">Department wall</h2>
      <p className="dept-wall-note">Only members of this department can see these posts.</p>
      {access.canPost ? <form className="dept-wall-composer" onSubmit={(event) => { void share(event) }}>
        <label className="sr-only" htmlFor="dept-wall-post">Share with your department</label>
        <textarea id="dept-wall-post" rows={draft ? 3 : 2} maxLength={5000} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Share an update, rota change or encouragement with the team…" />
        <button className="btn btn-small" type="submit" disabled={!draft.trim() || busy === 'post'}><Send size={15} aria-hidden="true" />{busy === 'post' ? 'Posting…' : 'Post'}</button>
      </form> : <p className="dept-wall-note">You can read this wall. Only department members can post.</p>}

      {error ? <div className="dept-wall-empty" role="alert"><p>{error}</p><button className="btn btn-small" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></div>
        : !threads ? <p role="status">Loading posts…</p>
          : threads.length === 0 ? <div className="dept-wall-empty"><h3>No posts yet</h3><p>{access.canPost ? 'Start the conversation with your team.' : 'Posts from the team will appear here.'}</p></div>
            : <ol className="dept-wall-list">
              {threads.map((thread) => <WallThreadItem key={thread.id} department={department} thread={thread} canPost={access.canPost} busy={busy} onDelete={(post) => { void remove(post) }} onChange={(change) => updateThread(thread.id, change)} />)}
            </ol>}
      {threads && nextCursor && <button className="dept-wall-more" type="button" disabled={busy === 'more'} onClick={() => { void loadMore() }}>{busy === 'more' ? 'Loading…' : 'Load more posts'}</button>}
    </section>
  </div>
}

function PostBody({ post, busy, onDelete }: { post: WallPost; busy: string | null; onDelete: (post: WallPost) => void }) {
  return <>
    <span className="dept-wall-avatar" aria-hidden="true">{initials(post.author.name)}</span>
    <div className="dept-wall-post-main">
      <p className="dept-wall-byline"><strong>{post.author.name}</strong><time dateTime={post.createdAt}>{when(post.createdAt)}</time></p>
      <p className="dept-wall-content">{post.content}</p>
    </div>
    {post.canDelete && <button className="dept-wall-delete" type="button" aria-label={post.parentId ? 'Delete reply' : 'Delete post'} title={post.parentId ? 'Delete reply' : 'Delete post'} disabled={busy === post.id} onClick={() => onDelete(post)}><Trash2 size={15} aria-hidden="true" /></button>}
  </>
}

function WallThreadItem({ department, thread, canPost, busy, onDelete, onChange }: {
  department: string
  thread: WallThread
  canPost: boolean
  busy: string | null
  onDelete: (post: WallPost) => void
  onChange: (change: (thread: WallThread) => WallThread) => void
}) {
  const [replying, setReplying] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(false)
  const hidden = thread.replyCount - thread.replies.length

  async function send(event: FormEvent) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || sending) return
    setSending(true)
    try {
      const reply = await replyToWallPost(department, thread.id, content)
      onChange((current) => ({ ...current, replies: [...current.replies, reply], replyCount: current.replyCount + 1 }))
      setDraft('')
    } catch (failure) { toast.error(message(failure, 'Your reply could not be sent.')) } finally { setSending(false) }
  }

  async function more() {
    if (loading || !thread.repliesNextCursor) return
    setLoading(true)
    try {
      const page = await getWallReplies(department, thread.id, thread.repliesNextCursor)
      onChange((current) => ({ ...current, replies: [...current.replies, ...page.items.filter((item) => !current.replies.some((reply) => reply.id === item.id))], repliesNextCursor: page.nextCursor }))
    } catch (failure) { toast.error(message(failure, 'Replies could not be loaded.')) } finally { setLoading(false) }
  }

  return <li className="dept-wall-thread">
    <article className="dept-wall-post"><PostBody post={thread} busy={busy} onDelete={onDelete} /></article>
    {(thread.replies.length > 0 || hidden > 0) && <ul className="dept-wall-replies">
      {thread.replies.map((reply) => <li key={reply.id} className="dept-wall-post is-reply"><PostBody post={reply} busy={busy} onDelete={onDelete} /></li>)}
      {hidden > 0 && thread.repliesNextCursor && <li><button className="dept-wall-link" type="button" disabled={loading} onClick={() => { void more() }}>{loading ? 'Loading…' : `View ${hidden} more ${hidden === 1 ? 'reply' : 'replies'}`}</button></li>}
    </ul>}
    {canPost && (replying
      ? <form className="dept-wall-reply-form" onSubmit={(event) => { void send(event) }}>
        <label className="sr-only" htmlFor={`reply-${thread.id}`}>Reply to {thread.author.name}</label>
        <textarea id={`reply-${thread.id}`} rows={1} maxLength={5000} value={draft} autoFocus placeholder="Write a reply…" onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} />
        <button type="submit" aria-label="Send reply" disabled={!draft.trim() || sending}><Send size={15} aria-hidden="true" /></button>
      </form>
      : <button className="dept-wall-link dept-wall-reply-toggle" type="button" onClick={() => setReplying(true)}><MessageCircle size={15} aria-hidden="true" />Reply</button>)}
  </li>
}
