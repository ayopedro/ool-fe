import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useParams } from 'react-router-dom'
import { usePortalPath } from '../hooks/usePortalPath'
import { ApiError } from '../auth/api'
import { hasAdminScope } from '../auth/permissions'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { useAuth } from '../auth/useAuth'
import { FormError } from '../components/FormError'
import {
  getFeedback,
  getRecognition,
  getRecognitionGroups,
  getRecognitions,
  searchRecognitionRecipients,
  submitFeedback,
  submitRecognition,
} from '../recognition-feedback/api'
import type { FeedbackPage, Recognition, RecognitionGroup, RecognitionPage, RecognitionRecipient } from '../recognition-feedback/api'
import './RecognitionFeedback.css'

const message = (failure: unknown, fallback: string) => failure instanceof Error ? failure.message : fallback

const recognitionFormSchema = z.object({
  content: z.string().trim().min(1, 'Enter a recognition message.').max(5000, 'Use 5,000 characters or fewer.'),
  attribution: z.enum(['anonymous', 'named']),
  authorName: z.string().trim().max(120, 'Use 120 characters or fewer.'),
  recipientType: z.enum(['MEMBER', 'GROUP']),
  recipientId: z.string().min(1, 'Choose a person or group.'),
}).superRefine((values, context) => {
  if (values.attribution === 'named' && !values.authorName) {
    context.addIssue({ code: 'custom', path: ['authorName'], message: 'Enter the name to display.' })
  }
})
type RecognitionForm = z.infer<typeof recognitionFormSchema>

const feedbackFormSchema = z.object({
  content: z.string().trim().min(1, 'Enter your feedback.').max(5000, 'Use 5,000 characters or fewer.'),
  attribution: z.enum(['anonymous', 'named']),
  authorName: z.string().trim().max(120, 'Use 120 characters or fewer.'),
}).superRefine((values, context) => {
  if (values.attribution === 'named' && !values.authorName) {
    context.addIssue({ code: 'custom', path: ['authorName'], message: 'Enter the name to display.' })
  }
})
type FeedbackForm = z.infer<typeof feedbackFormSchema>

function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

export function RecognitionFeedback() {
  const [recognitions, setRecognitions] = useState<RecognitionPage | null>(null)
  const [groups, setGroups] = useState<RecognitionGroup[] | null>(null)
  const [feedError, setFeedError] = useState<string | null>(null)
  const [groupsError, setGroupsError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getRecognitions(0, controller.signal).then((page) => {
      if (!controller.signal.aborted) setRecognitions(page)
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setFeedError(message(failure, 'Recognitions could not be loaded.'))
    })
    getRecognitionGroups(controller.signal).then((result) => {
      if (!controller.signal.aborted) setGroups(result)
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setGroupsError(message(failure, 'Groups could not be loaded.'))
    })
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setRecognitions(null)
    setGroups(null)
    setFeedError(null)
    setGroupsError(null)
    setAttempt((value) => value + 1)
  }

  function addRecognition(item: Recognition) {
    setRecognitions((current) => current && ({
      ...current,
      items: [item, ...current.items.filter((entry) => entry.id !== item.id)].slice(0, 20),
    }))
  }

  return <div className="recognition-feedback">
    <header className="church-page-hero">
      <h1>Recognition &amp; feedback</h1>
      <p>Celebrate someone in our community or share feedback with the church team.</p>
    </header>
    <section className="section recognition-feedback-forms" aria-label="Recognition and feedback forms">
      <RecognitionForm groups={groups} groupsError={groupsError} onSubmitted={addRecognition} onRetryGroups={retry} />
      <FeedbackForm />
    </section>
    <section className="section recognition-feed" aria-labelledby="recognition-feed-heading">
      <h2 id="recognition-feed-heading">Community recognition</h2>
      <p>Recognitions are public. Names are self-declared and are not verified.</p>
      {feedError ? <div role="alert">
        <p>Recognitions could not be loaded. {feedError}</p>
        <button className="recognition-text-button" type="button" onClick={retry}>Try again</button>
      </div> : !recognitions ? <p role="status">Loading recognitions…</p>
        : recognitions.items.length === 0 ? <p>No recognitions have been shared yet.</p>
          : <ul className="recognition-list">{recognitions.items.map((item) => <RecognitionItem item={item} key={item.id} />)}</ul>}
      {recognitions?.nextOffset !== null && recognitions?.nextOffset !== undefined && <RecognitionPagination
        offset={recognitions.nextOffset}
        onLoaded={(page) => setRecognitions((current) => current && ({
          ...page,
          items: [...current.items, ...page.items.filter((entry) => !current.items.some((existing) => existing.id === entry.id))],
        }))}
      />}
    </section>
  </div>
}

function RecognitionForm({ groups, groupsError, onSubmitted, onRetryGroups }: {
  groups: RecognitionGroup[] | null
  groupsError: string | null
  onSubmitted: (item: Recognition) => void
  onRetryGroups: () => void
}) {
  const { register, handleSubmit, reset, setValue, setError: setFieldError, control, formState: { errors, isSubmitting } } = useForm<RecognitionForm>({
    resolver: zodResolver(recognitionFormSchema),
    defaultValues: { content: '', attribution: 'anonymous', authorName: '', recipientType: 'MEMBER', recipientId: '' },
  })
  const recipientType = useWatch({ control, name: 'recipientType' })
  const attribution = useWatch({ control, name: 'attribution' })
  const recipientId = useWatch({ control, name: 'recipientId' })
  const [query, setQuery] = useState('')
  const [recipients, setRecipients] = useState<RecognitionRecipient[]>([])
  const [recipientOffset, setRecipientOffset] = useState<number | null>(null)
  const [searchedQuery, setSearchedQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const searchVersion = useRef(0)

  async function search(offset = 0) {
    const version = ++searchVersion.current
    setSearchedQuery(query.trim())
    setSearching(true)
    setSearchError(null)
    try {
      const page = await searchRecognitionRecipients(query, offset)
      if (searchVersion.current === version) {
        setRecipients((current) => offset ? [...current, ...page.items] : page.items)
        setRecipientOffset(page.nextOffset)
      }
    } catch (failure) {
      if (searchVersion.current === version) setSearchError(message(failure, 'People could not be searched.'))
    } finally {
      if (searchVersion.current === version) setSearching(false)
    }
  }

  async function submit(values: RecognitionForm) {
    setError(null)
    setSubmitted(false)
    try {
      const item = await submitRecognition(values.attribution === 'anonymous'
        ? { content: values.content, anonymous: true, recipientType: values.recipientType, recipientId: values.recipientId }
        : { content: values.content, anonymous: false, authorName: values.authorName, recipientType: values.recipientType, recipientId: values.recipientId })
      onSubmitted(item)
      reset()
      setQuery('')
      setRecipients([])
      setRecipientOffset(null)
      setSubmitted(true)
    } catch (failure) {
      applyServerErrors(failure, ['content', 'authorName', 'recipientId'], setFieldError)
      setError(formErrorMessage(failure, 'Your recognition could not be submitted.', ['content', 'authorName', 'recipientId']))
    }
  }

  return <form className="recognition-form recognition-panel" onSubmit={handleSubmit(submit)} noValidate>
    <div>
      <h2>Recognize someone</h2>
      <p>Share a public message for a registered person or group.</p>
    </div>
    {submitted && <p className="recognition-success" role="status">Your recognition has been shared publicly.</p>}
    <label htmlFor="recognition-recipient-type">Recognize a</label>
    <select id="recognition-recipient-type" {...register('recipientType', {
      onChange: () => {
        setValue('recipientId', '', { shouldValidate: true })
        setQuery('')
        setRecipients([])
        setRecipientOffset(null)
        setSearchedQuery('')
        setSearchError(null)
      },
    })}>
      <option value="MEMBER">Person</option>
      <option value="GROUP">Group</option>
    </select>
    {recipientType === 'MEMBER' ? <div className="recognition-recipient-search">
      <label htmlFor="recognition-recipient-search">Find a registered person</label>
      <div className="recognition-search-row">
        <input id="recognition-recipient-search" type="search" value={query} maxLength={100} onChange={(event) => {
          searchVersion.current += 1
          setSearching(false)
          setQuery(event.target.value)
          setRecipients([])
          setRecipientOffset(null)
          setSearchedQuery('')
          setSearchError(null)
          setValue('recipientId', '', { shouldValidate: true })
        }} placeholder="Search by name" />
        <button className="btn btn-small" type="button" disabled={searching || query.trim().length < 2} onClick={() => search()}>{searching ? 'Searching…' : 'Search'}</button>
      </div>
      <p className="recognition-hint">Enter at least two characters. Only active, verified registered members appear.</p>
      {searchError && <p role="alert" className="recognition-error">{searchError}</p>}
      {recipients.length > 0 && <fieldset className="recognition-recipient-selection" aria-invalid={Boolean(errors.recipientId)} aria-describedby={errors.recipientId ? 'recognition-recipient-error' : undefined}>
        <legend className="sr-only">Choose a registered person</legend>
        <ul className="recognition-recipient-results">
        {recipients.map((recipient) => {
          const name = `${recipient.firstName} ${recipient.lastName}`.trim()
          return <li key={recipient.id}><label><input type="radio" name="recognition-recipient" value={recipient.id} checked={recipient.id === recipientId} onChange={() => setValue('recipientId', recipient.id, { shouldValidate: true })} />{name}</label></li>
        })}
        </ul>
      </fieldset>}
      {recipients.length === 0 && !searching && searchedQuery === query.trim() && searchedQuery.length >= 2 && !searchError && <p>No registered people found. Try another name.</p>}
      {recipientOffset !== null && <button className="recognition-text-button" type="button" disabled={searching} onClick={() => search(recipientOffset)}>{searching ? 'Loading…' : 'More people'}</button>}
    </div> : <div>
      <label htmlFor="recognition-group">Choose a group</label>
      {groupsError ? <p role="alert" className="recognition-error">{groupsError} <button className="recognition-text-button" type="button" onClick={onRetryGroups}>Try again</button></p>
        : !groups ? <p role="status">Loading groups…</p>
          : groups.length === 0 ? <p>No groups are available to recognize yet.</p>
            : <select id="recognition-group" value={recipientId} aria-invalid={Boolean(errors.recipientId)} aria-describedby={errors.recipientId ? 'recognition-recipient-error' : undefined} onChange={(event) => setValue('recipientId', event.target.value, { shouldValidate: true })}>
              <option value="">Select a group</option>
              {groups.map((group) => <option value={group.id} key={group.id}>{group.name}</option>)}
            </select>}
    </div>}
    <FormError id="recognition-recipient-error" message={errors.recipientId?.message} />
    <label htmlFor="recognition-content">Recognition message</label>
    <textarea id="recognition-content" rows={5} maxLength={5000} {...register('content')} aria-invalid={Boolean(errors.content)} aria-describedby={`recognition-content-help${errors.content ? ' recognition-content-error' : ''}`} />
    <p className="recognition-hint" id="recognition-content-help">Up to 5,000 characters. Your message will be public.</p>
    <FormError id="recognition-content-error" message={errors.content?.message} />
    <fieldset className="recognition-attribution">
      <legend>How should your name appear?</legend>
      <p className="recognition-hint" id="recognition-author-name-help">A named display is self-declared and will not be verified against an account.</p>
      <label><input type="radio" value="anonymous" {...register('attribution')} /> Share anonymously</label>
      <label><input type="radio" value="named" {...register('attribution')} /> Use a name</label>
      {attribution === 'named' && <>
        <label htmlFor="recognition-author-name">Name to display</label>
        <input id="recognition-author-name" maxLength={120} {...register('authorName')} aria-invalid={Boolean(errors.authorName)} aria-describedby={errors.authorName ? 'recognition-author-name-error' : 'recognition-author-name-help'} />
        <FormError id="recognition-author-name-error" message={errors.authorName?.message} />
      </>}
      {attribution === 'anonymous' && <p className="recognition-hint">Your name and account identity are not stored. Your message could still identify you or someone else.</p>}
    </fieldset>
    {error && <p className="recognition-error" role="alert">{error}</p>}
    <button className="btn" type="submit" disabled={isSubmitting || (recipientType === 'GROUP' && !groups)}>{isSubmitting ? 'Sharing…' : 'Share recognition'}</button>
  </form>
}

function FeedbackForm() {
  const { register, handleSubmit, reset, setError: setFieldError, control, formState: { errors, isSubmitting } } = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackFormSchema), defaultValues: { content: '', attribution: 'anonymous', authorName: '' },
  })
  const attribution = useWatch({ control, name: 'attribution' })
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  async function submit(values: FeedbackForm) {
    setError(null)
    setSubmitted(false)
    try {
      await submitFeedback(values.attribution === 'anonymous'
        ? { content: values.content, anonymous: true }
        : { content: values.content, anonymous: false, authorName: values.authorName })
      reset()
      setSubmitted(true)
    } catch (failure) {
      applyServerErrors(failure, ['content', 'authorName'], setFieldError)
      setError(formErrorMessage(failure, 'Your feedback could not be submitted.', ['content', 'authorName']))
    }
  }

  return <form className="feedback-form recognition-panel" onSubmit={handleSubmit(submit)} noValidate>
    <div>
      <h2>Share private feedback</h2>
      <p>Send a message to the church team. Feedback is available only to authorized staff.</p>
    </div>
    {submitted && <p className="recognition-success" role="status">Your feedback was sent privately to the church team.</p>}
    <label htmlFor="feedback-content">Your feedback</label>
    <textarea id="feedback-content" rows={5} maxLength={5000} {...register('content')} aria-invalid={Boolean(errors.content)} aria-describedby={`feedback-content-help${errors.content ? ' feedback-content-error' : ''}`} />
    <p className="recognition-hint" id="feedback-content-help">Up to 5,000 characters. This will not appear in the public recognition feed.</p>
    <FormError id="feedback-content-error" message={errors.content?.message} />
    <fieldset className="recognition-attribution">
      <legend>How should your name appear?</legend>
      <p className="recognition-hint" id="feedback-author-name-help">A named display is self-declared and will not be verified against an account.</p>
      <label><input type="radio" value="anonymous" {...register('attribution')} /> Share anonymously</label>
      <label><input type="radio" value="named" {...register('attribution')} /> Use a name</label>
      {attribution === 'named' && <>
        <label htmlFor="feedback-author-name">Name to display</label>
        <input id="feedback-author-name" maxLength={120} {...register('authorName')} aria-invalid={Boolean(errors.authorName)} aria-describedby={errors.authorName ? 'feedback-author-name-error' : 'feedback-author-name-help'} />
        <FormError id="feedback-author-name-error" message={errors.authorName?.message} />
      </>}
      {attribution === 'anonymous' && <p className="recognition-hint">Your name and account identity are not stored. Your message could still identify you or someone else.</p>}
    </fieldset>
    {error && <p className="recognition-error" role="alert">{error}</p>}
    <button className="btn" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send private feedback'}</button>
  </form>
}

function RecognitionItem({ item }: { item: Recognition }) {
  const recipientLabel = item.recipient.type === 'GROUP' ? 'the group' : 'a community member'
  return <li id={`recognition-${item.id}`}>
    <p className="recognition-recipient">For {item.recipient.name} <span>· {recipientLabel}</span></p>
    <p className="recognition-content">{item.content}</p>
    <div className="recognition-meta">
      <span>{item.authorName ? `Shared by ${item.authorName} (self-declared)` : 'Shared anonymously'}</span>
      <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
    </div>
  </li>
}

function RecognitionPagination({ offset, onLoaded }: { offset: number; onLoaded: (page: RecognitionPage) => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function loadMore() {
    setLoading(true)
    setError(null)
    try {
      onLoaded(await getRecognitions(offset))
    } catch (failure) {
      setError(message(failure, 'More recognitions could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }

  return <div className="recognition-pagination">
    {error && <p className="recognition-error" role="alert">{error}</p>}
    <button className="btn btn-ghost btn-small" type="button" disabled={loading} onClick={loadMore}>{loading ? 'Loading…' : 'Load more recognitions'}</button>
  </div>
}

export function RecognitionDetail() {
  const portalPath = usePortalPath()
  const { id = '' } = useParams()
  const [recognition, setRecognition] = useState<Recognition | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setRecognition(null)
    setError(null)
    getRecognition(id, controller.signal).then((item) => {
      if (!controller.signal.aborted) setRecognition(item)
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setError(message(failure, 'This recognition could not be loaded.'))
    })
    return () => controller.abort()
  }, [id, attempt])

  return <div className="section recognition-detail">
    <Link className="link" to={portalPath('/recognition-feedback')}>All recognitions</Link>
    <h1>Community recognition</h1>
    {error ? <p className="recognition-error" role="alert">This recognition could not be loaded. {error} <button className="recognition-text-button" type="button" onClick={() => { setError(null); setAttempt((value) => value + 1) }}>Try again</button></p>
      : !recognition ? <p role="status">Loading recognition…</p>
        : <ul className="recognition-list"><RecognitionItem item={recognition} /></ul>}
  </div>
}

export function FeedbackStaff() {
  const { user, loading: authLoading, error: authError } = useAuth()
  const canRead = hasAdminScope(user, 'feedback:read')
  return <div className="feedback-staff">
    <h1>Private feedback</h1>
    <p>These messages are visible only to authorized staff. A name is shown only when the submitter chose to provide one.</p>
    {authLoading ? <p role="status">Checking your access…</p>
      : authError ? <p className="recognition-error" role="alert">{authError}</p>
        : !canRead ? <p role="alert" className="recognition-error">You do not have permission to view private feedback.</p>
          : <FeedbackList key={user?.id ?? 'staff'} />}
  </div>
}

function FeedbackList() {
  const { request } = useAuth()
  const [page, setPage] = useState<FeedbackPage | null>(null)
  const [offset, setOffset] = useState(0)
  const [history, setHistory] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getFeedback(request, offset).then((result) => {
      if (active) setPage(result)
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof ApiError && failure.status === 403
        ? 'You do not have permission to view private feedback.'
        : message(failure, 'Private feedback could not be loaded.'))
    })
    return () => { active = false }
  }, [request, offset, attempt])

  function navigate(next: number, previous: number[]) {
    setPage(null)
    setError(null)
    setHistory(previous)
    setOffset(next)
  }

  return <section className="feedback-list" aria-labelledby="feedback-inbox-heading">
    <h2 id="feedback-inbox-heading">Feedback inbox</h2>
    {error ? <div role="alert">
      <p className="recognition-error">{error}</p>
      <button className="recognition-text-button" type="button" onClick={() => { setError(null); setPage(null); setAttempt((value) => value + 1) }}>Try again</button>
    </div> : !page ? <p role="status">Loading private feedback…</p>
      : page.items.length === 0 ? <p>No feedback has been shared yet.</p>
        : <ul>{page.items.map((item) => <li key={item.id}>
          <div className="feedback-item-meta"><strong>{item.authorName ?? 'Anonymous'}</strong><time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time></div>
          <p>{item.content}</p>
        </li>)}</ul>}
    {page && <div className="feedback-pagination">
      {history.length > 0 && <button className="btn btn-ghost btn-small" type="button" onClick={() => navigate(history[history.length - 1], history.slice(0, -1))}>Previous</button>}
      {page.nextOffset !== null && <button className="btn btn-ghost btn-small" type="button" onClick={() => navigate(page.nextOffset!, [...history, offset])}>Next</button>}
    </div>}
  </section>
}
