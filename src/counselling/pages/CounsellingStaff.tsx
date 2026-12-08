import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { Loading } from '../../components/Loading';
import { useState } from 'react';
import { useLoad } from '../../hooks/useLoad';
import type { CounsellingPage } from '../api/counselling';
import { PAGE_SIZE } from '../../components/pageSize';
import { ApiError } from '../../auth/api/auth';
import { formatDateTime } from '../../lib/dates';
import { Pagination } from '../../components/Pagination';

export function CounsellingStaff() {
  const { user, loading, error } = useAuth();
  const canRead = hasAdminScope(user, 'counselling:read');
  return (
    <div className="counselling-staff">
      <h1>Counselling requests</h1>
      <p>
        These requests are for authorised counselling staff. Use the supplied email address to
        follow up.
      </p>
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : !canRead ? (
        <p role="alert">You do not have permission to view counselling requests.</p>
      ) : (
        <CounsellingList key={user?.id} />
      )}
    </div>
  );
}

export function CounsellingList() {
  const { request } = useAuth();
  const [offset, setOffset] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const loaded = useLoad(
    ['counselling', 'requests', offset],
    () =>
      request<CounsellingPage>(`counselling/requests?offset=${offset}&limit=${PAGE_SIZE}`, 'GET'),
    'Could not load requests. Please try again.',
  );
  const page = loaded.data;
  const forbidden = loaded.query.error instanceof ApiError && loaded.query.error.status === 403;
  const error =
    loaded.error && forbidden
      ? 'You do not have permission to view counselling requests.'
      : loaded.error;

  function navigate(next: number, previous: number[]) {
    setHistory(previous);
    setOffset(next);
  }

  return (
    <div className="counselling-requests">
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <button className="btn btn-ghost btn-small" type="button" onClick={loaded.reload}>
            Try again
          </button>
        </div>
      ) : !page ? (
        <Loading>Loading requests…</Loading>
      ) : page.items.length === 0 ? (
        <p>No requests to show.</p>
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
    </div>
  );
}
