import { useState } from 'react';
import { Gavel } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { Pagination } from '../../../common/components/Pagination';
import { OUTCOME_LABELS, reasonLabel } from '../../../common/safety/api/safety';
import type { AdminReport } from '../../../common/safety/api/safety';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/safety/components/safety.css';
import { date } from '../format';
import { ResolveDialog } from '../components/ResolveDialog';
import { useReports } from '../../../common/safety/queries';

/**
 * What members have reported. The app stores expect reports to be looked at
 * within a day, so the oldest open report comes first.
 */
export function AdminReports() {
  const { user } = useAuth();
  const canSuspend = hasAdminScope(user, 'member:suspend');
  const [status, setStatus] = useState<'OPEN' | 'RESOLVED'>('OPEN');
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<AdminReport | null>(null);

  const { data: result, error, reload } = useReports(status, page);

  function show(next: 'OPEN' | 'RESOLVED') {
    if (next === status) return;
    setPage(1);
    setStatus(next);
  }

  return (
    <div className="admin-page admin-card-list">
      <AdminPageHeader
        eyebrow="Community"
        title="Reports"
        description="Posts, comments and people that members have reported. Please look at each one within a day."
      />
      <div className="directory-filters" role="group" aria-label="Report status">
        <button type="button" aria-pressed={status === 'OPEN'} onClick={() => show('OPEN')}>
          To review{result && result.open > 0 ? ` (${result.open})` : ''}
        </button>
        <button type="button" aria-pressed={status === 'RESOLVED'} onClick={() => show('RESOLVED')}>
          Dealt with
        </button>
      </div>
      {error ? (
        <div className="admin-empty-state" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={reload}>
            Try again
          </button>
        </div>
      ) : !result ? (
        <Loading>Loading reports…</Loading>
      ) : result.data.length === 0 ? (
        <div className="admin-empty-state">
          <h2>{status === 'OPEN' ? 'All caught up' : 'Nothing yet'}</h2>
          <p>
            {status === 'OPEN'
              ? 'New reports will appear here, and you’ll get a notification.'
              : 'Reports you deal with will be kept here.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="report-queue">
            {result.data.map((report) => (
              <li key={report.id} className="report-card">
                <div className="report-card-top">
                  <div className="group-card-tags">
                    <span className="group-tag">{reasonLabel(report.reason)}</span>
                    {report.reportCount > 1 && (
                      <span className="group-tag">Reported by {report.reportCount} people</span>
                    )}
                    {!report.contentExists && <span className="group-tag">Already deleted</span>}
                    {report.reported?.suspended && (
                      <span className="admin-status-suspended group-tag">Suspended</span>
                    )}
                  </div>
                  <span className="report-meta">{date(report.createdAt)}</span>
                </div>
                <p className="report-meta">
                  {report.context}
                  {report.reported ? ` · by ${report.reported.displayName}` : ''}
                </p>
                <blockquote className="report-quote">{report.snapshot}</blockquote>
                <p className="report-meta">
                  Reported by {report.reporter.displayName}
                  {report.note ? `: “${report.note}”` : ''}
                </p>
                {report.status === 'RESOLVED' ? (
                  <p className="report-meta">
                    <span className="report-outcome">
                      {report.outcome ? OUTCOME_LABELS[report.outcome] : 'Dealt with'}
                    </span>
                    {report.resolvedBy ? ` by ${report.resolvedBy.displayName}` : ''}
                    {report.resolvedAt ? ` · ${date(report.resolvedAt)}` : ''}
                    {report.resolutionNote ? ` · ${report.resolutionNote}` : ''}
                  </p>
                ) : (
                  <div className="report-actions">
                    <button
                      className="btn btn-small"
                      type="button"
                      onClick={() => setReviewing(report)}
                    >
                      <Gavel size={16} aria-hidden="true" />
                      Deal with it
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            pageSize={20}
            onPage={setPage}
            label="Report pages"
          />
        </>
      )}
      {reviewing && (
        <ResolveDialog
          report={reviewing}
          canSuspend={canSuspend}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
