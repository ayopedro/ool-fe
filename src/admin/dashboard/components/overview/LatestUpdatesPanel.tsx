import { Link } from 'react-router-dom';
import type { AdminDashboard } from '../../dashboard';
import { ActivityFeed } from '../ActivityFeed';
import type { ActivityItem } from '../ActivityFeed';
import { OverviewPanel } from './OverviewPanel';

/** Admin activity (with audit access) plus published announcements, newest first. */
function latestUpdates(data: AdminDashboard): ActivityItem[] {
  return [
    ...(data.recentActivity ?? []).map((item) => ({ ...item })),
    ...(data.announcements ?? [])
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
    .slice(0, 12);
}

/** What has happened lately across the church workspace. */
export function LatestUpdatesPanel({ data }: { data: AdminDashboard }) {
  return (
    <OverviewPanel
      id="updates-title"
      span={3}
      title="Latest updates"
      subtitle={
        data.recentActivity
          ? 'What people have been doing across the church workspace'
          : 'Recently published announcements'
      }
      aside={data.recentActivity && <Link to="/admin/audit">Full audit log</Link>}
    >
      <ActivityFeed items={latestUpdates(data)} empty="No recent updates." />
    </OverviewPanel>
  );
}
