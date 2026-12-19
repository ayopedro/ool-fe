import type { AdminDashboard } from '../../dashboard';
import { shortDate } from '../../dashboardFormat';
import { MiniColumns } from '../MiniColumns';
import { OverviewPanel } from './OverviewPanel';

/** People new to Oasis Connect. Only for admins who can see member records. */
export function EngagementPanel({
  engagement,
}: {
  engagement: NonNullable<AdminDashboard['engagement']>;
}) {
  return (
    <OverviewPanel
      id="engagement-title"
      title="New people"
      subtitle="Starting to use Oasis Connect"
    >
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
    </OverviewPanel>
  );
}
