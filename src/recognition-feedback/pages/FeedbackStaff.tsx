import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { Loading } from '../../components/Loading';
import { useState } from 'react';
import { useLoad } from '../../hooks/useLoad';
import { getFeedback } from '../api/recognition-feedback';
import { ApiError } from '../../auth/api/auth';
import { dateLabel } from '../format';
import { Pagination } from '../../components/Pagination';

export function FeedbackStaff() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const canRead = hasAdminScope(user, 'feedback:read');
  return (
    <div className="feedback-staff">
      <h1>Private feedback</h1>
      <p>
        These messages are visible only to authorised staff. A name is shown only when the submitter
        chose to provide one.
      </p>
      {authLoading ? (
        <Loading>Checking your access…</Loading>
      ) : authError ? (
        <p className="recognition-error" role="alert">
          {authError}
        </p>
      ) : !canRead ? (
        <p role="alert" className="recognition-error">
          You do not have permission to view private feedback.
        </p>
      ) : (
        <FeedbackList key={user?.id ?? 'staff'} />
      )}
    </div>
  );
}

export function FeedbackList() {
  const { request } = useAuth();
  const [offset, setOffset] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const feedback = useLoad(
    ['feedback', offset],
    () => getFeedback(request, offset),
    'Private feedback could not be loaded.',
  );
  const page = feedback.data;
  const forbidden = feedback.query.error instanceof ApiError && feedback.query.error.status === 403;
  const error =
    feedback.error && forbidden
      ? 'You do not have permission to view private feedback.'
      : feedback.error;

  function navigate(next: number, previous: number[]) {
    setHistory(previous);
    setOffset(next);
  }

  return (
    <section className="feedback-list" aria-labelledby="feedback-inbox-heading">
      <h2 id="feedback-inbox-heading">Feedback inbox</h2>
      {error ? (
        <div role="alert">
          <p className="recognition-error">{error}</p>
          <button className="recognition-text-button" type="button" onClick={feedback.reload}>
            Try again
          </button>
        </div>
      ) : !page ? (
        <Loading>Loading private feedback…</Loading>
      ) : page.items.length === 0 ? (
        <p>No feedback has been shared yet.</p>
      ) : (
        <ul>
          {page.items.map((item) => (
            <li key={item.id}>
              <div className="feedback-item-meta">
                <strong>{item.authorName ?? 'Anonymous'}</strong>
                <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
              </div>
              <p>{item.content}</p>
            </li>
          ))}
        </ul>
      )}
      {page && (
        <Pagination
          page={history.length + 1}
          hasNext={page.nextOffset !== null}
          onPage={(next) =>
            next > history.length + 1
              ? navigate(page.nextOffset!, [...history, offset])
              : navigate(history[history.length - 1], history.slice(0, -1))
          }
        />
      )}
    </section>
  );
}
