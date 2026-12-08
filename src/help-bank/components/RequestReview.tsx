import { useState } from 'react';
import type { RequestStatus, ReviewRequest } from '../api/types';
import { useLoad } from '../../hooks/useLoad';
import { getReviewRequests, setRequestStatus } from '../api/help-bank';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { requestStatusLabels } from '../labels';
import { Loading } from '../../components/Loading';
import { date } from '../reviewFormat';
import { Mail, Phone } from 'lucide-react';

export function RequestReview() {
  const [status, setStatus] = useState<RequestStatus | undefined>(undefined);
  const {
    data: requests,
    setData: setRequests,
    error,
    reload,
  } = useLoad(
    ['help-bank', 'review-requests', status],
    () => getReviewRequests(status),
    'Requests could not be loaded.',
  );
  const [busy, setBusy] = useState<string | null>(null);

  async function change(request: ReviewRequest, next: RequestStatus) {
    if (busy) return;
    setBusy(request.id);
    try {
      await setRequestStatus(request.id, next);
      setRequests((current) =>
        current?.map((item) => (item.id === request.id ? { ...item, status: next } : item)),
      );
      toast.success('Request updated.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'The request could not be updated.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <p className="admin-access-notice help-admin-private">
        Requests are private. Only Help Bank moderators and super admins can see them.
      </p>
      <div className="directory-filters help-admin-status" role="group" aria-label="Request status">
        <button
          type="button"
          aria-pressed={status === undefined}
          onClick={() => {
            setStatus(undefined);
          }}
        >
          Needs attention
        </button>
        {(['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              if (value !== status) {
                setStatus(value);
              }
            }}
          >
            {requestStatusLabels[value]}
          </button>
        ))}
      </div>
      {error ? (
        <div className="admin-empty-state" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={reload}>
            Try again
          </button>
        </div>
      ) : !requests ? (
        <Loading>Loading requests…</Loading>
      ) : requests.length === 0 ? (
        <div className="admin-empty-state">
          <h2>No requests here</h2>
          <p>Requests for help from members will appear here.</p>
        </div>
      ) : (
        <ul className="help-request-list">
          {requests.map((request) => (
            <li key={request.id} className="help-request-card">
              <div className="help-request-top">
                <h3>{request.title}</h3>
                <span className={`help-status help-status-${request.status.toLowerCase()}`}>
                  {requestStatusLabels[request.status]}
                </span>
              </div>
              <p>{request.details}</p>
              <p className="help-activity-meta">
                {request.requesterName ?? 'A member'} · {date(request.createdAt)}
              </p>
              <div className="help-request-contact">
                <a
                  href={`mailto:${request.requesterEmail}?subject=${encodeURIComponent(`Your request: ${request.title}`)}`}
                >
                  <Mail size={15} aria-hidden="true" />
                  {request.requesterEmail}
                </a>
                {request.requesterPhone && (
                  <a href={`tel:${request.requesterPhone}`}>
                    <Phone size={15} aria-hidden="true" />
                    {request.requesterPhone}
                  </a>
                )}
              </div>
              <label className="help-request-status">
                Status
                <select
                  value={request.status}
                  disabled={busy === request.id}
                  onChange={(event) => {
                    void change(request, event.target.value as RequestStatus);
                  }}
                >
                  {(['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((value) => (
                    <option key={value} value={value}>
                      {requestStatusLabels[value]}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
