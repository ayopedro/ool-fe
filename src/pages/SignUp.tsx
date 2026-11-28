import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { authRequest } from '../auth/api'
import { GoogleSignIn } from '../auth/GoogleSignIn'
import { churchLogo, communityPhoto } from '../data/homeContent'
import './Login.css'
import './SignUp.css'

export function SignUp() {
  const [params] = useSearchParams()
  const verifyOnly = params.get('verify') === '1'
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    stepHeading.current?.focus()
  }, [step])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      if (step === 1) {
        if (verifyOnly) {
          await authRequest('email-verification/request', { email: email.trim() })
        } else {
          await authRequest('signup', { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() })
        }
        setStep(2)
      } else if (step === 2) {
        const result = await authRequest<{ token: string } | null>('email-verification/confirm', { email: email.trim(), code })
        if (result?.token) {
          setToken(result.token)
          setStep(3)
        } else {
          setNotice('Your email is verified. You can now sign in.')
          setStep(4)
        }
      } else if (step === 3) {
        await authRequest('signup/complete', { token, password })
        setPassword('')
        setToken('')
        setNotice('Your account is ready. You can now sign in.')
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
      await authRequest('email-verification/request', { email: email.trim() })
      setNotice('If this email is eligible, a verification code will be sent.')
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
        <div className="auth-welcome-copy"><p>OASIS OF LIFE · SOUTHAMPTON</p><h2>There’s room for you here.</h2><p>One account to stay connected with your church family.</p></div>
      </div>
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /> Back to sign in</Link>
        <div className="auth-heading"><span className="auth-heading-icon"><UserRound size={23} aria-hidden="true" /></span><h1>{verifyOnly ? 'Verify your email' : 'Create an account'}</h1><p>Join your church community.</p></div>
        {step === 1 && !verifyOnly && <><GoogleSignIn /><div className="auth-separator"><span>or use email</span></div></>}
        {error && <p className="auth-notice" role="alert">{error}</p>}
        {notice && <p className="signup-hint" role="status">{notice}</p>}
        <form className="signup-step" onSubmit={submit}>
          {step === 1 ? <>
            <div><h2 ref={stepHeading} tabIndex={-1}>{verifyOnly ? 'Your email' : 'Your details'}</h2><p>We’ll send a verification code if your email is eligible.</p></div>
            {!verifyOnly && <><label>First name<span className="auth-input"><UserRound size={18} aria-hidden="true" /><input value={firstName} onChange={(event) => setFirstName(event.target.value)} required maxLength={100} autoComplete="given-name" /></span></label>
            <label>Last name<span className="auth-input"><UserRound size={18} aria-hidden="true" /><input value={lastName} onChange={(event) => setLastName(event.target.value)} required maxLength={100} autoComplete="family-name" /></span></label></>}
            <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={320} autoComplete="email" placeholder="you@example.com" /></span></label>
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Continue'} <ArrowRight size={17} aria-hidden="true" /></button>
          </> : step === 2 ? <>
            <div><h2 ref={stepHeading} tabIndex={-1}>Verify your email</h2><p>If eligible, a code has been sent to {email.trim()}.</p></div>
            <label>Verification code<span className="auth-input"><Mail size={18} aria-hidden="true" /><input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} required autoComplete="one-time-code" /></span></label>
            <button className="btn" disabled={busy}>{busy ? 'Verifying…' : 'Verify code'}</button>
            <button className="signup-back" type="button" disabled={busy} onClick={resend}>Resend code</button>
            <button className="signup-back" type="button" disabled={busy} onClick={() => { setError(null); setNotice(null); setStep(1) }}><ArrowLeft size={16} aria-hidden="true" /> Back to details</button>
          </> : step === 3 ? <>
            <div><h2 ref={stepHeading} tabIndex={-1}>Create a password</h2><p>Use at least 12 characters.</p></div>
            <label>Password<span className="auth-input"><LockKeyhole size={18} aria-hidden="true" /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={1024} autoComplete="new-password" /></span></label>
            <button className="btn" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
          </> : <div><h2 ref={stepHeading} tabIndex={-1}>Email verified</h2><Link className="link" to="/login">Sign in</Link></div>}
        </form>
        <p className="auth-preview-link">Already have an account? <Link to="/login">Sign in</Link></p>
      </main>
    </div>
  )
}
