import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { emailSettingsSchema, getEmailSettings, hasSavedApiKey, saveEmailSettings } from '../auth/emailSettings'
import type { EmailSettings, EmailSettingsValues } from '../auth/emailSettings'
import { FormError } from '../components/FormError'
import './Newsletter.css'
import './AdminEmailSettings.css'

const fields = ['from', 'apiKey'] as const

function formValues(settings: EmailSettings): EmailSettingsValues {
  return {
    from: settings.from ?? '', apiKey: '',
  }
}

export function AdminEmailSettings() {
  const { user, loading, error } = useAuth()
  const allowed = hasAdminScope(user, 'email-settings:manage')
  return <div className="newsletter-admin">
    <h1>Email settings</h1>
    <p className="newsletter-intro">Configure Resend for authentication emails, including verification and password recovery. Other emails are not affected.</p>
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
    defaultValues: { from: '', apiKey: '' },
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
    if (!hasSavedApiKey(settings) && !values.apiKey.trim()) {
      setFieldError('apiKey', { type: 'required', message: 'Enter a Resend API key to save this configuration.' })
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

  const apiKeySaved = hasSavedApiKey(settings)
  return <>
    <div className="email-settings-status" role="status">
      <strong>{settings.source === 'saved' ? 'Saved settings are in use' : settings.source === 'environment' ? 'Using environment settings' : settings.source === 'reconfiguration_required' ? 'Resend reconfiguration required' : 'Email is not configured'}</strong>
      <p>{settings.source === 'saved' ? 'Saved settings take precedence over environment settings.' : settings.source === 'reconfiguration_required' ? 'Existing SMTP settings cannot send authentication emails. Enter a Resend API key and save the settings to restore delivery; environment settings will not be used.' : 'If configured, environment settings are used until an administrator saves a configuration.'}</p>
    </div>
    <form className="newsletter-form email-settings-form" onSubmit={handleSubmit(submit)} noValidate>
      <label>From email address<input {...register('from')} type="email" autoComplete="email" required aria-invalid={Boolean(errors.from)} aria-describedby={errors.from ? 'email-from-error' : undefined} /><FormError id="email-from-error" message={errors.from?.message} /></label>
      <label>Resend API key<input {...register('apiKey')} type="password" autoComplete="new-password" required={!apiKeySaved} aria-invalid={Boolean(errors.apiKey)} aria-describedby={errors.apiKey ? 'email-api-key-hint email-api-key-error' : 'email-api-key-hint'} /><span id="email-api-key-hint" className="newsletter-hint">{apiKeySaved ? 'An API key is saved. Leave this blank to keep it, or enter a new one to replace it.' : 'Enter a Resend API key to save this configuration. Environment keys cannot be reused.'}</span><FormError id="email-api-key-error" message={errors.apiKey?.message} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="newsletter-success" role="status">Email settings saved.</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save email settings'}</button>
    </form>
  </>
}
