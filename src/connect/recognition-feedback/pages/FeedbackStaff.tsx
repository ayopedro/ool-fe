import { AccessGate } from '../../../common/components/AccessGate';
import { Loading } from '../../../common/components/Loading';
import { ApiError } from '../../../common/auth/api/auth';
import { dateLabel } from '../format';
import { Pagination } from '../../../common/components/Pagination';
import { useOffsetPages } from '../../../common/components/useOffsetPages';
import { useFeedback } from '../queries';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

export function FeedbackStaff() {
  return (
    <div className="feedback-staff">
      <h1>Private feedback</h1>
      <p>
        These messages are visible only to authorised staff. A name is shown only when the submitter
        chose to provide one.
      </p>
      <AccessGate
        scope="feedback:read"
        denied="You do not have permission to view private feedback."
      >
        <FeedbackList />
      </AccessGate>
    </div>
  );
}

export function FeedbackList() {
  const { offset, pagination } = useOffsetPages();
  const feedback = useFeedback(offset);
  const page = feedback.data;
  const forbidden = feedback.query.error instanceof ApiError && feedback.query.error.status === 403;
  const error =
    feedback.error && forbidden
      ? 'You do not have permission to view private feedback.'
      : feedback.error;

  return (
    <section className="feedback-list" aria-labelledby="feedback-inbox-heading">
      <h2 id="feedback-inbox-heading">Feedback inbox</h2>
      {error ? (
        <ErrorState onRetry={feedback.reload}>{error}</ErrorState>
      ) : !page ? (
        <Loading>Loading private feedback…</Loading>
      ) : page.items.length === 0 ? (
        <EmptyState size="inline">No feedback has been shared yet.</EmptyState>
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
      {page && <Pagination {...pagination(page.nextOffset)} />}
    </section>
  );
}
