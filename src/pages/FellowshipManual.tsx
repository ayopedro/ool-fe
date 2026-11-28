import { useContext, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, unstable_usePrompt, useBeforeUnload, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { deleteManualLesson, getManualLessons, saveManualLesson } from '../fellowships/api'
import type { ManualKind, ManualLesson, ManualLessonInput } from '../fellowships/api'
import { UnsavedChangesContext } from '../components/UnsavedChanges'
import './Fellowships.css'

const manuals = {
  fellowship: {
    title: 'House fellowship manual',
    description: 'Lessons shared by all house fellowships, grouped by the September–August ministry year.',
    adminDescription: 'Manage the shared lessons for every house fellowship.',
    publicPath: '/fellowship-manual',
    backPath: '/fellowships',
    backLabel: 'House fellowships',
    scope: 'manuals:manage',
  },
  'sunday-school': {
    title: 'Sunday school manual',
    description: 'Sunday school lessons grouped by the September–August ministry year.',
    adminDescription: 'Manage the shared Sunday school lessons.',
    publicPath: '/sunday-school/manual',
    backPath: '/resources',
    backLabel: 'Resources',
    scope: 'manuals:manage',
  },
} as const

function ministryYear(startYear: number) {
  return `${startYear}/${startYear + 1}`
}

function currentMinistryYear() {
  const date = new Date()
  return date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1
}

function groupByYear(lessons: ManualLesson[]) {
  const years = [...new Set(lessons.map((lesson) => lesson.startYear))].sort((a, b) => b - a)
  return years.map((year) => ({ year, lessons: lessons.filter((lesson) => lesson.startYear === year) }))
}

function useManualLessons(kind: ManualKind) {
  const [lessons, setLessons] = useState<ManualLesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    getManualLessons(kind).then((items) => {
      if (active) setLessons(items)
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'The manual could not be loaded.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [attempt, kind])

  return { lessons, setLessons, loading, error, retry: () => setAttempt((value) => value + 1) }
}

function ManualLoadError({ error, retry }: { error: string; retry: () => void }) {
  return <div className="fellowship-message fellowship-message-error" role="alert"><p>{error}</p><button className="btn btn-small" type="button" onClick={retry}>Try again</button></div>
}

export function FellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { lessons, loading, error, retry } = useManualLessons(kind)
  const manual = manuals[kind]
  return <div className="fellowships manual-page page-top">
    <Link className="fellowship-back" to={manual.backPath}>← {manual.backLabel}</Link>
    <header className="manual-header"><h1>{manual.title}</h1><p>{manual.description}</p></header>
    {loading && <p role="status">Loading the manual…</p>}
    {error && <ManualLoadError error={error} retry={retry} />}
    {!loading && !error && lessons.length === 0 && <p className="manual-empty">No lessons have been added to the manual yet.</p>}
    {!loading && !error && lessons.length > 0 && groupByYear(lessons).map((group) => <section className="manual-year" key={group.year}>
      <h2>{ministryYear(group.year)}</h2><p>September {group.year} – August {group.year + 1}</p>
      <div className="manual-lessons">
        {group.lessons.map((lesson) => <article className="manual-lesson-row" key={lesson.id}>
          <h3><Link to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}>{lesson.title}</Link></h3>
          <Link className="link" to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}>Read lesson →</Link>
        </article>)}
      </div>
    </section>)}
  </div>
}

export function FellowshipManualLesson({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { lessonId } = useParams()
  const { lessons, loading, error, retry } = useManualLessons(kind)
  const manual = manuals[kind]
  const lesson = lessons.find((item) => item.id === lessonId)
  const yearLessons = lessons.filter((item) => item.startYear === lesson?.startYear)
  const index = yearLessons.findIndex((item) => item.id === lessonId)
  const next = index >= 0 ? yearLessons[index + 1] : undefined
  return <article className="fellowships manual-page manual-reading page-top">
    <Link className="fellowship-back" to={manual.publicPath}>← All manual lessons</Link>
    {loading && <p role="status">Loading the lesson…</p>}
    {error && <ManualLoadError error={error} retry={retry} />}
    {!loading && !error && !lesson && <p>This lesson could not be found.</p>}
    {!loading && !error && lesson && <>
      <h1>{lesson.title}</h1>
      <p className="manual-reading-year">{ministryYear(lesson.startYear)} · September {lesson.startYear} – August {lesson.startYear + 1}</p>
      <div className="manual-content">{lesson.content}</div>
      {next && <div className="manual-next"><p>Continue learning</p><Link className="link" to={`${manual.publicPath}/${encodeURIComponent(next.id)}`}>{next.title} →</Link></div>}
    </>}
  </article>
}

function sortLessons(lessons: ManualLesson[]) {
  return [...lessons].sort((a, b) => b.startYear - a.startYear || a.position - b.position || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
}

export function AdminFellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { user, loading: authLoading, error: authError } = useAuth()
  const { lessons, setLessons, loading, error, retry } = useManualLessons(kind)
  const manual = manuals[kind]
  const [editing, setEditing] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [position, setPosition] = useState('0')
  const [startYear, setYearStart] = useState(String(currentMinistryYear()))
  const [formOpen, setFormOpen] = useState(false)
  const [initial, setInitial] = useState({ title: '', content: '', position: '0', startYear: String(currentMinistryYear()) })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const canManage = user?.role === 'admin' && user.scopes.includes(manual.scope)
  const dirty = formOpen && (title !== initial.title || content !== initial.content || position !== initial.position || startYear !== initial.startYear)
  const setHasUnsavedChanges = useContext(UnsavedChangesContext)
  const discardMessage = 'Discard your unsaved lesson changes?'
  useEffect(() => {
    setHasUnsavedChanges(dirty)
    return () => setHasUnsavedChanges(false)
  }, [dirty, setHasUnsavedChanges])
  unstable_usePrompt({ when: dirty, message: discardMessage })
  useBeforeUnload((event) => {
    if (dirty) {
      event.preventDefault()
      event.returnValue = ''
    }
  })

  function startEditing(lesson?: ManualLesson) {
    if (dirty && !window.confirm(discardMessage)) return
    const values = {
      title: lesson?.title ?? '',
      content: lesson?.content ?? '',
      startYear: String(lesson?.startYear ?? currentMinistryYear()),
      position: String(lesson?.position ?? (lessons.length ? Math.min(2147483647, Math.max(...lessons.map((item) => item.position)) + 1) : 0)),
    }
    setEditing(lesson?.id ?? null)
    setTitle(values.title)
    setContent(values.content)
    setYearStart(values.startYear)
    setPosition(values.position)
    setInitial(values)
    setActionError(null)
    setMessage(null)
    setFormOpen(true)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()
    const order = Number(position)
    const year = Number(startYear)
    if (!trimmedTitle || !trimmedContent || position.trim() === '' || startYear.trim() === '' || !Number.isInteger(order) || order < 0 || order > 2147483647 || !Number.isInteger(year) || year < 1 || year > 9998) {
      setActionError('Enter a title, lesson content, a start year from 1 to 9998 and a whole-number position from 0 to 2147483647.')
      return
    }
    const input: ManualLessonInput = { title: trimmedTitle, content: trimmedContent, startYear: year, position: order }
    setBusy(true)
    setActionError(null)
    setMessage(null)
    try {
      const saved = await saveManualLesson(input, editing ?? undefined, kind)
      setLessons((current) => sortLessons([...current.filter((item) => item.id !== saved.id), saved]))
      setFormOpen(false)
      setMessage(editing ? 'Lesson updated.' : 'Lesson added.')
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : 'The lesson could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(lesson: ManualLesson) {
    if (editing === lesson.id && dirty && !window.confirm(discardMessage)) return
    if (busy || !window.confirm(`Delete “${lesson.title}” from the shared manual? Everyone will lose access to this lesson.`)) return
    setBusy(true)
    setActionError(null)
    setMessage(null)
    try {
      await deleteManualLesson(lesson.id, kind)
      setLessons((current) => current.filter((item) => item.id !== lesson.id))
      if (editing === lesson.id) setFormOpen(false)
      setMessage('Lesson deleted.')
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : 'The lesson could not be deleted.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="manual-admin">
    <div className="manual-admin-heading"><div><h1>{manual.title}</h1><p>{manual.adminDescription}</p></div><Link className="link" to={manual.publicPath}>View public manual</Link></div>
    {authLoading && <p role="status">Checking your access…</p>}
    {authError && <p className="fellowship-error" role="alert">{authError}</p>}
    {!authLoading && !authError && user && !canManage && <p className="manual-access">An administrator account with the {manual.scope} permission is required to manage lessons.</p>}
    {canManage && <>
      <button className="btn btn-small" type="button" disabled={busy} onClick={() => {
        if (!formOpen) startEditing()
        else if (!dirty || window.confirm(discardMessage)) setFormOpen(false)
      }}>{formOpen ? 'Close editor' : 'Add lesson'}</button>
      {formOpen && <form className="fellowship-form manual-editor" onSubmit={submit}>
        <h2>{editing ? 'Edit lesson' : 'Add lesson'}</h2>
        <label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} required /></label>
        <label>Lesson content<textarea value={content} onChange={(event) => setContent(event.target.value)} rows={12} maxLength={50000} required /></label>
        <label>Ministry year start <span className="fellowship-field-hint">The year starts in September and ends in August of the following year.</span><input type="number" min="1" max="9998" step="1" value={startYear} onChange={(event) => setYearStart(event.target.value)} required /></label>
        <label>Position <span className="fellowship-field-hint">Lessons are shown in ascending order.</span><input type="number" min="0" max="2147483647" step="1" value={position} onChange={(event) => setPosition(event.target.value)} required /></label>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save lesson'}</button>
      </form>}
      {actionError && <p className="fellowship-error manual-feedback" role="alert">{actionError}</p>}
      {message && <p className="fellowship-success manual-feedback" role="status">{message}</p>}
      {loading && <p className="manual-feedback" role="status">Loading lessons…</p>}
      {error && <ManualLoadError error={error} retry={retry} />}
      {!loading && !error && lessons.length === 0 && <p className="manual-feedback">No lessons have been added yet.</p>}
      {!loading && !error && lessons.length > 0 && groupByYear(lessons).map((group) => <section className="manual-year" key={group.year}>
        <h2>{ministryYear(group.year)}</h2><p>September {group.year} – August {group.year + 1}</p>
        <div className="manual-lessons">
          {group.lessons.map((lesson) => <article className="manual-lesson-row" key={lesson.id}>
            <div><h3>{lesson.title}</h3><p>Position {lesson.position}</p></div>
            <div className="manual-admin-actions"><Link className="link" to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}>View</Link><button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={() => startEditing(lesson)}>Edit</button><button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={() => remove(lesson)}>Delete</button></div>
          </article>)}
        </div>
      </section>)}
    </>}
  </div>
}
