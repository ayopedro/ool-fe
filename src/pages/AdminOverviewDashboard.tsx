import { useEffect, useState } from 'react'
import { Loading } from '../components/Loading'
import { eventTiming } from '../content/events'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowRight, Cake, CalendarDays, CheckCircle2, Heart, Megaphone, MessageSquareText, Sparkles, UserCheck, Users } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { getAdminDashboard } from '../admin/dashboard'
import type { AdminDashboard } from '../admin/dashboard'
import { BarList, SegmentedBar, StackedColumns } from '../components/Charts'
import { greetingFor } from '../feed/celebrations'
import { canSeeAdminLink } from '../auth/navigationAccess'
import './AdminDashboard.css'
import './AdminOverviewDashboard.css'

const activitySeries = [
  { key: 'posts' as const, label: 'Member posts', color: '#0f8a6a' },
  { key: 'recognitions' as const, label: 'Recognitions', color: '#e09a1e' },
  { key: 'testimonies' as const, label: 'Testimonies', color: '#6a4ce2' },
]
const ageOrder = ['UNDER_18', 'AGE_18_24', 'AGE_25_34', 'AGE_35_44', 'AGE_45_54', 'AGE_55_PLUS']
const ageLabels: Record<string, string> = { UNDER_18: 'Under 18', AGE_18_24: '18–24', AGE_25_34: '25–34', AGE_35_44: '35–44', AGE_45_54: '45–54', AGE_55_PLUS: '55+' }
const genderLabels: Record<string, string> = { FEMALE: 'Female', MALE: 'Male', UNSPECIFIED: 'Not specified' }

const shortDate = (value: string) => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`))
const relative = (value: string) => {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 1440) return `${Math.round(minutes / 60)} h ago`
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(new Date(value))
}
const humanise = (action: string) => {
  const text = action.replaceAll('_', ' ').replace(/\b(admin|member) /, '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function StatTile({ label, value, note, icon: Icon, hero = false }: { label: string; value: number | string; note?: string; icon: typeof Users; hero?: boolean }) {
  return <article className={`overview-stat${hero ? ' is-hero' : ''}`}>
    <span className="overview-stat-icon" aria-hidden="true"><Icon size={18} /></span>
    <span className="overview-stat-label">{label}</span>
    <strong>{typeof value === 'number' ? value.toLocaleString() : value}</strong>
    {note && <small>{note}</small>}
  </article>
}

export function AdminOverviewDashboard() {
  const { user, loading } = useAuth()
  const [data, setData] = useState<AdminDashboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [now] = useState(() => new Date())

  useEffect(() => {
    if (loading || !user) return
    let active = true
    getAdminDashboard().then((value) => { if (active) { setData(value); setError(null) } })
      .catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : 'The overview could not be loaded.') })
    return () => { active = false }
  }, [loading, user, attempt])

  const firstName = user?.profile?.firstName
  const attentionTotal = data?.attention.reduce((sum, item) => sum + item.count, 0) ?? 0
  const thisWeek = data?.activity.at(-1)
  const lastWeek = data?.activity.at(-2)
  const weekTotal = thisWeek ? thisWeek.posts + thisWeek.recognitions + thisWeek.testimonies : 0
  const lastWeekTotal = lastWeek ? lastWeek.posts + lastWeek.recognitions + lastWeek.testimonies : 0
  const delta = weekTotal - lastWeekTotal

  return <div className="admin-page overview">
    <header className="overview-hero">
      <div>
        <p className="overview-date">{new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(now)}</p>
        <h1>{greetingFor(now)}{firstName ? `, ${firstName}` : ''}</h1>
        <p>{!data ? 'Here’s what’s happening across the church family.' : attentionTotal > 0 ? `${attentionTotal} ${attentionTotal === 1 ? 'thing needs' : 'things need'} your attention today.` : 'You’re all caught up. Here’s how the church family is doing.'}</p>
      </div>
      {canSeeAdminLink('/admin/members', loading ? null : user) && <Link to="/admin/members" className="overview-hero-link">Explore members <ArrowRight size={16} aria-hidden="true" /></Link>}
    </header>

    {error ? <div className="admin-empty-state" role="alert"><h2>The overview could not be loaded</h2><p>{error}</p><button className="btn btn-small" type="button" onClick={() => { setError(null); setAttempt((n) => n + 1) }}>Try again</button></div>
      : !data ? <Loading>Loading the overview…</Loading> : <>
        <section className="overview-stats" aria-label="At a glance">
          {data.members && <StatTile hero label="Members" value={data.members.total} note={`${data.members.active.toLocaleString()} active`} icon={Users} />}
          {data.members && <StatTile label="Signed in this week" value={data.members.lastSeen.week} note={data.members.total ? `${Math.round((data.members.lastSeen.week / data.members.total) * 100)}% of members` : undefined} icon={UserCheck} />}
          <StatTile label="Shared this week" value={weekTotal} note={delta === 0 ? 'Same as last week' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} vs last week`} icon={Sparkles} />
          <StatTile label="Needs attention" value={attentionTotal} note={attentionTotal ? 'Across your areas' : 'All clear'} icon={attentionTotal ? AlertCircle : CheckCircle2} />
        </section>

        <div className="overview-grid">
          <section className="admin-panel overview-panel overview-span-2" aria-labelledby="activity-title">
            <div className="overview-panel-head"><div><h2 id="activity-title">Community activity</h2><p>Posts, recognitions and testimonies shared each week</p></div></div>
            <StackedColumns title="Community activity by week" data={data.activity} series={activitySeries} labelFor={shortDate} />
          </section>

          <section className="admin-panel overview-panel" aria-labelledby="attention-title">
            <div className="overview-panel-head"><div><h2 id="attention-title">Needs attention</h2><p>Waiting on you and your team</p></div></div>
            {data.attention.length === 0 ? <p className="chart-empty">Nothing in your areas right now.</p> : <ul className="overview-attention">
              {data.attention.map((item) => <li key={item.key}><Link to={item.href}>
                <span className={`overview-count${item.count ? ' has-items' : ''}`}>{item.count}</span>
                <span>{item.label}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link></li>)}
            </ul>}
          </section>

          {data.members && <section className="admin-panel overview-panel" aria-labelledby="membership-title">
            <div className="overview-panel-head"><div><h2 id="membership-title">Membership</h2><p>Account status</p></div></div>
            <SegmentedBar label="Membership status" parts={[
              { label: 'Active', value: data.members.active, color: '#0f8a6a', ink: 'light' },
              { label: 'Inactive', value: data.members.inactive, color: '#cbc3d0', ink: 'dark' },
              { label: 'Suspended', value: data.members.suspended, color: '#c4314b', ink: 'light' },
            ]} />
            <h3 className="overview-subhead">Last signed in</h3>
            <BarList label="Members by last sign-in" emptyText="No sign-ins yet." items={[
              { label: 'This week', value: data.members.lastSeen.week },
              { label: 'This month', value: data.members.lastSeen.month },
              { label: '1–3 months', value: data.members.lastSeen.quarter },
              { label: 'Over 3 months', value: data.members.lastSeen.older },
              { label: 'Never', value: data.members.lastSeen.never },
            ]} />
          </section>}

          {data.members && <section className="admin-panel overview-panel" aria-labelledby="people-title">
            <div className="overview-panel-head"><div><h2 id="people-title">Who we are</h2><p>Age bands include only members who share them</p></div></div>
            <h3 className="overview-subhead">Gender</h3>
            <BarList label="Members by gender" emptyText="No gender data yet." items={[...data.members.gender].sort((a, b) => b._count._all - a._count._all).map((item) => ({ label: genderLabels[item.gender] ?? item.gender, value: item._count._all }))} />
            <h3 className="overview-subhead">Age</h3>
            <BarList label="Members by age band" emptyText="No dates of birth added yet." items={ageOrder.map((band) => ({ label: ageLabels[band], value: data.members?.ageBands.find((item) => item.ageBand === band)?._count._all ?? 0 }))} />
          </section>}

          <section className="admin-panel overview-panel" aria-labelledby="coming-title">
            <div className="overview-panel-head"><div><h2 id="coming-title">Coming up</h2><p>The next two weeks</p></div>{canSeeAdminLink('/admin/events', user) && <Link to="/admin/events">Events</Link>}</div>
            {data.upcomingEvents.length === 0 && data.celebrations.length === 0 ? <p className="chart-empty">Nothing scheduled yet.</p> : <ul className="overview-feed">
              {data.upcomingEvents.map((event) => <li key={event.id}><span className="overview-feed-icon is-event" aria-hidden="true"><CalendarDays size={16} /></span><div><strong>{event.title}</strong><span>{eventTiming(event.date).today ? 'Today' : shortDate(event.date)}{event.location ? ` · ${event.location}` : ''}</span></div></li>)}
              {data.celebrations.map((item) => <li key={`${item.memberId}-${item.type}`}><span className={`overview-feed-icon ${item.type === 'BIRTHDAY' ? 'is-birthday' : 'is-wedding'}`} aria-hidden="true">{item.type === 'BIRTHDAY' ? <Cake size={16} /> : <Heart size={16} />}</span><div><strong>{item.name}</strong><span>{item.type === 'BIRTHDAY' ? 'Birthday' : 'Wedding anniversary'} · {item.daysAway === 0 ? 'Today' : item.daysAway === 1 ? 'Tomorrow' : shortDate(item.date)}</span></div></li>)}
            </ul>}
          </section>

          <section className="admin-panel overview-panel" aria-labelledby="updates-title">
            <div className="overview-panel-head"><div><h2 id="updates-title">Latest updates</h2><p>{data.recentActivity ? 'Announcements and admin activity' : 'Recent announcements'}</p></div>{data.recentActivity && <Link to="/admin/audit">Audit log</Link>}</div>
            <ul className="overview-feed">
              {data.announcements.map((item) => <li key={item.id}><span className="overview-feed-icon is-announcement" aria-hidden="true"><Megaphone size={16} /></span><div><strong>{item.title}</strong><span>Announcement{item.publishedAt ? ` · ${relative(item.publishedAt)}` : ''}</span></div></li>)}
              {data.recentActivity?.map((item) => <li key={item.id}><span className="overview-feed-icon" aria-hidden="true"><MessageSquareText size={16} /></span><div><strong>{humanise(item.action)}</strong><span>{item.actor} · {relative(item.createdAt)}</span></div></li>)}
              {!data.announcements.length && !data.recentActivity?.length && <li className="chart-empty">No recent updates.</li>}
            </ul>
          </section>
        </div>
      </>}
  </div>
}
