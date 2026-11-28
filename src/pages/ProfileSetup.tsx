import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, UserRound } from 'lucide-react'
import { LiveProfile } from '../members/LiveProfile'
import { useAuth } from '../auth/useAuth'
import './ProfileSetup.css'

export function ProfileSetup() {
  const { user } = useAuth()
  if (import.meta.env.VITE_MEMBERS_API_ENABLED === 'true') return <LiveProfile key={user?.id ?? 'anonymous'} />
  return <PreviewProfile />
}

function PreviewProfile() {
  const [examplePhone, setExamplePhone] = useState(false)
  const [emailUpdates, setEmailUpdates] = useState(true)
  const [groupUpdates, setGroupUpdates] = useState(true)
  const [directoryVisible, setDirectoryVisible] = useState(false)
  return (
    <div className="profile-setup">
      <Link to="/portal" className="link">← Back to the community wall</Link>
      <h1>Profile & settings</h1>
      <p>Explore your account details and preferences in one place.</p>
      <p className="profile-notice">Example profile only. Changes are temporary and no real information is accepted or saved.</p>
      <section className="profile-panel" aria-labelledby="profile-photo-title">
        <div><h2 id="profile-photo-title">Profile photo</h2><p>A photo can help your church community recognise you.</p></div>
        <div className="profile-photo-row">
          <span className="profile-photo-placeholder"><UserRound size={32} aria-hidden="true" /></span>
          <div><label className="profile-photo-label"><Camera size={17} aria-hidden="true" /> Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" disabled /></label><p className="profile-hint">Photo uploads are unavailable in this preview. No image is selected or saved.</p></div>
        </div>
      </section>
      <section className="profile-panel" aria-labelledby="profile-details-title">
        <h2 id="profile-details-title">Account details</h2>
        <div className="profile-fields">
          <label>First name<input value="Alex" readOnly /></label>
          <label>Last name<input value="Morgan" readOnly /></label>
          <label>Email address<input type="email" value="alex@example.com" readOnly /></label>
        </div>
      </section>
      <section className="profile-panel" aria-labelledby="profile-more-title">
        <h2 id="profile-more-title">Additional information</h2>
        <p>A phone number is optional.</p>
        <button type="button" className="profile-example-button" onClick={() => setExamplePhone(!examplePhone)}>{examplePhone ? 'Clear example phone number' : 'Add example phone number'}</button>
        <label>Phone number <span>(optional)</span><input type="tel" value={examplePhone ? '07700 900005' : ''} placeholder="Example phone number" readOnly /></label>
        <p className="profile-hint">This preview is not saved and does not update a real profile.</p>
      </section>
      <section className="profile-panel" aria-labelledby="profile-notifications-title">
        <div><h2 id="profile-notifications-title">Notification preferences</h2><p>Choose the updates you would like to receive.</p></div>
        <label className="profile-option"><span><strong>Church updates</strong><small>News and events from the church.</small></span><input type="checkbox" checked={emailUpdates} onChange={(event) => setEmailUpdates(event.target.checked)} /></label>
        <label className="profile-option"><span><strong>Group activity</strong><small>Updates from groups you belong to.</small></span><input type="checkbox" checked={groupUpdates} onChange={(event) => setGroupUpdates(event.target.checked)} /></label>
        <p className="profile-hint">Preview selections only. No notification preferences are saved or applied.</p>
      </section>
      <section className="profile-panel" aria-labelledby="profile-privacy-title">
        <div><h2 id="profile-privacy-title">Privacy</h2><p>Explore a possible member directory preference.</p></div>
        <label className="profile-option"><span><strong>Show my profile in the member directory</strong><small>This preview does not change profile visibility.</small></span><input type="checkbox" checked={directoryVisible} onChange={(event) => setDirectoryVisible(event.target.checked)} /></label>
        <p className="profile-hint">Real visibility settings require authentication and server-side enforcement.</p>
      </section>
      <section className="profile-panel" aria-labelledby="profile-security-title">
        <div><h2 id="profile-security-title">Account security</h2><p>Explore the password recovery journey.</p></div>
        <Link className="link" to="/forgot-password">Reset password →</Link>
      </section>
    </div>
  )
}
