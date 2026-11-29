import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Bell, Cake, ChevronDown, KeyRound, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import { firstNameField, lastNameField, optionalPhoneField, newPasswordField, PASSWORD_CHANGED_NOTICE, PASSWORD_HINT } from '../auth/formSchemas'
import { applyServerErrors, formErrorMessage, serverFieldMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { NotificationPreferences } from '../notifications/NotificationPreferences'
import type { OwnMember } from './types'

const schema = z.object({
  firstName: firstNameField, lastName: lastNameField, phone: optionalPhoneField,
  gender: z.enum(['UNSPECIFIED', 'FEMALE', 'MALE']), dateOfBirth: z.string(), ageVisible: z.boolean(),
  weddingDate: z.string(), celebrationsVisible: z.boolean(), emailVisible: z.boolean(), phoneVisible: z.boolean(),
})
type Form = z.infer<typeof schema>

const empty: Form = { firstName: '', lastName: '', phone: '', gender: 'UNSPECIFIED', dateOfBirth: '', ageVisible: false, weddingDate: '', celebrationsVisible: false, emailVisible: true, phoneVisible: true }

function toForm(member: OwnMember): Form {
  return {
    firstName: member.firstName, lastName: member.lastName, phone: member.phone ?? '', gender: member.gender,
    dateOfBirth: member.dateOfBirth ?? '', ageVisible: member.ageVisible,
    weddingDate: member.weddingDate ?? '', celebrationsVisible: member.celebrationsVisible ?? false,
    emailVisible: member.emailVisible ?? true, phoneVisible: member.phoneVisible ?? true,
  }
}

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
      if (active) reset(toForm(member))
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
        weddingDate: form.weddingDate || null, celebrationsVisible: form.celebrationsVisible,
        emailVisible: form.emailVisible, phoneVisible: form.phoneVisible,
      })
      reset(toForm(saved))
      toast.success('Your profile was saved.')
    } catch (failure) {
      const fields: (keyof Form)[] = ['firstName', 'lastName', 'phone', 'gender', 'dateOfBirth', 'ageVisible', 'weddingDate', 'celebrationsVisible', 'emailVisible', 'phoneVisible']
      applyServerErrors(failure, fields, setFieldError)
      toast.error(formErrorMessage(failure, 'Could not save your profile.', fields))
    } finally { setBusy(false) }
  }

  return <div className="profile-setup">
    <Link to="/portal" className="link">← Back to the community</Link>
    <h1>Profile & settings</h1>
    <p>Manage your account details, privacy and the special days you share.</p>
    {loading ? <p role="status">Loading your profile…</p> : !user ? null : fetching ? <p role="status">Loading your profile…</p> : <>
      {error && <p className="profile-notice" role="alert">{error}{loadFailed && <> <button className="btn btn-small" type="button" onClick={() => { setError(null); setLoadFailed(false); setFetching(true); setAttempt((value) => value + 1) }}>Try again</button></>}</p>}
      {notice && <p className="profile-notice" role="status">{notice}</p>}
      {!loadFailed && <form className="profile-sections" onSubmit={handleSubmit(save)} noValidate>
        <ProfileSection icon={UserRound} title="Personal details" summary="Your name, phone number and gender" defaultOpen>
          <p>Members can see your name and gender in the directory. You choose whether they also see your email and phone number.</p>
          <div className="profile-fields">
            <label>First name<input {...register('firstName')} aria-invalid={Boolean(errors.firstName)} aria-describedby={errors.firstName ? 'profile-first-name-error' : undefined} maxLength={100} required autoComplete="given-name" /><FormError id="profile-first-name-error" message={errors.firstName?.message} /></label>
            <label>Last name<input {...register('lastName')} aria-invalid={Boolean(errors.lastName)} aria-describedby={errors.lastName ? 'profile-last-name-error' : undefined} maxLength={100} required autoComplete="family-name" /><FormError id="profile-last-name-error" message={errors.lastName?.message} /></label>
            <label>Email address<input value={user.email} readOnly /></label>
            <label>Phone number <span>(optional)</span><input {...register('phone')} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'profile-phone-hint profile-phone-error' : 'profile-phone-hint'} type="tel" inputMode="tel" maxLength={40} autoComplete="tel" /><span id="profile-phone-hint">Use a UK number or include the international country code.</span><FormError id="profile-phone-error" message={errors.phone?.message} /></label>
            <label>Gender<select {...register('gender')} aria-invalid={Boolean(errors.gender)} aria-describedby={errors.gender ? 'profile-gender-error' : undefined}><option value="UNSPECIFIED">Not specified</option><option value="FEMALE">Female</option><option value="MALE">Male</option></select><FormError id="profile-gender-error" message={errors.gender?.message} /></label>
          </div>
          <label className="profile-option"><span><strong>Show my email address to members</strong><small>When off, only you and church admins can see it.</small></span><input {...register('emailVisible')} type="checkbox" /></label>
          <label className="profile-option"><span><strong>Show my phone number to members</strong><small>When off, only you and church admins can see it.</small></span><input {...register('phoneVisible')} type="checkbox" /></label>
          <button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
        </ProfileSection>
        <ProfileSection icon={Cake} title="Special days & privacy" summary="Birthday, wedding anniversary and what you share">
          <div className="profile-fields">
            <label>Date of birth <span>(optional)</span><input {...register('dateOfBirth')} aria-invalid={Boolean(errors.dateOfBirth)} aria-describedby={errors.dateOfBirth ? 'profile-birth-error' : undefined} type="date" /><FormError id="profile-birth-error" message={errors.dateOfBirth?.message} /></label>
            <label>Wedding date <span>(optional)</span><input {...register('weddingDate')} aria-invalid={Boolean(errors.weddingDate)} aria-describedby={errors.weddingDate ? 'profile-wedding-error' : undefined} type="date" /><FormError id="profile-wedding-error" message={errors.weddingDate?.message} /></label>
          </div>
          <label className="profile-option"><span><strong>Share my age band</strong><small>Your date of birth is private. Your age band is visible in the directory and insights only if enabled.</small><FormError id="profile-age-error" message={errors.ageVisible?.message} /></span><input {...register('ageVisible')} aria-invalid={Boolean(errors.ageVisible)} aria-describedby={errors.ageVisible ? 'profile-age-error' : undefined} type="checkbox" /></label>
          <label className="profile-option"><span><strong>Celebrate my special days with the community</strong><small>Members will see your birthday and wedding anniversary on the feed. Only the day and month are shown, never the year or your age.</small><FormError id="profile-celebrations-error" message={errors.celebrationsVisible?.message} /></span><input {...register('celebrationsVisible')} aria-invalid={Boolean(errors.celebrationsVisible)} aria-describedby={errors.celebrationsVisible ? 'profile-celebrations-error' : undefined} type="checkbox" /></label>
          <button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </ProfileSection>
      </form>}
      <ProfileSection icon={KeyRound} title="Password & security" summary="Change your password"><ChangePassword /></ProfileSection>
      <ProfileSection icon={Bell} title="Notifications" summary="Choose what you’re told about"><NotificationPreferences /></ProfileSection>
    </>}
  </div>
}

function ChangePassword() {
  const { request, clearSession } = useAuth()
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return
    const parsed = newPasswordField.safeParse(newPassword)
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Enter a valid password.'); return }
    if (newPassword !== confirmPassword) { setError('The new passwords do not match.'); return }
    setBusy(true)
    setError(null)
    try {
      await request('auth/password/change', 'POST', { currentPassword, newPassword })
      // The API ends every session, including this one.
      clearSession()
      navigate('/login', { replace: true, state: { notice: PASSWORD_CHANGED_NOTICE } })
    } catch (failure) {
      const fieldMessage = serverFieldMessage(failure, 'newPassword') ?? serverFieldMessage(failure, 'currentPassword')
      if (fieldMessage) setError(fieldMessage)
      else toast.error(failure instanceof Error ? failure.message : 'Could not change your password.')
    } finally { setBusy(false) }
  }
  return <>
    <p>Changing your password signs you out on every device.</p>
    <form className="profile-fields" onSubmit={(event) => { void submit(event) }}>
      <label>Current password<input type="password" autoComplete="current-password" required maxLength={1024} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
      <label>New password<input type="password" autoComplete="new-password" required maxLength={1024} aria-describedby="change-password-hint" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /><span id="change-password-hint">{PASSWORD_HINT}</span></label>
      <label>Confirm new password<input type="password" autoComplete="new-password" required maxLength={1024} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
      {error && <p role="alert" className="error">{error}</p>}
      <button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Changing…' : 'Change password'}</button>
    </form>
    <Link className="link" to="/forgot-password">Forgot your password?</Link>
  </>
}

/** One collapsible card on the profile page. Each section opens and closes on its own. */
function ProfileSection({ icon: Icon, title, summary, defaultOpen = false, children }: { icon: LucideIcon; title: string; summary: string; defaultOpen?: boolean; children: ReactNode }) {
  return <details className="profile-panel profile-accordion" open={defaultOpen}>
    <summary>
      <span className="profile-accordion-icon" aria-hidden="true"><Icon size={18} /></span>
      <span className="profile-accordion-title"><strong>{title}</strong><small>{summary}</small></span>
      <ChevronDown className="profile-accordion-chevron" size={18} aria-hidden="true" />
    </summary>
    <div className="profile-accordion-body">{children}</div>
  </details>
}
