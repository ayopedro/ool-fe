import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Gavel } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Loading } from '../components/Loading';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { getReports, OUTCOME_LABELS, reasonLabel, resolveReport } from '../safety/api';
import type { AdminReport, ReportPage } from '../safety/api';
import './AdminDashboard.css';
import '../safety/safety.css';

const date = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
const message = (failure: unknown, fallback: string) =>
  failure instanceof Error ? failure.message : fallback;

/**
 * What members have reported. The app stores expect reports to be looked at
 * within a day, so the oldest open report comes first.
 */
export function AdminReports() {
  const { user } = useAuth();
  const canSuspend = hasAdminScope(user, 'member:suspend');
  const [status, setStatus] = useState<'OPEN' | 'RESOLVED'>('OPEN');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ReportPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [reviewing, setReviewing] = useState<AdminReport | null>(null);

  useEffect(() => {
    let active = true;
    getReports(status, page)
      .then((data) => {
        if (active) {
          setResult(data);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Reports could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [status, page, attempt]);

  function show(next: 'OPEN' | 'RESOLVED') {
    if (next === status) return;
    setResult(null);
    setPage(1);
    setStatus(next);
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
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
            setAttempt((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}

function ResolveDialog({
  report,
  canSuspend,
  onClose,
  onDone,
}: {
  report: AdminReport;
  canSuspend: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const removable = report.kind !== 'MEMBER' && report.contentExists;
  const person = report.reported;
  const suspendable =
    canSuspend && Boolean(person) && !person!.suspended && !person!.deleted && !person!.admin;
  const [remove, setRemove] = useState(removable);
  const [suspend, setSuspend] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const action =
    remove && suspend
      ? 'Remove and suspend'
      : remove
        ? 'Remove it'
        : suspend
          ? `Suspend ${person?.displayName}`
          : 'Dismiss report';

  async function submit() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await resolveReport(report.id, {
        removeContent: remove,
        suspend,
        note,
      });
      toast.success(
        `${OUTCOME_LABELS[result.outcome]}.${result.resolved > 1 ? ` ${result.resolved} reports closed.` : ''}`,
      );
      onDone();
    } catch (failure) {
      toast.error(message(failure, 'The report could not be updated.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      title="Deal with this report"
      description="Choose what to do. With nothing ticked, the report is dismissed. Every open report of the same thing is closed with it."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={busy}
            onClick={() => {
              void submit();
            }}
          >
            {busy ? 'Saving…' : action}
          </button>
        </>
      }
    >
      <blockquote className="report-quote">{report.snapshot}</blockquote>
      <div className="report-reasons">
        {removable && (
          <label className="report-block">
            <input
              type="checkbox"
              checked={remove}
              onChange={(event) => setRemove(event.target.checked)}
            />
            <span>
              <strong>Delete the {report.kind === 'FEED_COMMENT' ? 'comment' : 'post'}</strong>
              <small>Replies to it go too. This cannot be undone.</small>
            </span>
          </label>
        )}
        {suspendable && (
          <label className="report-block">
            <input
              type="checkbox"
              checked={suspend}
              onChange={(event) => setSuspend(event.target.checked)}
            />
            <span>
              <strong>Suspend {person!.displayName}</strong>
              <small>
                They are signed out everywhere and can’t sign in until reinstated from Members.
              </small>
            </span>
          </label>
        )}
        {person && !canSuspend && (
          <p className="report-meta">Suspending someone needs the Suspend members permission.</p>
        )}
        {person?.admin && (
          <p className="report-meta">
            {person.displayName} is an admin, so can’t be suspended here.
          </p>
        )}
      </div>
      <label className="report-note">
        Note for the record <span className="prayer-optional">Optional</span>
        <textarea
          rows={3}
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
    </Modal>
  );
}
