import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { church } from '../data/site'
import './AdminDashboard.css'

export function AdminSettings() {
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><h1>Settings</h1><p>Church details and workspace configuration.</p></div></div>
      <div className="admin-settings-grid">
        <section className="admin-panel admin-settings-section">
          <h2>Church profile</h2><p>Details shown across the website.</p>
          <dl><div><dt>Church name</dt><dd>{church.name}</dd></div><div><dt>Location</dt><dd>{church.address}</dd></div><div><dt>Phone</dt><dd>{church.phone}</dd></div></dl>
          <p className="admin-settings-note">Profile details are read-only in this preview.</p>
        </section>
        <section className="admin-panel admin-settings-section">
          <h2>Workspace</h2><p>Explore settings for your team and services.</p>
          <div className="admin-settings-links">
            <Link to="/admin/access"><span><strong>Roles & access</strong><small>Review example module permissions</small></span><ArrowRight size={17} aria-hidden="true" /></Link>
            <Link to="/admin/livestream"><span><strong>Livestream</strong><small>Preview broadcast settings</small></span><ArrowRight size={17} aria-hidden="true" /></Link>
            <Link to="/admin/content"><span><strong>Website content</strong><small>Explore the content editor</small></span><ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    </div>
  )
}
