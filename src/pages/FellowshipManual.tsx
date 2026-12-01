import { useContext, useEffect, useState } from 'react'
import { Loading } from '../components/Loading'
import { toast } from 'sonner'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useBlocker, useBeforeUnload, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { deleteManualLesson, getManualLessons, saveManualLesson } from '../fellowships/api'
import type { ManualKind, ManualLesson, ManualLessonInput } from '../fellowships/api'
import { UnsavedChangesContext } from '../components/UnsavedChanges'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { useConfirmation } from '../components/Confirmation'
import { LessonQuiz } from '../components/LessonQuiz'
import { Modal } from '../components/Modal'
import { QuizEditorModal } from '../components/QuizEditorModal'
import { useQuizSummary } from '../sunday-school/useQuizSummary'
import type { QuizSummary } from '../sunday-school/quizApi'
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

function QuizBadge({ summary }: { summary: QuizSummary }) {
  return <span className={`manual-quiz-badge${summary.myBest ? ' is-done' : ''}`}>{summary.myBest ? `Quiz · best ${summary.myBest.score}/${summary.myBest.total}` : `Quiz · ${summary.questionCount} ${summary.questionCount === 1 ? 'question' : 'questions'}`}</span>
}

export function FellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const { lessons, loading, error, retry } = useManualLessons(kind)
  const manual = manuals[kind]
  const quizzes = useQuizSummary(kind === 'sunday-school')
  return <div className="fellowships manual-page page-top">
    <Link className="fellowship-back" to={manual.backPath}>← {manual.backLabel}</Link>
    <header className="manual-header"><h1>{manual.title}</h1><p>{manual.description}</p></header>
    {loading && <Loading>Loading the manual…</Loading>}
    {error && <ManualLoadError error={error} retry={retry} />}
    {!loading && !error && lessons.length === 0 && <p className="manual-empty">No lessons have been added to the manual yet.</p>}
    {!loading && !error && lessons.length > 0 && groupByYear(lessons).map((group) => <section className="manual-year" key={group.year}>
      <h2>{ministryYear(group.year)}</h2><p>September {group.year} – August {group.year + 1}</p>
      <div className="manual-lessons">
        {group.lessons.map((lesson) => <article className="manual-lesson-row" key={lesson.id}>
          <h3><Link to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}>{lesson.title}</Link></h3>
          {quizzes.get(lesson.id) && <QuizBadge summary={quizzes.get(lesson.id)!} />}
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
  const quizzes = useQuizSummary(kind === 'sunday-school')
  const quiz = lesson ? quizzes.get(lesson.id) : undefined
  return <article className="fellowships manual-page manual-reading page-top">
    <Link className="fellowship-back" to={manual.publicPath}>← All manual lessons</Link>
    {loading && <Loading>Loading the lesson…</Loading>}
    {error && <ManualLoadError error={error} retry={retry} />}
    {!loading && !error && !lesson && <p>This lesson could not be found.</p>}
    {!loading && !error && lesson && <>
      <h1>{lesson.title}</h1>
      <p className="manual-reading-year">{ministryYear(lesson.startYear)} · September {lesson.startYear} – August {lesson.startYear + 1}</p>
      <div className="manual-content">{lesson.content}</div>
      {quiz && <LessonQuiz lessonId={lesson.id} summary={quiz} />}
      {next && <div className="manual-next"><p>Continue learning</p><Link className="link" to={`${manual.publicPath}/${encodeURIComponent(next.id)}`}>{next.title} →</Link></div>}
    </>}
  </article>
}

function sortLessons(lessons: ManualLesson[]) {
  return [...lessons].sort((a, b) => b.startYear - a.startYear || a.position - b.position || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
}

const manualSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  content: z.string().trim().min(1, 'Enter the lesson content.').max(50000),
  startYear: z.string().refine((value) => value.trim() !== '' && Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 9998, 'Enter a whole year from 1 to 9998.'),
  position: z.string().refine((value) => value.trim() !== '' && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 2147483647, 'Enter a whole position from 0 to 2147483647.'),
})
type ManualForm = z.infer<typeof manualSchema>

export function AdminFellowshipManual({ kind = 'fellowship' }: { kind?: ManualKind }) {
  const confirm = useConfirmation()
  const { user, loading: authLoading, error: authError } = useAuth()
  const { lessons, setLessons, loading, error, retry } = useManualLessons(kind)
  const manual = manuals[kind]
  const [editing, setEditing] = useState<string | null>(null)
  const { register, handleSubmit, control, reset, setError: setFieldError, formState: { errors } } = useForm<ManualForm>({
    resolver: zodResolver(manualSchema), defaultValues: { title: '', content: '', position: '0', startYear: String(currentMinistryYear()) },
  })
  const [title, content, position, startYear] = useWatch({ control, name: ['title', 'content', 'position', 'startYear'] })
  const [formOpen, setFormOpen] = useState(false)
  const [initial, setInitial] = useState({ title: '', content: '', position: '0', startYear: String(currentMinistryYear()) })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [quizLesson, setQuizLesson] = useState<ManualLesson | null>(null)
  const [quizVersion, setQuizVersion] = useState(0)
  const quizzes = useQuizSummary(kind === 'sunday-school', quizVersion)
  const canManage = hasAdminScope(user, manual.scope)
  const dirty = formOpen && (title !== initial.title || content !== initial.content || position !== initial.position || startYear !== initial.startYear)
  const setHasUnsavedChanges = useContext(UnsavedChangesContext)
  const discardMessage = 'Discard your unsaved lesson changes?'
  useEffect(() => {
    setHasUnsavedChanges(dirty)
    return () => setHasUnsavedChanges(false)
  }, [dirty, setHasUnsavedChanges])
  const blocker = useBlocker(dirty)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    let active = true
    void confirm({ message: discardMessage, confirmLabel: 'Discard' }).then((confirmed) => {
      if (!active) return
      if (confirmed) blocker.proceed()
      else blocker.reset()
    })
    return () => { active = false }
  }, [blocker, confirm])
  useBeforeUnload((event) => {
    if (dirty) {
      event.preventDefault()
      event.returnValue = ''
    }
  })

  async function startEditing(lesson?: ManualLesson) {
    if (dirty && !await confirm({ message: discardMessage, confirmLabel: 'Discard' })) return
    const values = {
      title: lesson?.title ?? '',
      content: lesson?.content ?? '',
      startYear: String(lesson?.startYear ?? currentMinistryYear()),
      position: String(lesson?.position ?? (lessons.length ? Math.min(2147483647, Math.max(...lessons.map((item) => item.position)) + 1) : 0)),
    }
    setEditing(lesson?.id ?? null)
    reset(values)
    setInitial(values)
    setActionError(null)
    setFormOpen(true)
  }

  async function closeEditor() {
    if (busy) return
    if (!dirty || await confirm({ message: discardMessage, confirmLabel: 'Discard' })) setFormOpen(false)
  }

  async function submit(values: ManualForm) {
    if (busy) return
    const input: ManualLessonInput = { title: values.title.trim(), content: values.content.trim(), startYear: Number(values.startYear), position: Number(values.position) }
    setBusy(true)
    setActionError(null)
    try {
      const saved = await saveManualLesson(input, editing ?? undefined, kind)
      setLessons((current) => sortLessons([...current.filter((item) => item.id !== saved.id), saved]))
      setFormOpen(false)
      toast.success(editing ? 'Lesson updated.' : 'Lesson added.')
    } catch (failure) {
      const fields: (keyof ManualForm)[] = ['title', 'content', 'startYear', 'position']
      applyServerErrors(failure, fields, setFieldError)
      toast.error(formErrorMessage(failure, 'The lesson could not be saved.', fields))
    } finally {
      setBusy(false)
    }
  }

  async function remove(lesson: ManualLesson) {
    if (busy) return
    if (editing === lesson.id && dirty && !await confirm({ message: discardMessage, confirmLabel: 'Discard' })) return
    if (!await confirm({ message: `Delete “${lesson.title}” from the shared manual? Everyone will lose access to this lesson.`, confirmLabel: 'Delete lesson' })) return
    setBusy(true)
    setActionError(null)
    try {
      await deleteManualLesson(lesson.id, kind)
      setLessons((current) => current.filter((item) => item.id !== lesson.id))
      if (editing === lesson.id) setFormOpen(false)
      toast.success('Lesson deleted.')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The lesson could not be deleted.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="manual-admin">
    {quizLesson && <QuizEditorModal lessonId={quizLesson.id} lessonTitle={quizLesson.title} onClose={() => setQuizLesson(null)} onSaved={() => setQuizVersion((n) => n + 1)} />}
    <div className="manual-admin-heading"><div><h1>{manual.title}</h1><p>{manual.adminDescription}</p></div><Link className="link" to={manual.publicPath}>View public manual</Link></div>
    {authLoading && <Loading>Checking your access…</Loading>}
    {authError && <p className="fellowship-error" role="alert">{authError}</p>}
    {!authLoading && !authError && user && !canManage && <p className="manual-access">An administrator account with the {manual.scope} permission is required to manage lessons.</p>}
    {canManage && <>
      <button className="btn btn-small" type="button" disabled={busy} onClick={() => { void startEditing() }}>Add lesson</button>
      {formOpen && <Modal open size="large" title={editing ? 'Edit lesson' : 'Add lesson'} onClose={() => { void closeEditor() }}><form className="fellowship-form manual-editor" onSubmit={handleSubmit(submit)} noValidate>
        <label>Title<input {...register('title')} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'manual-title-error' : undefined} maxLength={200} required /><FormError id="manual-title-error" message={errors.title?.message} /></label>
        <label>Lesson content<textarea {...register('content')} aria-invalid={Boolean(errors.content)} aria-describedby={errors.content ? 'manual-content-error' : undefined} rows={12} maxLength={50000} required /><FormError id="manual-content-error" message={errors.content?.message} /></label>
        <label>Ministry year start <span className="fellowship-field-hint">The year starts in September and ends in August of the following year.</span><input {...register('startYear')} aria-invalid={Boolean(errors.startYear)} aria-describedby={errors.startYear ? 'manual-year-error' : undefined} type="number" min="1" max="9998" step="1" required /><FormError id="manual-year-error" message={errors.startYear?.message} /></label>
        <label>Position <span className="fellowship-field-hint">Lessons are shown in ascending order.</span><input {...register('position')} aria-invalid={Boolean(errors.position)} aria-describedby={errors.position ? 'manual-position-error' : undefined} type="number" min="0" max="2147483647" step="1" required /><FormError id="manual-position-error" message={errors.position?.message} /></label>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save lesson'}</button>
      </form></Modal>}
      {actionError && <p className="fellowship-error manual-feedback" role="alert">{actionError}</p>}
      {loading && <Loading className="manual-feedback">Loading lessons…</Loading>}
      {error && <ManualLoadError error={error} retry={retry} />}
      {!loading && !error && lessons.length === 0 && <p className="manual-feedback">No lessons have been added yet.</p>}
      {!loading && !error && lessons.length > 0 && groupByYear(lessons).map((group) => <section className="manual-year" key={group.year}>
        <h2>{ministryYear(group.year)}</h2><p>September {group.year} – August {group.year + 1}</p>
        <div className="manual-lessons">
          {group.lessons.map((lesson) => <article className="manual-lesson-row" key={lesson.id}>
            <div><h3>{lesson.title}</h3><p>Position {lesson.position}</p></div>
            <div className="manual-admin-actions"><Link className="link" to={`${manual.publicPath}/${encodeURIComponent(lesson.id)}`}>View</Link>{kind === 'sunday-school' && <button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={() => setQuizLesson(lesson)}>{quizzes.get(lesson.id) ? `Quiz · ${quizzes.get(lesson.id)!.questionCount}` : 'Add quiz'}</button>}<button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={() => startEditing(lesson)}>Edit</button><button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={() => remove(lesson)}>Delete</button></div>
          </article>)}
        </div>
      </section>)}
    </>}
  </div>
}
