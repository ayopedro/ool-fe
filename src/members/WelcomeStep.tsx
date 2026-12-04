import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Check, HandHeart } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { GroupCover } from '../components/GroupCard'
import { Loading } from '../components/Loading'
import { ProfilePhoto } from './ProfilePhoto'
import { saveEmailPreferences } from '../notifications/emails'
import './WelcomeStep.css'

type Department = { id: string; name: string; tagline: string; image: string | null; hue: string | null }

/**
 * Shown once, the first time someone opens Oasis Connect: a photo, and the departments they
 * serve in. Each department they pick asks its leader to confirm them, which makes them a worker.
 */
export function WelcomeStep() {
  const { user, request, updateProfile } = useAuth()
  const [departments, setDepartments] = useState<Department[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [chosen, setChosen] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  // Asked once here: the weekly summary and event reminders by email (off unless ticked).
  const [emails, setEmails] = useState(false)

  useEffect(() => {
    let active = true
    request<Department[]>('departments/public')
      .then((items) => { if (active) setDepartments(items) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [request])

  if (!user?.profile) return null
  // The account owner is already in every department, so there's nothing to ask.
  const owner = user.isSuperAdmin === true
  const toggle = (id: string) => setChosen((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  async function finish(skip: boolean) {
    if (busy) return
    setBusy(true)
    try {
      const picked = skip ? [] : chosen
      const results = await Promise.allSettled(picked.map((id) => request(`departments/${encodeURIComponent(id)}/join`, 'POST')))
      const missed = picked.filter((_, index) => results[index].status === 'rejected')
      if (!skip && emails) await saveEmailPreferences({ weeklySummary: true, eventReminders: true }).catch(() => toast.error('Your email choice wasn’t saved. You can turn it on in your profile.'))
      const { onboardedAt } = await request<{ onboardedAt: string }>('members/me/onboarding', 'POST')
      updateProfile({ onboardedAt })
      if (missed.length) {
        const names = departments?.filter((item) => missed.includes(item.id)).map((item) => item.name).join(', ')
        toast.error(`We couldn’t send your request to ${names}. You can ask again from Departments.`)
      } else if (picked.length) {
        toast.success(picked.length === 1 ? 'Request sent. The department leader will confirm you.' : 'Requests sent. Each department leader will confirm you.')
      } else toast.success('Welcome to Oasis Connect!')
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Something went wrong. Please try again.')
    } finally { setBusy(false) }
  }

  return <div className="welcome-step">
    <header className="welcome-step-head">
      <p className="welcome-step-eyebrow">Welcome</p>
      <h1>Welcome to Oasis Connect, {user.profile.firstName}!</h1>
      <p>{owner ? 'Add a photo so the church family can recognise you. You can change it later.' : 'Two quick things so the church family can find you. You can change both later.'}</p>
    </header>

    <ProfilePhoto />

    {!owner && <section className="welcome-serve" aria-labelledby="welcome-serve-title">
      <span className="welcome-serve-icon" aria-hidden="true"><HandHeart size={22} /></span>
      <div>
        <h2 id="welcome-serve-title">Do you serve in a department?</h2>
        <p>Pick every department you serve in at Oasis of Life. Each leader will confirm you, and you’ll get a notification when they do.</p>
      </div>
      {failed ? <p role="alert" className="welcome-serve-wide">Departments couldn’t be loaded. You can ask to join them later from Departments.</p>
        : !departments ? <div className="welcome-serve-wide"><Loading>Loading departments…</Loading></div>
          : <ul className="welcome-departments welcome-serve-wide">{departments.map((department) => {
            const on = chosen.includes(department.id)
            return <li key={department.id}>
              <button type="button" aria-pressed={on} disabled={busy} onClick={() => toggle(department.id)}>
                <GroupCover group={{ id: department.id, name: department.name, tagline: department.tagline, image: department.image ?? '', hue: department.hue ?? '' }} className="welcome-department-cover" />
                <span><strong>{department.name}</strong>{department.tagline && <small>{department.tagline}</small>}</span>
                <span className="welcome-department-check" aria-hidden="true">{on && <Check size={15} strokeWidth={3} />}</span>
              </button>
            </li>
          })}</ul>}
    </section>}

    <label className="welcome-emails">
      <input type="checkbox" checked={emails} disabled={busy} onChange={(event) => setEmails(event.target.checked)} />
      <span><strong>Email me a weekly summary and event reminders</strong><small>What’s on each week, and a reminder the day before events. You can change this any time in your profile.</small></span>
    </label>

    <footer className="welcome-step-actions">
      <button className="btn" type="button" disabled={busy} onClick={() => { void finish(false) }}>
        {busy ? 'Saving…' : owner ? 'Continue' : chosen.length ? `Ask to join ${chosen.length === 1 ? '1 department' : `${chosen.length} departments`}` : 'I don’t serve yet. Continue'}
      </button>
      <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => { void finish(true) }}>Skip for now</button>
    </footer>
  </div>
}
