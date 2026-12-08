import { Loading } from '../../components/Loading';
import { StackedColumns } from '../../components/StackedColumns';
import { useAuth } from '../../auth/useAuth';
import { useLoad } from '../../hooks/useLoad';
import { getAdminDashboard } from '../dashboard';
import { activitySeries, shortDate } from '../dashboardFormat';
import { OverviewHero } from '../components/overview/OverviewHero';
import { OverviewStats } from '../components/overview/OverviewStats';
import { OverviewPanel } from '../components/overview/OverviewPanel';
import { ActiveMembersPanel } from '../components/overview/ActiveMembersPanel';
import { AttentionPanel } from '../components/overview/AttentionPanel';
import { EngagementPanel } from '../components/overview/EngagementPanel';
import { MembershipPanel, WhoWeArePanel } from '../components/overview/MembershipPanels';
import { ComingUpPanel } from '../components/overview/ComingUpPanel';
import { LatestUpdatesPanel } from '../components/overview/LatestUpdatesPanel';
import './AdminDashboard.css';
import './AdminOverviewDashboard.css';

export function AdminOverviewDashboard() {
  const { user, loading } = useAuth();
  const { data, error, reload } = useLoad(
    ['admin', 'dashboard'],
    getAdminDashboard,
    'The overview could not be loaded.',
    { enabled: !loading && Boolean(user) },
  );
  const attention = data?.attention.reduce((sum, item) => sum + item.count, 0) ?? 0;

  return (
    <div className="admin-page overview">
      <OverviewHero attention={data ? attention : null} />
      {error ? (
        <div className="admin-empty-state" role="alert">
          <h2>The overview could not be loaded</h2>
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={reload}>
            Try again
          </button>
        </div>
      ) : !data ? (
        <Loading>Loading the overview…</Loading>
      ) : (
        <>
          <OverviewStats data={data} attention={attention} />
          <div className="overview-grid">
            {data.engagement && <ActiveMembersPanel engagement={data.engagement} />}
            <AttentionPanel items={data.attention} />
            <OverviewPanel
              id="activity-title"
              span={2}
              title="Community activity"
              subtitle="Posts, recognitions and testimonies shared each week"
            >
              <StackedColumns
                title="Community activity by week"
                data={data.activity}
                series={activitySeries}
                labelFor={shortDate}
              />
            </OverviewPanel>
            <EngagementPanel data={data} />
            {data.members && <MembershipPanel members={data.members} />}
            {data.members && <WhoWeArePanel members={data.members} />}
            <ComingUpPanel upcomingEvents={data.upcomingEvents} celebrations={data.celebrations} />
            <LatestUpdatesPanel data={data} />
          </div>
        </>
      )}
    </div>
  );
}
