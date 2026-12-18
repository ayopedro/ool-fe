import { Loading } from '../../../common/components/Loading';
import { StackedColumns } from '../../components/StackedColumns';
import { useAuth } from '../../../common/auth/useAuth';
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
import { TriviaPanel } from '../components/overview/TriviaPanel';
import { hasAnyPanel } from '../overviewPanels';
import './AdminDashboard.css';
import './AdminOverviewDashboard.css';
import { useAdminDashboard } from '../queries';

/**
 * Every admin's home page. It shows only the panels their permissions cover: the API leaves out
 * the rest (see overviewPanels.ts).
 */
export function AdminOverviewDashboard() {
  const { user, loading } = useAuth();
  const { data, error, reload } = useAdminDashboard(!loading && Boolean(user));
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
          {!hasAnyPanel(data) ? (
            <div className="admin-empty-state">
              <h2>Nothing on your overview yet</h2>
              <p>
                Panels appear here for the areas you look after. Ask a super admin if you need
                access to more.
              </p>
            </div>
          ) : (
            <div className="overview-grid">
              {data.engagement && <ActiveMembersPanel engagement={data.engagement} />}
              {data.attention.length > 0 && <AttentionPanel items={data.attention} />}
              {data.activity && (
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
              )}
              {data.trivia && <TriviaPanel trivia={data.trivia} />}
              {data.engagement && <EngagementPanel engagement={data.engagement} />}
              {data.members && <MembershipPanel members={data.members} />}
              {data.members && <WhoWeArePanel members={data.members} />}
              {(data.upcomingEvents || data.celebrations) && (
                <ComingUpPanel
                  upcomingEvents={data.upcomingEvents}
                  celebrations={data.celebrations}
                />
              )}
              {(data.recentActivity || data.announcements) && <LatestUpdatesPanel data={data} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
