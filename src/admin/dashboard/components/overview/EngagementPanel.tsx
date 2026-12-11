import { BookOpenCheck } from 'lucide-react';
import type { AdminDashboard } from '../../dashboard';
import { percent, shortDate } from '../../dashboardFormat';
import { MiniColumns } from '../MiniColumns';
import { OverviewPanel } from './OverviewPanel';

/** New people, and how many played Bible trivia. */
export function EngagementPanel({ data }: { data: AdminDashboard }) {
  const { engagement, trivia } = data;
  return (
    <OverviewPanel id="engagement-title" title="Engagement" subtitle="New people and Bible trivia">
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
          <span className="overview-pair-value">{trivia.answeredToday}</span>
          <span>
            answered today
            {trivia.answeredToday
              ? `, ${percent(trivia.correctToday, trivia.answeredToday)}% right`
              : ''}
          </span>
        </div>
        <div>
          <span className="overview-pair-value">{trivia.playersThisWeek}</span>
          <span>played this week</span>
        </div>
      </div>
    </OverviewPanel>
  );
}
