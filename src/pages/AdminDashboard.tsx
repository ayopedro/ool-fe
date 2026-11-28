import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Settings, ShieldCheck } from 'lucide-react'
import { AdminMemberTable } from '../components/AdminMemberTable'
import { AdminDemographics } from '../components/AdminDemographics'
import { useContent } from '../content/ContentContext'
import { sampleMembers } from '../data/adminMembers'
import { LiveAdminDirectory, LiveAdminOverview } from '../members/LiveAdminMembers'
import { useAuth } from '../auth/useAuth'
import './AdminDashboard.css'

export function AdminOverview() {
  const { user } = useAuth()
  if (import.meta.env.VITE_MEMBERS_API_ENABLED === 'true') return <LiveAdminOverview key={user?.id ?? 'anonymous'} />
  return <PreviewAdminOverview />
}

function PreviewAdminOverview() {
  const { content: { groups, departments } } = useContent()
  const active = sampleMembers.filter((member) => member.status === 'Active').length
  const newMembers = sampleMembers.filter((member) => member.status === 'New').length
  const statuses = ['Active', 'New', 'Inactive'] as const
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div><p className="admin-overline">OASIS OF LIFE · SOUTHAMPTON</p><h1>Overview</h1><p>A clear view of your church community.</p></div>
        <Link className="admin-outline-button" to="/admin/members">Explore members <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <section className="admin-metrics" aria-label="Sample community summary">
        <article className="admin-metric"><span>Members</span><strong>{sampleMembers.length}</strong><small>In the sample directory</small></article>
        <article className="admin-metric"><span>Active members</span><strong>{active}</strong><small>Of {sampleMembers.length} sample members</small></article>
        <article className="admin-metric"><span>New members</span><strong>{newMembers}</strong><small>Marked new in the sample</small></article>
        <article className="admin-metric"><span>Groups & departments</span><strong>{groups.length + departments.length}</strong><small>{groups.length} groups · {departments.length} departments</small></article>
      </section>
      <div className="admin-overview-grid">
        <section className="admin-panel admin-directory-panel" aria-labelledby="overview-members">
          <div className="admin-panel-heading"><div><h2 id="overview-members">Member directory</h2><p>A look at your community · sample data</p></div><Link to="/admin/members">View all <ArrowRight size={14} aria-hidden="true" /></Link></div>
          <AdminMemberTable members={sampleMembers.slice(0, 3)} />
        </section>
        <section className="admin-panel admin-insights" aria-labelledby="membership-insights">
          <div className="admin-panel-heading"><div><h2 id="membership-insights">Membership insights</h2><p>Sample directory breakdown</p></div></div>
          <div className="admin-insight-total"><strong>{sampleMembers.length}</strong><span>people in this sample</span></div>
          <div className="admin-insight-list">{statuses.map((status) => {
            const count = sampleMembers.filter((member) => member.status === status).length
            return <div key={status}><span className={`admin-insight-dot admin-dot-${status.toLowerCase()}`} /><span>{status}</span><strong>{count}</strong></div>
          })}</div>
        </section>
      </div>
      <AdminDemographics />
      <section className="admin-quick-links" aria-label="Explore the workspace">
        <Link to="/admin/content"><span><FileText size={20} aria-hidden="true" /></span><div><strong>Church content</strong><small>Explore articles and updates</small></div><ArrowRight size={17} aria-hidden="true" /></Link>
        <Link to="/admin/access"><span><ShieldCheck size={20} aria-hidden="true" /></span><div><strong>Roles & access</strong><small>Explore example permissions</small></div><ArrowRight size={17} aria-hidden="true" /></Link>
        <Link to="/admin/settings"><span><Settings size={20} aria-hidden="true" /></span><div><strong>Workspace settings</strong><small>Church details and preferences</small></div><ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </div>
  )
}

export function AdminMembers() {
  const { user } = useAuth()
  if (import.meta.env.VITE_MEMBERS_API_ENABLED === 'true') return <LiveAdminDirectory key={user?.id ?? 'anonymous'} />
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><h1>Members</h1><p>Find and explore your church community.</p></div></div>
      <section className="admin-panel" aria-labelledby="members-title">
        <div className="admin-panel-heading"><div><h2 id="members-title">Member directory</h2><p>Example members for this preview</p></div></div>
        <AdminMemberTable members={sampleMembers} detailed />
      </section>
    </div>
  )
}
