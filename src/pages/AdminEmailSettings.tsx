import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { emailSettingsSchema, getEmailSettings, hasSavedPassword, saveEmailSettings } from '../auth/emailSettings'
import type { EmailSettings, EmailSettingsValues } from '../auth/emailSettings'
import { FormError } from '../components/FormError'
import './Newsletter.css'
import './AdminEmailSettings.css'

const fields = ['from', 'host', 'port', 'secure', 'username', 'password'] as const

function formValues(settings: EmailSettings): EmailSettingsValues {
  return {
    from: settings.from ?? '', host: settings.host ?? '', port: settings.port?.toString() ?? '',
    secure: settings.secure ? 'true' : 'false', username: settings.username ?? '', password: '',
  }
}

export function AdminEmailSettings() {
  const { user, loading, error } = useAuth()
  const allowed = hasAdminScope(user, 'email-settings:manage')
  return <div className="newsletter-admin">
    <h1>Email settings</h1>
    <p className="newsletter-intro">Configure the sender used for authentication emails, including verification and password recovery. Other emails are not affected.</p>
    {loading && <p role="status">Checking your access…</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {!loading && !error && user && !allowed && <p className="newsletter-feedback">An administrator account with the email-settings:manage permission is required to manage email settings.</p>}
    {!loading && !error && user && allowed && <EmailSettingsForm key={user.id} />}
  </div>
}

function EmailSettingsForm() {
  const [settings, setSettings] = useState<EmailSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const { register, handleSubmit, reset, setError: setFieldError, formState: { errors } } = useForm<EmailSettingsValues>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: { from: '', host: '', port: '', secure: 'false', username: '', password: '' },
  })

  useEffect(() => {
    let active = true
    getEmailSettings().then((result) => {
      if (!active) return
      setSettings(result)
      reset(formValues(result))
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Could not load email settings.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt, reset])

  async function submit(values: EmailSettingsValues) {
    if (busy || !settings) return
    if (!hasSavedPassword(settings) && !values.password) {
      setFieldError('password', { type: 'required', message: 'Enter an SMTP password for the first saved configuration.' })
      return
    }
    setBusy(true)
    setError(null)
    setSuccess(false)
    try {
      const saved = await saveEmailSettings(values)
      setSettings(saved)
      reset(formValues(saved))
      setSuccess(true)
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError)
      setError(formErrorMessage(failure, 'Could not save email settings.', fields))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="newsletter-feedback" role="status">Loading email settings…</p>
  if (!settings) return <div className="newsletter-feedback">
    <p className="error" role="alert">{error}</p>
    <button className="newsletter-text-button" type="button" onClick={() => { setError(null); setLoading(true); setAttempt((value) => value + 1) }}>Try again</button>
  </div>

  const passwordSaved = hasSavedPassword(settings)
  return <>
    <div className="email-settings-status" role="status">
      <strong>{settings.source === 'saved' ? 'Saved settings are in use' : settings.source === 'environment' ? 'Using environment settings' : 'Email is not configured'}</strong>
      <p>{settings.source === 'saved' ? 'Saved settings take precedence over environment settings.' : 'If configured, environment settings are used until an administrator saves a configuration.'}</p>
    </div>
    <form className="newsletter-form email-settings-form" onSubmit={handleSubmit(submit)} noValidate>
      <label>From email address<input {...register('from')} type="email" autoComplete="email" required aria-invalid={Boolean(errors.from)} aria-describedby={errors.from ? 'email-from-error' : undefined} /><FormError id="email-from-error" message={errors.from?.message} /></label>
      <label>SMTP host<input {...register('host')} autoComplete="off" required aria-invalid={Boolean(errors.host)} aria-describedby={errors.host ? 'email-host-error' : undefined} /><FormError id="email-host-error" message={errors.host?.message} /></label>
      <label>SMTP port<input {...register('port')} type="number" inputMode="numeric" min="1" max="65535" required aria-invalid={Boolean(errors.port)} aria-describedby={errors.port ? 'email-port-error' : undefined} /><FormError id="email-port-error" message={errors.port?.message} /></label>
      <label>Connection security<select {...register('secure')} aria-describedby="email-security-hint">
        <option value="false">STARTTLS</option><option value="true">Implicit TLS</option>
      </select><span id="email-security-hint" className="newsletter-hint">STARTTLS upgrades the connection; implicit TLS encrypts it from the start.</span></label>
      <label>SMTP username<input {...register('username')} autoComplete="off" required aria-invalid={Boolean(errors.username)} aria-describedby={errors.username ? 'email-username-error' : undefined} /><FormError id="email-username-error" message={errors.username?.message} /></label>
      <label>SMTP password<input {...register('password')} type="password" autoComplete="new-password" required={!passwordSaved} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'email-password-hint email-password-error' : 'email-password-hint'} /><span id="email-password-hint" className="newsletter-hint">{passwordSaved ? 'A password is saved. Leave this blank to keep it, or enter a new one to replace it.' : 'Enter a password to save this configuration. Environment passwords cannot be reused.'}</span><FormError id="email-password-error" message={errors.password?.message} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="newsletter-success" role="status">Email settings saved.</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save email settings'}</button>
    </form>
  </>
}
