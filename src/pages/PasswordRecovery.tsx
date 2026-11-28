import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { churchLogo, communityPhoto } from '../data/homeContent'
import './Login.css'
import './SignUp.css'

export function PasswordRecovery() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [example, setExample] = useState(false)
  const [code, setCode] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const initial = useRef(true)

  useEffect(() => {
    if (initial.current) { initial.current = false; return }
    heading.current?.focus()
  }, [step])

  return (
    <div className="auth">
      <div className="auth-welcome">
        <img className="auth-welcome-image" src={communityPhoto} alt="" />
        <Link to="/" className="auth-brand"><img src={churchLogo} alt="" /><span>Oasis of Life<small>Southampton</small></span></Link>
        <div className="auth-welcome-copy"><p>OASIS OF LIFE · SOUTHAMPTON</p><h2>Let’s get you back in.</h2><p>Explore how password recovery could work.</p></div>
      </div>
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /> Back to sign in</Link>
        <div className="auth-heading"><span className="auth-heading-icon"><LockKeyhole size={23} aria-hidden="true" /></span><h1>Reset your password</h1><p>Try the recovery journey with an example account.</p></div>
        <p className="auth-notice"><ShieldCheck size={19} aria-hidden="true" /><span><strong>Preview only</strong> No email is sent, code verified or password changed. Please don’t enter real details.</span></p>
        {step === 1 ? <section className="signup-step" aria-labelledby="recovery-step">
          <div><h2 id="recovery-step" ref={heading} tabIndex={-1}>Find your account</h2><p>Use a fictional email to explore the next step.</p></div>
          <button type="button" className="signup-example-button" onClick={() => setExample(!example)}>{example ? 'Clear example' : 'Use example email'}</button>
          <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input type="email" value={example ? 'alex@example.com' : ''} readOnly autoComplete="off" placeholder="Example email" /></span></label>
          <button className="btn" type="button" disabled={!example} onClick={() => setStep(2)}>Continue preview <ArrowRight size={17} aria-hidden="true" /></button>
        </section> : step === 2 ? <section className="signup-step" aria-labelledby="recovery-step">
          <div><h2 id="recovery-step" ref={heading} tabIndex={-1}>Enter a recovery code</h2><p>Example account: alex@example.com</p></div>
          <p className="signup-hint">No recovery email or code was sent.</p>
          <button type="button" className="signup-example-button" onClick={() => setCode(!code)}>{code ? 'Clear example code' : 'Use example code'}</button>
          <label>Example code<span className="auth-input"><Mail size={18} aria-hidden="true" /><input value={code ? '123456' : ''} readOnly autoComplete="off" placeholder="Example code" /></span></label>
          <button className="btn" type="button" disabled={!code} onClick={() => setStep(3)}>Continue preview <ArrowRight size={17} aria-hidden="true" /></button>
          <button className="signup-back" type="button" onClick={() => setStep(1)}><ArrowLeft size={16} aria-hidden="true" /> Back to email</button>
        </section> : <section className="signup-step" aria-labelledby="recovery-step">
          <div><h2 id="recovery-step" ref={heading} tabIndex={-1}>Choose a new password</h2><p>This is an example, not a password to use.</p></div>
          <label>Example password<span className="auth-input"><LockKeyhole size={18} aria-hidden="true" /><input type="password" value="example only" readOnly autoComplete="off" /></span></label>
          <p className="signup-hint">No code was verified and no password can be changed here.</p>
          <button className="btn" type="button" disabled>Reset password</button>
          <button className="signup-back" type="button" onClick={() => setStep(2)}><ArrowLeft size={16} aria-hidden="true" /> Back to code</button>
        </section>}
      </main>
    </div>
  )
}
