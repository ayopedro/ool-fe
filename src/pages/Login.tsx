import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, ShieldCheck, UsersRound } from 'lucide-react'
import { gsap } from 'gsap'
import { churchLogo, communityPhoto } from '../data/homeContent'
import './Login.css'

export function Login() {
  const card = useRef<HTMLFormElement>(null)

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
      <form className="auth-card" ref={card} onSubmit={(event) => event.preventDefault()}>
        <Link to="/" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /> Back to website</Link>
        <div className="auth-heading">
          <span className="auth-heading-icon"><UsersRound size={23} aria-hidden="true" /></span>
          <h1>Welcome back</h1>
          <p>Your church family is right here.</p>
        </div>
        <p className="auth-notice"><ShieldCheck size={19} aria-hidden="true" /><span><strong>Preview only</strong> Sign-in is unavailable. Please don’t enter real credentials.</span></p>
        <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input name="email" type="email" disabled autoComplete="email" placeholder="you@example.com" /></span></label>
        <label>Password<span className="auth-input"><LockKeyhole size={18} aria-hidden="true" /><input name="password" type="password" disabled autoComplete="current-password" placeholder="Your password" /></span></label>
        <p className="auth-preview-link"><Link to="/forgot-password">Forgot password?</Link></p>
        <button className="btn" type="submit" disabled>Sign in</button>
        <div className="auth-separator"><span>or</span></div>
        <button className="auth-google" type="button" disabled><span aria-hidden="true">G</span> Continue with Google</button>
        <p className="auth-method-notice">Google sign-in is not connected in this preview.</p>
        <p className="auth-preview-link">New here? <Link to="/signup">Explore sign-up</Link></p>
        <p className="auth-preview-link">Want a look around? <Link to="/portal">Member preview <ArrowRight size={16} aria-hidden="true" /></Link> · <Link to="/admin">Admin preview <ArrowRight size={16} aria-hidden="true" /></Link></p>
      </form>
    </div>
  )
}
