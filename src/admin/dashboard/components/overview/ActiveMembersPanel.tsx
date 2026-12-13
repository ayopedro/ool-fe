import { StackedColumns } from '../../../components/StackedColumns';
import type { AdminDashboard } from '../../dashboard';
import { dayLabel, shortDate } from '../../dashboardFormat';
import { OverviewPanel } from './OverviewPanel';

type Engagement = NonNullable<AdminDashboard['engagement']>;

/** Members signing in each day over the last month. */
export function ActiveMembersPanel({ engagement }: { engagement: Engagement }) {
  return (
    <OverviewPanel
      id="active-title"
      span={2}
      title="Members using Oasis Connect"
      subtitle="People who signed in or came back each day, last 30 days"
      aside={
        <span className="overview-badge">{engagement.activeMonth.toLocaleString()} this month</span>
      }
    >
      <StackedColumns
        title="Active members per day"
        data={engagement.daily.map((day) => ({ weekStart: day.date, active: day.active }))}
        series={[{ key: 'active', label: 'Active members', color: '#3c1076' }]}
        labelFor={shortDate}
        labelEvery={5}
        periodLabel="Day"
        titleFor={dayLabel}
        notesFor={(index) => {
          const { signIns } = engagement.daily[index];
          return [`${signIns} ${signIns === 1 ? 'sign-in' : 'sign-ins'}`];
        }}
      />
    </OverviewPanel>
  );
}
