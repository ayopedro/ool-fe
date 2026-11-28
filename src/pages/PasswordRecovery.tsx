import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, LockKeyhole, Mail } from 'lucide-react'
import { authRequest } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import { churchLogo, communityPhoto } from '../data/homeContent'
import './Login.css'
import './SignUp.css'

export function PasswordRecovery() {
  const { user, clearSession } = useAuth()
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const initial = useRef(true)

  useEffect(() => {
    if (initial.current) { initial.current = false; return }
    heading.current?.focus()
  }, [step])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      if (step === 1) {
        await authRequest('password/forgot', { email: email.trim() })
        setStep(2)
      } else if (step === 2) {
        const result = await authRequest<{ token: string }>('password/verify', { email: email.trim(), code })
        setToken(result.token)
        setStep(3)
      } else if (step === 3) {
        await authRequest('password/reset', { token, password })
        if (user?.email.toLowerCase() === email.trim().toLowerCase()) clearSession()
        setToken('')
        setPassword('')
        setStep(4)
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await authRequest('password/forgot', { email: email.trim() })
      setNotice('If this email is eligible, a recovery code will be sent.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not request a code. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth-welcome">
        <img className="auth-welcome-image" src={communityPhoto} alt="" />
        <Link to="/" className="auth-brand"><img src={churchLogo} alt="" /><span>Oasis of Life<small>Southampton</small></span></Link>
        <div className="auth-welcome-copy"><p>OASIS OF LIFE · SOUTHAMPTON</p><h2>Let’s get you back in.</h2><p>Reset your password and reconnect with your church family.</p></div>
      </div>
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /> Back to sign in</Link>
        <div className="auth-heading"><span className="auth-heading-icon"><LockKeyhole size={23} aria-hidden="true" /></span><h1>Reset your password</h1><p>We’ll help you get back into your account.</p></div>
        {error && <p className="auth-notice" role="alert">{error}</p>}
        {notice && <p className="signup-hint" role="status">{notice}</p>}
        <form className="signup-step" onSubmit={submit}>
          {step === 1 ? <>
            <div><h2 ref={heading} tabIndex={-1}>Find your account</h2><p>Enter your email address to request a recovery code.</p></div>
            <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={320} autoComplete="email" placeholder="you@example.com" /></span></label>
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send recovery code'}</button>
          </> : step === 2 ? <>
            <div><h2 ref={heading} tabIndex={-1}>Enter a recovery code</h2><p>If eligible, a code has been sent to {email.trim()}.</p></div>
            <label>Recovery code<span className="auth-input"><Mail size={18} aria-hidden="true" /><input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} required autoComplete="one-time-code" /></span></label>
            <button className="btn" disabled={busy}>{busy ? 'Verifying…' : 'Verify code'}</button>
            <button className="signup-back" type="button" disabled={busy} onClick={resend}>Resend code</button>
            <button className="signup-back" type="button" disabled={busy} onClick={() => { setError(null); setNotice(null); setStep(1) }}><ArrowLeft size={16} aria-hidden="true" /> Back to email</button>
          </> : step === 3 ? <>
            <div><h2 ref={heading} tabIndex={-1}>Choose a new password</h2><p>Use at least 12 characters.</p></div>
            <label>New password<span className="auth-input"><LockKeyhole size={18} aria-hidden="true" /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={1024} autoComplete="new-password" /></span></label>
            <button className="btn" disabled={busy}>{busy ? 'Resetting…' : 'Reset password'}</button>
          </> : <div><h2 ref={heading} tabIndex={-1}>Password reset</h2><p>Your password has been changed.</p><Link className="link" to="/login">Sign in</Link></div>}
        </form>
      </main>
    </div>
  )
}
