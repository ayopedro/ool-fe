import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import { sendNewsletter, subscribe, updateSubscription } from '../newsletter/api'
import './Newsletter.css'

function messageFor(failure: unknown) {
  return failure instanceof Error ? failure.message : 'Something went wrong. Please try again.'
}

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await subscribe(email.trim())
      setSubmitted(true)
    } catch (failure) {
      setError(messageFor(failure))
    } finally {
      setBusy(false)
    }
  }

  return <div className="newsletter-page page-top">
    <Link className="link" to="/">← Home</Link>
    <h1>Stay in touch</h1>
    <p className="newsletter-intro">Receive news and updates from Oasis of Life. You don’t need an account to subscribe.</p>
    {submitted ? <div className="newsletter-result" role="status">
      <h2>Check your inbox</h2>
      <p>If your address is eligible, we’ll send a confirmation email. Follow its link to complete your subscription.</p>
      <button className="newsletter-text-button" type="button" onClick={() => { setSubmitted(false); setEmail('') }}>Use another email address</button>
    </div> : <form className="newsletter-form" onSubmit={submit}>
      <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={320} required /></label>
      <p>We’ll ask you to confirm by email. You can unsubscribe using the link in any newsletter.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Subscribe'}</button>
    </form>}
  </div>
}

export function NewsletterTokenAction({ action }: { action: 'confirm' | 'unsubscribe' }) {
  const [token, setToken] = useState(() => new URLSearchParams(window.location.search).get('token'))
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const confirm = action === 'confirm'

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('token')) {
      url.searchParams.delete('token')
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
    }
  }, [])

  async function submit() {
    if (!token || busy) return
    setBusy(true)
    setError(null)
    try {
      await updateSubscription(action, token)
      setToken(null)
      setDone(true)
    } catch (failure) {
      setError(failure instanceof ApiError && failure.status === 400
        ? 'This link is invalid or has expired. Please use a recent email or subscribe again.'
        : messageFor(failure))
    } finally {
      setBusy(false)
    }
  }

  return <div className="newsletter-page page-top">
    <Link className="link" to="/newsletter">← Newsletter</Link>
    <h1>{confirm ? 'Confirm your subscription' : 'Unsubscribe from the newsletter'}</h1>
    {done ? <p className="newsletter-intro" role="status">{confirm ? 'Your subscription is confirmed. Thank you for joining us.' : 'You have been unsubscribed from the newsletter.'}</p>
      : token ? <>
        <p className="newsletter-intro">{confirm ? 'Choose confirm to receive the Oasis of Life newsletter.' : 'Choose unsubscribe to stop receiving the Oasis of Life newsletter.'}</p>
        {error && <p className="error newsletter-feedback" role="alert">{error}</p>}
        <button className="btn newsletter-action" type="button" onClick={submit} disabled={busy}>{busy ? 'Please wait…' : confirm ? 'Confirm subscription' : 'Unsubscribe'}</button>
      </> : <p className="newsletter-intro" role="alert">This link is missing its token. Open the link in your email, or <Link className="link" to="/newsletter">subscribe again</Link>.</p>}
  </div>
}

export function AdminNewsletter() {
  const { user, loading, error: authError } = useAuth()
  const [subject, setSubject] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ sent: number; failed: number } | null>(null)
  const canSend = user?.role === 'admin' && user.scopes.includes('newsletter:send')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (!subject.trim() || !text.trim()) {
      setError('Enter a subject and message before sending.')
      return
    }
    if (!window.confirm('Send this newsletter to all confirmed subscribers?')) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const response = await sendNewsletter(subject.trim(), text.trim())
      setResult(response)
      setSubject('')
      setText('')
    } catch (failure) {
      setError(`${messageFor(failure)} If the request was interrupted, check delivery before sending again to avoid duplicates.`)
    } finally {
      setBusy(false)
    }
  }

  return <div className="newsletter-admin">
    <h1>Newsletter</h1>
    <p className="newsletter-intro">Write and send an email to confirmed subscribers.</p>
    {loading && <p role="status">Checking your access…</p>}
    {authError && <p className="error" role="alert">{authError}</p>}
    {!loading && !authError && !canSend && <p className="newsletter-feedback">{user ? 'An administrator account with the newsletter:send permission is required to send newsletters.' : <>Sign in with an authorised administrator account to send newsletters. <Link className="link" to="/login" state={{ returnTo: '/admin/newsletter' }}>Sign in</Link></>}</p>}
    {!loading && canSend && <form className="newsletter-form" onSubmit={submit}>
      <label>Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={200} required /></label>
      <label>Message <span className="newsletter-hint">Plain text. An unsubscribe link is included in each email.</span><textarea value={text} onChange={(event) => setText(event.target.value)} rows={14} maxLength={50000} required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {result && <p className={result.failed ? 'error' : 'newsletter-success'} role="status">{result.sent} accepted by the email provider; {result.failed} failed. Acceptance does not guarantee delivery.{result.failed > 0 ? ' Avoid resending to everyone without checking delivery; some failures may be ambiguous.' : ''}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send newsletter'}</button>
    </form>}
  </div>
}
