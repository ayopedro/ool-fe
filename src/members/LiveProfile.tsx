import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Link } from 'react-router-dom'
import { ApiError } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import { firstNameField, lastNameField, optionalPhoneField } from '../auth/formSchemas'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { NotificationPreferences } from '../notifications/NotificationPreferences'
import type { OwnMember } from './types'

const schema = z.object({
  firstName: firstNameField, lastName: lastNameField, phone: optionalPhoneField,
  gender: z.enum(['UNSPECIFIED', 'FEMALE', 'MALE']), dateOfBirth: z.string(), ageVisible: z.boolean(),
})
type Form = z.infer<typeof schema>

const empty: Form = { firstName: '', lastName: '', phone: '', gender: 'UNSPECIFIED', dateOfBirth: '', ageVisible: false }

export function LiveProfile() {
  const { user, loading, request } = useAuth()
  const { register, handleSubmit, reset, setError: setFieldError, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema), defaultValues: empty,
  })
  const [fetching, setFetching] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const userId = user?.id

  useEffect(() => {
    if (loading) return
    if (!userId) return
    let active = true
    request<OwnMember>('members/me', 'GET').then((member) => {
      if (active) reset({ firstName: member.firstName, lastName: member.lastName, phone: member.phone ?? '', gender: member.gender, dateOfBirth: member.dateOfBirth ?? '', ageVisible: member.ageVisible })
    }).catch((failure: unknown) => {
      if (!active) return
      if (failure instanceof ApiError && failure.status === 404) {
        reset(empty)
        setNotice('Add your name to create your profile.')
      } else {
        setLoadFailed(true)
        setError(failure instanceof Error ? failure.message : 'Could not load your profile.')
      }
    }).finally(() => { if (active) setFetching(false) })
    return () => { active = false }
  }, [loading, userId, request, attempt, reset])

  async function save(form: Form) {
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const saved = await request<OwnMember>('members/me', 'PATCH', {
        firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.trim() || null,
        gender: form.gender, dateOfBirth: form.dateOfBirth || null, ageVisible: form.ageVisible,
      })
      reset({ firstName: saved.firstName, lastName: saved.lastName, phone: saved.phone ?? '', gender: saved.gender, dateOfBirth: saved.dateOfBirth ?? '', ageVisible: saved.ageVisible })
      toast.success('Your profile was saved.')
    } catch (failure) {
      const fields: (keyof Form)[] = ['firstName', 'lastName', 'phone', 'gender', 'dateOfBirth', 'ageVisible']
      applyServerErrors(failure, fields, setFieldError)
      setError(formErrorMessage(failure, 'Could not save your profile.', fields))
    } finally { setBusy(false) }
  }

  return <div className="profile-setup">
    <Link to="/portal" className="link">← Back to the community</Link>
    <h1>Profile & settings</h1>
    <p>Manage your account details and age visibility.</p>
    {loading ? <p role="status">Loading your profile…</p> : !user ? null : fetching ? <p role="status">Loading your profile…</p> : <>
      {error && <p className="profile-notice" role="alert">{error}{loadFailed && <> <button className="btn btn-small" type="button" onClick={() => { setError(null); setLoadFailed(false); setFetching(true); setAttempt((value) => value + 1) }}>Try again</button></>}</p>}
      {notice && <p className="profile-notice" role="status">{notice}</p>}
      {!loadFailed && <form onSubmit={handleSubmit(save)} noValidate>
        <section className="profile-panel">
          <h2>Account details</h2>
          <p>Members can see your name, email, phone number and gender in the directory.</p>
          <div className="profile-fields">
            <label>First name<input {...register('firstName')} aria-invalid={Boolean(errors.firstName)} aria-describedby={errors.firstName ? 'profile-first-name-error' : undefined} maxLength={100} required autoComplete="given-name" /><FormError id="profile-first-name-error" message={errors.firstName?.message} /></label>
            <label>Last name<input {...register('lastName')} aria-invalid={Boolean(errors.lastName)} aria-describedby={errors.lastName ? 'profile-last-name-error' : undefined} maxLength={100} required autoComplete="family-name" /><FormError id="profile-last-name-error" message={errors.lastName?.message} /></label>
            <label>Email address<input value={user.email} readOnly /></label>
            <label>Phone number <span>(optional)</span><input {...register('phone')} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'profile-phone-hint profile-phone-error' : 'profile-phone-hint'} type="tel" inputMode="tel" maxLength={40} autoComplete="tel" /><span id="profile-phone-hint">Use a UK number or include the international country code.</span><FormError id="profile-phone-error" message={errors.phone?.message} /></label>
            <label>Gender<select {...register('gender')} aria-invalid={Boolean(errors.gender)} aria-describedby={errors.gender ? 'profile-gender-error' : undefined}><option value="UNSPECIFIED">Not specified</option><option value="FEMALE">Female</option><option value="MALE">Male</option></select><FormError id="profile-gender-error" message={errors.gender?.message} /></label>
            <label>Date of birth <span>(optional)</span><input {...register('dateOfBirth')} aria-invalid={Boolean(errors.dateOfBirth)} aria-describedby={errors.dateOfBirth ? 'profile-birth-error' : undefined} type="date" /><FormError id="profile-birth-error" message={errors.dateOfBirth?.message} /></label>
          </div>
          <label className="profile-option"><span><strong>Share my age band</strong><small>Your date of birth is private. Your age band is visible in the directory and insights only if enabled.</small><FormError id="profile-age-error" message={errors.ageVisible?.message} /></span><input {...register('ageVisible')} aria-invalid={Boolean(errors.ageVisible)} aria-describedby={errors.ageVisible ? 'profile-age-error' : undefined} type="checkbox" /></label>
          <button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
        </section>
      </form>}
      <section className="profile-panel"><h2>Account security</h2><Link className="link" to="/forgot-password">Reset password →</Link></section>
      <NotificationPreferences />
      <p className="profile-hint">Photo uploads are not yet available.</p>
    </>}
  </div>
}
