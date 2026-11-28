import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { churchLogo, communityPhoto } from '../data/homeContent'
import './Login.css'
import './SignUp.css'

export function SignUp() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [example, setExample] = useState(false)
  const [exampleCode, setExampleCode] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    stepHeading.current?.focus()
  }, [step])

  return (
    <div className="auth">
      <div className="auth-welcome">
        <img className="auth-welcome-image" src={communityPhoto} alt="" />
        <Link to="/" className="auth-brand"><img src={churchLogo} alt="" /><span>Oasis of Life<small>Southampton</small></span></Link>
        <div className="auth-welcome-copy">
          <p>OASIS OF LIFE · SOUTHAMPTON</p>
          <h2>There’s room for you here.</h2>
          <p>One account to stay connected with your church family.</p>
        </div>
      </div>
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /> Back to sign in</Link>
        <div className="auth-heading">
          <span className="auth-heading-icon"><UserRound size={23} aria-hidden="true" /></span>
          <h1>Create an account</h1>
          <p>See how joining your church community could work.</p>
        </div>
        <p className="auth-notice"><ShieldCheck size={19} aria-hidden="true" /><span><strong>Interactive preview</strong> No account will be created. Use the example provided; please don’t enter real personal details or passwords.</span></p>
        {step === 1 && <><button className="auth-google" type="button" disabled><span aria-hidden="true">G</span> Continue with Google</button><p className="auth-method-notice">Google sign-in is not connected in this preview.</p><div className="auth-separator"><span>or use email</span></div></>}
        {step === 1 ? (
          <section className="signup-step" aria-labelledby="signup-step-title">
            <div><h2 id="signup-step-title" ref={stepHeading} tabIndex={-1}>Your details</h2><p>Try the flow with a fictional member.</p></div>
            <button type="button" className="signup-example-button" onClick={() => setExample(!example)}>{example ? 'Clear example' : 'Use example details'}</button>
            <label>First name<span className="auth-input"><UserRound size={18} aria-hidden="true" /><input value={example ? 'Alex' : ''} readOnly autoComplete="off" placeholder="Example first name" /></span></label>
            <label>Last name<span className="auth-input"><UserRound size={18} aria-hidden="true" /><input value={example ? 'Morgan' : ''} readOnly autoComplete="off" placeholder="Example last name" /></span></label>
            <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input type="email" value={example ? 'alex@example.com' : ''} readOnly autoComplete="off" placeholder="Example email" /></span></label>
            <button className="btn" type="button" disabled={!example} onClick={() => setStep(2)}>Continue with example <ArrowRight size={17} aria-hidden="true" /></button>
          </section>
        ) : step === 2 ? (
          <section className="signup-step" aria-labelledby="signup-step-title">
            <div><h2 id="signup-step-title" ref={stepHeading} tabIndex={-1}>Verify your email</h2><p>Preview the email-code step for alex@example.com.</p></div>
            <p className="signup-hint">No email or code was sent. The code below is fictional and will not be checked.</p>
            <button type="button" className="signup-example-button" onClick={() => setExampleCode(!exampleCode)}>{exampleCode ? 'Clear example code' : 'Use example code'}</button>
            <label>Example verification code<span className="auth-input"><Mail size={18} aria-hidden="true" /><input inputMode="numeric" value={exampleCode ? '123456' : ''} readOnly autoComplete="off" placeholder="Example code" /></span></label>
            <button className="btn" type="button" disabled={!exampleCode} onClick={() => setStep(3)}>Continue preview <ArrowRight size={17} aria-hidden="true" /></button>
            <button className="signup-back" type="button" onClick={() => setStep(1)}><ArrowLeft size={16} aria-hidden="true" /> Back to details</button>
          </section>
        ) : (
          <section className="signup-step" aria-labelledby="signup-step-title">
            <div><h2 id="signup-step-title" ref={stepHeading} tabIndex={-1}>Create a password</h2><p>A preview of the password step for alex@example.com.</p></div>
            <label>Example password<span className="auth-input signup-password"><LockKeyhole size={18} aria-hidden="true" /><input type={showPassword ? 'text' : 'password'} value="example only" readOnly autoComplete="off" /><button type="button" aria-label={showPassword ? 'Hide example password' : 'Show example password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button></span></label>
            <p className="signup-hint">No code was verified and no account will be created. This example is not a password to use.</p>
            <button className="btn" type="button" disabled>Create account</button>
            <button className="signup-back" type="button" onClick={() => setStep(2)}><ArrowLeft size={16} aria-hidden="true" /> Back to email code</button>
          </section>
        )}
        <p className="auth-preview-link">Already have an account? <Link to="/login">Sign in</Link></p>
      </main>
    </div>
  )
}
