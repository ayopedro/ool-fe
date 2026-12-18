import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AdminDashboard } from '../../dashboard';
import { percent } from '../../dashboardFormat';
import { StatTile } from '../StatTile';

type Week = NonNullable<AdminDashboard['activity']>[number] | undefined;
const shared = (week: Week) => (week ? week.posts + week.recognitions + week.testimonies : 0);

/** The row of headline numbers. */
export function OverviewStats({ data, attention }: { data: AdminDashboard; attention: number }) {
  const engagement = data.engagement;
  const weekTotal = shared(data.activity?.at(-1));
  const delta = weekTotal - shared(data.activity?.at(-2));
  const hasAttention = data.attention.length > 0;
  if (!hasAttention && !data.members && !engagement && !data.activity) return null;
  return (
    <section className="overview-stats" aria-label="At a glance">
      {/* First, because it is the one number that asks someone to act. */}
      {hasAttention && (
        <StatTile
          label="Needs attention"
          value={attention}
          note={attention ? 'Across your areas' : 'All clear'}
          icon={attention ? AlertCircle : CheckCircle2}
          alert={attention > 0}
        />
      )}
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
        <>
          <StatTile
            label="Active today"
            value={engagement.activeToday}
            note={`${percent(engagement.activeToday, engagement.members)}% of members`}
            icon={Activity}
            meter={percent(engagement.activeToday, engagement.members)}
          />
          <StatTile
            label="Active this week"
            value={engagement.activeWeek}
            note={`${percent(engagement.activeWeek, engagement.members)}% of members`}
            icon={UserCheck}
            meter={percent(engagement.activeWeek, engagement.members)}
          />
          <StatTile
            label="Monthly active rate"
            value={`${percent(engagement.activeMonth, engagement.members)}%`}
            note={`${engagement.activeMonth.toLocaleString()} of ${engagement.members.toLocaleString()} members in 30 days`}
            icon={TrendingUp}
            meter={percent(engagement.activeMonth, engagement.members)}
          />
        </>
      )}
      {!engagement && data.activity && (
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
    </section>
  );
}
