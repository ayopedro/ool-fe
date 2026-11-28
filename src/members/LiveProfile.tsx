import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthError } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import type { Gender, OwnMember } from './types'

type Form = {
  firstName: string
  lastName: string
  phone: string
  gender: Gender
  dateOfBirth: string
  ageVisible: boolean
}

const empty: Form = { firstName: '', lastName: '', phone: '', gender: 'UNSPECIFIED', dateOfBirth: '', ageVisible: false }

export function LiveProfile() {
  const { user, loading, request } = useAuth()
  const [form, setForm] = useState<Form>(empty)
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
      if (active) setForm({ firstName: member.firstName, lastName: member.lastName, phone: member.phone ?? '', gender: member.gender, dateOfBirth: member.dateOfBirth ?? '', ageVisible: member.ageVisible })
    }).catch((failure: unknown) => {
      if (!active) return
      if (failure instanceof AuthError && failure.status === 404) {
        setForm(empty)
        setNotice('Add your name to create your profile.')
      } else {
        setLoadFailed(true)
        setError(failure instanceof Error ? failure.message : 'Could not load your profile.')
      }
    }).finally(() => { if (active) setFetching(false) })
    return () => { active = false }
  }, [loading, userId, request, attempt])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const saved = await request<OwnMember>('members/me', 'PATCH', {
        firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.trim() || null,
        gender: form.gender, dateOfBirth: form.dateOfBirth || null, ageVisible: form.ageVisible,
      })
      setForm({ firstName: saved.firstName, lastName: saved.lastName, phone: saved.phone ?? '', gender: saved.gender, dateOfBirth: saved.dateOfBirth ?? '', ageVisible: saved.ageVisible })
      setNotice('Your profile was saved.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save your profile.')
    } finally { setBusy(false) }
  }

  return <div className="profile-setup">
    <Link to="/portal" className="link">← Back to the community wall</Link>
    <h1>Profile & settings</h1>
    <p>Manage your account details and age visibility.</p>
    {loading ? <p role="status">Loading your profile…</p> : !user ? <p>Please <Link to="/login" className="link">sign in</Link> to manage your profile.</p> : fetching ? <p role="status">Loading your profile…</p> : <>
      {error && <p className="profile-notice" role="alert">{error}{loadFailed && <> <button type="button" onClick={() => { setError(null); setLoadFailed(false); setFetching(true); setAttempt((value) => value + 1) }}>Try again</button></>}</p>}
      {notice && <p className="profile-notice" role="status">{notice}</p>}
      {!loadFailed && <form onSubmit={save}>
        <section className="profile-panel">
          <h2>Account details</h2>
          <p>Members can see your name, email, phone number and gender in the directory.</p>
          <div className="profile-fields">
            <label>First name<input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} maxLength={100} required autoComplete="given-name" /></label>
            <label>Last name<input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} maxLength={100} required autoComplete="family-name" /></label>
            <label>Email address<input value={user.email} readOnly /></label>
            <label>Phone number <span>(optional)</span><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={40} autoComplete="tel" /></label>
            <label>Gender<select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}><option value="UNSPECIFIED">Not specified</option><option value="FEMALE">Female</option><option value="MALE">Male</option></select></label>
            <label>Date of birth <span>(optional)</span><input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></label>
          </div>
          <label className="profile-option"><span><strong>Share my age band</strong><small>Your date of birth is private. Your age band is visible in the directory and insights only if enabled.</small></span><input type="checkbox" checked={form.ageVisible} onChange={(e) => setForm({ ...form, ageVisible: e.target.checked })} /></label>
          <button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
        </section>
      </form>}
      <section className="profile-panel"><h2>Account security</h2><Link className="link" to="/forgot-password">Reset password →</Link></section>
      <p className="profile-hint">Photo uploads and notification preferences are not yet available.</p>
    </>}
  </div>
}
