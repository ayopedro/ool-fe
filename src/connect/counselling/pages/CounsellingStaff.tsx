import { AccessGate } from '../../../common/components/AccessGate';
import { Loading } from '../../../common/components/Loading';
import { ApiError } from '../../../common/auth/api/auth';
import { formatDateTime } from '../../../common/lib/dates';
import { Pagination } from '../../../common/components/Pagination';
import { useOffsetPages } from '../../../common/components/useOffsetPages';
import { useCounsellingRequests } from '../queries';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

export function CounsellingStaff() {
  return (
    <div className="counselling-staff">
      <h1>Counselling requests</h1>
      <p>
        These requests are for authorised counselling staff. Use the supplied email address to
        follow up.
      </p>
      <AccessGate
        scope="counselling:read"
        denied="You do not have permission to view counselling requests."
      >
        <CounsellingList />
      </AccessGate>
    </div>
  );
}

export function CounsellingList() {
  const { offset, pagination } = useOffsetPages();
  const loaded = useCounsellingRequests(offset);
  const page = loaded.data;
  const forbidden = loaded.query.error instanceof ApiError && loaded.query.error.status === 403;
  const error =
    loaded.error && forbidden
      ? 'You do not have permission to view counselling requests.'
      : loaded.error;

  return (
    <div className="counselling-requests">
      {error ? (
        <ErrorState onRetry={loaded.reload}>{error}</ErrorState>
      ) : !page ? (
        <Loading>Loading requests…</Loading>
      ) : page.items.length === 0 ? (
        <EmptyState size="inline">No requests to show.</EmptyState>
      ) : (
        <ul>
          {page.items.map((item) => (
            <li key={item.id}>
              <div className="counselling-request-heading">
                <strong>{item.name || 'Name not provided'}</strong>
                <time dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time>
              </div>
              <p>
                <a className="link" href={`mailto:${encodeURIComponent(item.email)}`}>
                  {item.email}
                </a>
              </p>
              {item.message && <p className="counselling-message">{item.message}</p>}
            </li>
          ))}
        </ul>
      )}
      {page && <Pagination {...pagination(page.nextOffset)} />}
    </div>
  );
}
