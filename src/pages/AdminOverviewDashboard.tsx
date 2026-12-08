import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { eventTiming } from '../content/events';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Cake,
  CalendarDays,
  CheckCircle2,
  Heart,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { getAdminDashboard } from '../admin/dashboard';
import type { AdminDashboard } from '../admin/dashboard';
import { BarList, SegmentedBar, StackedColumns } from '../components/Charts';
import { greetingFor } from '../feed/celebrations';
import { canSeeAdminLink } from '../auth/navigationAccess';
import { ActivityFeed } from '../admin/ActivityFeed';
import type { ActivityItem } from '../admin/ActivityFeed';
import './AdminDashboard.css';
import './AdminOverviewDashboard.css';

const activitySeries = [
  { key: 'posts' as const, label: 'Member posts', color: '#0f8a6a' },
  { key: 'recognitions' as const, label: 'Recognitions', color: '#e09a1e' },
  { key: 'testimonies' as const, label: 'Testimonies', color: '#6a4ce2' },
];
const ageOrder = ['UNDER_18', 'AGE_18_24', 'AGE_25_34', 'AGE_35_44', 'AGE_45_54', 'AGE_55_PLUS'];
const ageLabels: Record<string, string> = {
  UNDER_18: 'Under 18',
  AGE_18_24: '18–24',
  AGE_25_34: '25–34',
  AGE_35_44: '35–44',
  AGE_45_54: '45–54',
  AGE_55_PLUS: '55+',
};
const genderLabels: Record<string, string> = {
  FEMALE: 'Female',
  MALE: 'Male',
  UNSPECIFIED: 'Not specified',
};

const shortDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(
    new Date(`${value}T12:00:00`),
  );
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const dayLabel = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${value}T12:00:00`));

function StatTile({
  label,
  value,
  note,
  icon: Icon,
  hero = false,
  meter,
}: {
  label: string;
  value: number | string;
  note?: string;
  icon: typeof Users;
  hero?: boolean;
  meter?: number;
}) {
  return (
    <article className={`overview-stat${hero ? ' is-hero' : ''}`}>
      <span className="overview-stat-top">
        <span className="overview-stat-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="overview-stat-label">{label}</span>
      </span>
      <strong>{typeof value === 'number' ? value.toLocaleString() : value}</strong>
      {meter !== undefined && (
        <span className="overview-meter" aria-hidden="true">
          <span style={{ width: `${Math.min(100, Math.max(0, meter))}%` }} />
        </span>
      )}
      {note && <small>{note}</small>}
    </article>
  );
}

/** A small row of columns for a narrow panel, each with its value and a label underneath. */
function MiniColumns({
  items,
  label,
}: {
  items: { label: string; value: number; title: string }[];
  label: string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ol className="mini-columns" aria-label={label}>
      {items.map((item, index) => (
        <li key={item.label} title={item.title}>
          <span className="mini-columns-value">{item.value}</span>
          <span className="mini-columns-bar" aria-hidden="true">
            <span
              style={{
                height: `${Math.max(item.value ? 6 : 2, (item.value / max) * 100)}%`,
              }}
            />
          </span>
          <span
            className={`mini-columns-label${index % 2 && index !== items.length - 1 ? ' is-quiet' : ''}`}
          >
            {item.label}
          </span>
          <span className="sr-only">{item.title}</span>
        </li>
      ))}
    </ol>
  );
}

export function AdminOverviewDashboard() {
  const { user, loading } = useAuth();
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [now] = useState(() => new Date());

  useEffect(() => {
    if (loading || !user) return;
    let active = true;
    getAdminDashboard()
      .then((value) => {
        if (active) {
          setData(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error ? failure.message : 'The overview could not be loaded.',
          );
      });
    return () => {
      active = false;
    };
  }, [loading, user, attempt]);

  const firstName = user?.profile?.firstName;
  const attentionTotal = data?.attention.reduce((sum, item) => sum + item.count, 0) ?? 0;
  const thisWeek = data?.activity.at(-1);
  const lastWeek = data?.activity.at(-2);
  const weekTotal = thisWeek ? thisWeek.posts + thisWeek.recognitions + thisWeek.testimonies : 0;
  const lastWeekTotal = lastWeek
    ? lastWeek.posts + lastWeek.recognitions + lastWeek.testimonies
    : 0;
  const delta = weekTotal - lastWeekTotal;
  const engagement = data?.engagement ?? null;
  // Admin activity (with audit access) plus published announcements, newest first.
  const updates: ActivityItem[] = data
    ? [
        ...(data.recentActivity ?? []).map((item) => ({ ...item })),
        ...data.announcements
          .filter((item) => item.publishedAt)
          .map((item) => ({
            id: `announcement-${item.id}`,
            action: 'announcement_publish',
            actor: 'The church',
            target: item.title,
            createdAt: item.publishedAt as string,
            href: `/announcements/${item.id}`,
          })),
      ]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 12)
    : [];

  return (
    <div className="admin-page overview">
      <header className="overview-hero">
        <div>
          <p className="overview-date">
            {new Intl.DateTimeFormat(undefined, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            }).format(now)}
          </p>
          <h1>
            {greetingFor(now)}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p>
            {!data
              ? 'Here’s what’s happening across the church family.'
              : attentionTotal > 0
                ? `${attentionTotal} ${attentionTotal === 1 ? 'thing needs' : 'things need'} your attention today.`
                : 'You’re all caught up. Here’s how the church family is doing.'}
          </p>
        </div>
        {canSeeAdminLink('/admin/members', loading ? null : user) && (
          <Link to="/admin/members" className="overview-hero-link">
            Explore members <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </header>

      {error ? (
        <div className="admin-empty-state" role="alert">
          <h2>The overview could not be loaded</h2>
          <p>{error}</p>
          <button
            className="btn btn-small"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !data ? (
        <Loading>Loading the overview…</Loading>
      ) : (
        <>
          <section className="overview-stats" aria-label="At a glance">
            {data.members && (
              <StatTile
                hero
                label="Members"
                value={data.members.total}
                note={
                  engagement
                    ? `${engagement.joinedThisMonth} started using Oasis Connect this month`
                    : `${data.members.active.toLocaleString()} active`
                }
                icon={Users}
              />
            )}
            {engagement && (
              <StatTile
                label="Active today"
                value={engagement.activeToday}
                note={`${percent(engagement.activeToday, engagement.members)}% of members`}
                icon={Activity}
                meter={percent(engagement.activeToday, engagement.members)}
              />
            )}
            {engagement && (
              <StatTile
                label="Active this week"
                value={engagement.activeWeek}
                note={`${percent(engagement.activeWeek, engagement.members)}% of members`}
                icon={UserCheck}
                meter={percent(engagement.activeWeek, engagement.members)}
              />
            )}
            {engagement && (
              <StatTile
                label="Monthly active rate"
                value={`${percent(engagement.activeMonth, engagement.members)}%`}
                note={`${engagement.activeMonth.toLocaleString()} of ${engagement.members.toLocaleString()} members in 30 days`}
                icon={TrendingUp}
                meter={percent(engagement.activeMonth, engagement.members)}
              />
            )}
            {!engagement && (
              <StatTile
                label="Shared this week"
                value={weekTotal}
                note={
                  delta === 0
                    ? 'Same as last week'
                    : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} vs last week`
                }
                icon={Sparkles}
              />
            )}
            <StatTile
              label="Needs attention"
              value={attentionTotal}
              note={attentionTotal ? 'Across your areas' : 'All clear'}
              icon={attentionTotal ? AlertCircle : CheckCircle2}
            />
          </section>

          <div className="overview-grid">
            {engagement && (
              <section
                className="admin-panel overview-panel overview-span-2"
                aria-labelledby="active-title"
              >
                <div className="overview-panel-head">
                  <div>
                    <h2 id="active-title">Members using Oasis Connect</h2>
                    <p>People who signed in or came back each day, last 30 days</p>
                  </div>
                  <span className="overview-badge">
                    {engagement.activeMonth.toLocaleString()} this month
                  </span>
                </div>
                <StackedColumns
                  title="Active members per day"
                  data={engagement.daily.map((day) => ({
                    weekStart: day.date,
                    active: day.active,
                  }))}
                  series={[
                    {
                      key: 'active',
                      label: 'Active members',
                      color: '#6a4ce2',
                    },
                  ]}
                  labelFor={shortDate}
                  labelEvery={5}
                  periodLabel="Day"
                  titleFor={dayLabel}
                  notesFor={(index) => [
                    `${engagement.daily[index].signIns} ${engagement.daily[index].signIns === 1 ? 'sign-in' : 'sign-ins'}`,
                  ]}
                />
              </section>
            )}

            <section className="admin-panel overview-panel" aria-labelledby="attention-title">
              <div className="overview-panel-head">
                <div>
                  <h2 id="attention-title">Needs attention</h2>
                  <p>Waiting on you and your team</p>
                </div>
              </div>
              {data.attention.length === 0 ? (
                <p className="chart-empty">Nothing in your areas right now.</p>
              ) : (
                <ul className="overview-attention">
                  {data.attention.map((item) => (
                    <li key={item.key}>
                      <Link to={item.href}>
                        <span className={`overview-count${item.count ? ' has-items' : ''}`}>
                          {item.count}
                        </span>
                        <span>{item.label}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section
              className="admin-panel overview-panel overview-span-2"
              aria-labelledby="activity-title"
            >
              <div className="overview-panel-head">
                <div>
                  <h2 id="activity-title">Community activity</h2>
                  <p>Posts, recognitions and testimonies shared each week</p>
                </div>
              </div>
              <StackedColumns
                title="Community activity by week"
                data={data.activity}
                series={activitySeries}
                labelFor={shortDate}
              />
            </section>

            <section className="admin-panel overview-panel" aria-labelledby="engagement-title">
              <div className="overview-panel-head">
                <div>
                  <h2 id="engagement-title">Engagement</h2>
                  <p>New people and Bible trivia</p>
                </div>
              </div>
              {engagement && (
                <>
                  <div className="overview-pair">
                    <div>
                      <span className="overview-pair-value">{engagement.joinedThisMonth}</span>
                      <span>new to Oasis Connect this month</span>
                    </div>
                    <div>
                      <span className="overview-pair-value">{engagement.joinedLastMonth}</span>
                      <span>last month</span>
                    </div>
                  </div>
                  <h3 className="overview-subhead">First signed in, by week</h3>
                  <MiniColumns
                    label="Members by first day in Oasis Connect, by week"
                    items={engagement.joined.map((week) => ({
                      label: shortDate(week.weekStart),
                      value: week.count,
                      title: `Week of ${shortDate(week.weekStart)}: ${week.count} new`,
                    }))}
                  />
                </>
              )}
              <h3 className="overview-subhead">
                <BookOpenCheck size={14} aria-hidden="true" /> Bible trivia today
              </h3>
              <div className="overview-pair">
                <div>
                  <span className="overview-pair-value">{data.trivia.answeredToday}</span>
                  <span>
                    answered today
                    {data.trivia.answeredToday
                      ? `, ${percent(data.trivia.correctToday, data.trivia.answeredToday)}% right`
                      : ''}
                  </span>
                </div>
                <div>
                  <span className="overview-pair-value">{data.trivia.playersThisWeek}</span>
                  <span>played this week</span>
                </div>
              </div>
            </section>

            {data.members && (
              <section className="admin-panel overview-panel" aria-labelledby="membership-title">
                <div className="overview-panel-head">
                  <div>
                    <h2 id="membership-title">Membership</h2>
                    <p>Account status</p>
                  </div>
                </div>
                <SegmentedBar
                  label="Membership status"
                  parts={[
                    {
                      label: 'Active',
                      value: data.members.active,
                      color: '#0f8a6a',
                      ink: 'light',
                    },
                    {
                      label: 'Inactive',
                      value: data.members.inactive,
                      color: '#cbc3d0',
                      ink: 'dark',
                    },
                    {
                      label: 'Suspended',
                      value: data.members.suspended,
                      color: '#c4314b',
                      ink: 'light',
                    },
                  ]}
                />
                <h3 className="overview-subhead">Last signed in</h3>
                <BarList
                  label="Members by last sign-in"
                  emptyText="No sign-ins yet."
                  items={[
                    { label: 'This week', value: data.members.lastSeen.week },
                    { label: 'This month', value: data.members.lastSeen.month },
                    {
                      label: '1–3 months',
                      value: data.members.lastSeen.quarter,
                    },
                    {
                      label: 'Over 3 months',
                      value: data.members.lastSeen.older,
                    },
                    { label: 'Never', value: data.members.lastSeen.never },
                  ]}
                />
              </section>
            )}

            {data.members && (
              <section className="admin-panel overview-panel" aria-labelledby="people-title">
                <div className="overview-panel-head">
                  <div>
                    <h2 id="people-title">Who we are</h2>
                    <p>Age bands include only members who share them</p>
                  </div>
                </div>
                <h3 className="overview-subhead">Gender</h3>
                <BarList
                  label="Members by gender"
                  emptyText="No gender data yet."
                  items={[...data.members.gender]
                    .sort((a, b) => b._count._all - a._count._all)
                    .map((item) => ({
                      label: genderLabels[item.gender] ?? item.gender,
                      value: item._count._all,
                    }))}
                />
                <h3 className="overview-subhead">Age</h3>
                <BarList
                  label="Members by age band"
                  emptyText="No dates of birth added yet."
                  items={ageOrder.map((band) => ({
                    label: ageLabels[band],
                    value:
                      data.members?.ageBands.find((item) => item.ageBand === band)?._count._all ??
                      0,
                  }))}
                />
              </section>
            )}

            <section className="admin-panel overview-panel" aria-labelledby="coming-title">
              <div className="overview-panel-head">
                <div>
                  <h2 id="coming-title">Coming up</h2>
                  <p>The next two weeks</p>
                </div>
                {canSeeAdminLink('/admin/events', user) && <Link to="/admin/events">Events</Link>}
              </div>
              {data.upcomingEvents.length === 0 && data.celebrations.length === 0 ? (
                <p className="chart-empty">Nothing scheduled yet.</p>
              ) : (
                <ul className="overview-feed">
                  {data.upcomingEvents.map((event) => (
                    <li key={event.id}>
                      <span className="overview-feed-icon is-event" aria-hidden="true">
                        <CalendarDays size={16} />
                      </span>
                      <div>
                        <strong>{event.title}</strong>
                        <span>
                          {eventTiming(event.date).today ? 'Today' : shortDate(event.date)}
                          {event.location ? ` · ${event.location}` : ''}
                        </span>
                      </div>
                    </li>
                  ))}
                  {data.celebrations.map((item) => (
                    <li key={`${item.memberId}-${item.type}`}>
                      <span
                        className={`overview-feed-icon ${item.type === 'BIRTHDAY' ? 'is-birthday' : 'is-wedding'}`}
                        aria-hidden="true"
                      >
                        {item.type === 'BIRTHDAY' ? <Cake size={16} /> : <Heart size={16} />}
                      </span>
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          {item.type === 'BIRTHDAY' ? 'Birthday' : 'Wedding anniversary'} ·{' '}
                          {item.daysAway === 0
                            ? 'Today'
                            : item.daysAway === 1
                              ? 'Tomorrow'
                              : shortDate(item.date)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section
              className="admin-panel overview-panel overview-span-3"
              aria-labelledby="updates-title"
            >
              <div className="overview-panel-head">
                <div>
                  <h2 id="updates-title">Latest updates</h2>
                  <p>
                    {data.recentActivity
                      ? 'What people have been doing across the church workspace'
                      : 'Recent announcements'}
                  </p>
                </div>
                {data.recentActivity && <Link to="/admin/audit">Full audit log</Link>}
              </div>
              <ActivityFeed items={updates} empty="No recent updates." />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
