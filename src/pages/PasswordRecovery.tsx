import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { ArrowLeft, LockKeyhole, Mail } from 'lucide-react'
import { authRequest } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import { codeField, emailField, newPasswordField } from '../auth/formSchemas'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { churchLogo, communityPhoto } from '../data/homeContent'
import './Login.css'
import './SignUp.css'

export function PasswordRecovery() {
  const { user, clearSession } = useAuth()
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const schema = z.object({
    email: step === 1 ? emailField : z.string(),
    code: step === 2 ? codeField : z.string(),
    password: step === 3 ? newPasswordField : z.string(),
  })
  type Values = z.infer<typeof schema>
  const { register, handleSubmit, control, setValue, setError: setFieldError, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { email: '', code: '', password: '' },
  })
  const email = useWatch({ control, name: 'email' })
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

  async function submit({ email, code, password }: Values) {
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
        setValue('password', '')
        setStep(4)
      }
    } catch (failure) {
      const fields: (keyof Values)[] = step === 1 ? ['email'] : step === 2 ? ['code'] : ['password']
      applyServerErrors(failure, fields, setFieldError)
      setError(formErrorMessage(failure, 'Something went wrong. Please try again.', fields))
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
        <form className="signup-step" onSubmit={handleSubmit(submit)} noValidate>
          {step === 1 ? <>
            <div><h2 ref={heading} tabIndex={-1}>Find your account</h2><p>Enter your email address to request a recovery code.</p></div>
            <label>Email address<span className="auth-input"><Mail size={18} aria-hidden="true" /><input {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'recovery-email-error' : undefined} type="email" required maxLength={320} autoComplete="email" placeholder="you@example.com" /></span><FormError id="recovery-email-error" message={errors.email?.message} /></label>
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send recovery code'}</button>
          </> : step === 2 ? <>
            <div><h2 ref={heading} tabIndex={-1}>Enter a recovery code</h2><p>If eligible, a code has been sent to {email.trim()}.</p></div>
            <label>Recovery code<span className="auth-input"><Mail size={18} aria-hidden="true" /><input {...register('code')} aria-invalid={Boolean(errors.code)} aria-describedby={errors.code ? 'recovery-code-error' : undefined} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code" /></span><FormError id="recovery-code-error" message={errors.code?.message} /></label>
            <button className="btn" disabled={busy}>{busy ? 'Verifying…' : 'Verify code'}</button>
            <button className="signup-back" type="button" disabled={busy} onClick={resend}>Resend code</button>
            <button className="signup-back" type="button" disabled={busy} onClick={() => { setError(null); setNotice(null); setStep(1) }}><ArrowLeft size={16} aria-hidden="true" /> Back to email</button>
          </> : step === 3 ? <>
            <div><h2 ref={heading} tabIndex={-1}>Choose a new password</h2><p>Use at least 12 characters.</p></div>
            <label>New password<span className="auth-input"><LockKeyhole size={18} aria-hidden="true" /><input {...register('password')} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'recovery-password-error' : undefined} type="password" required minLength={12} maxLength={1024} autoComplete="new-password" /></span><FormError id="recovery-password-error" message={errors.password?.message} /></label>
            <button className="btn" disabled={busy}>{busy ? 'Resetting…' : 'Reset password'}</button>
          </> : <div><h2 ref={heading} tabIndex={-1}>Password reset</h2><p>Your password has been changed.</p><Link className="link" to="/login">Sign in</Link></div>}
        </form>
      </main>
    </div>
  )
}
