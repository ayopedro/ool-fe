import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, UsersRound } from 'lucide-react'
import { gsap } from 'gsap'
import { churchLogo, communityPhoto } from '../data/homeContent'
import { useAuth } from '../auth/useAuth'
import { GoogleSignIn } from '../auth/GoogleSignIn'
import './Login.css'

export function Login() {
  const card = useRef<HTMLFormElement>(null)
  const { login, user, loading, error: sessionError, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state: unknown = location.state
  const returnTo = state && typeof state === 'object' && 'returnTo' in state &&
    typeof state.returnTo === 'string' && (/^\/fellowships\/[^/?#]+$/.test(state.returnTo) ||
      state.returnTo === '/admin/fellowship-manual' || state.returnTo === '/admin/sunday-school/manual' ||
      state.returnTo === '/portal/notifications')
    ? state.returnTo : undefined
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const signedIn = await login(email.trim(), password)
      setPassword('')
      navigate(returnTo ?? (signedIn.role === 'admin' ? '/admin' : '/portal'))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setError(null)
    try {
      await logout()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not sign out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.auth-card > :not(:disabled)', { y: 24, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' })
      })
    }, card)
    return () => ctx.revert()
  }, [])

  return (
    <div className="auth">
      <div className="auth-welcome">
        <img className="auth-welcome-image" src={communityPhoto} alt="" />
        <Link to="/" className="auth-brand"><img src={churchLogo} alt="" /><span>Oasis of Life<small>Southampton</small></span></Link>
        <div className="auth-welcome-copy">
          <p>OASIS OF LIFE · SOUTHAMPTON</p>
          <h2>A community to call home.</h2>
          <p>Stay close to the people and moments that make this community home.</p>
        </div>
      </div>
      <form className="auth-card" ref={card} onSubmit={submit}>
        <Link to="/" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /> Back to website</Link>
        <div className="auth-heading">
          <span className="auth-heading-icon"><UsersRound size={23} aria-hidden="true" /></span>
          <h1>Welcome back</h1>
          <p>Your church family is right here.</p>
        </div>
        {(error || sessionError) && <p className="auth-notice" role="alert">{error || sessionError}</p>}
        {loading ? <p role="status">Checking your session…</p> : user ? <>
          <p>Signed in as {user.email}.</p>
          <Link className="btn" to={returnTo ?? (user.role === 'admin' ? '/admin' : '/portal')}>{returnTo ? 'Continue' : 'Continue to your workspace'}</Link>
          <button type="button" className="auth-google" disabled={busy} onClick={signOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
        </> : <>
        <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={320} autoComplete="email" placeholder="you@example.com" /></span></label>
        <label>Password<span className="auth-input"><LockKeyhole size={18} aria-hidden="true" /><input name="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required maxLength={1024} autoComplete="current-password" placeholder="Your password" /></span></label>
        <p className="auth-preview-link"><Link to="/forgot-password">Forgot password?</Link></p>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <div className="auth-separator"><span>or</span></div>
        <GoogleSignIn returnTo={returnTo} />
        <p className="auth-preview-link">New here? <Link to="/signup">Create an account</Link></p>
        <p className="auth-preview-link">Need to verify your email? <Link to="/signup?verify=1">Request a code</Link></p>
        </>}
        <p className="auth-preview-link">Want a look around? <Link to="/portal">Member preview <ArrowRight size={16} aria-hidden="true" /></Link> · <Link to="/admin">Admin preview <ArrowRight size={16} aria-hidden="true" /></Link></p>
      </form>
    </div>
  )
}
