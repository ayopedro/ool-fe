import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import { Pagination } from '../../components/Pagination';
import { PAGE_SIZE } from '../../components/pageSize';
import { Loading } from '../../components/Loading';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { useLoad } from '../../hooks/useLoad';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { queryClient } from '../../lib/queryClient';
import '../../groups/pages/AdminGroups.css';
import '../../admin/pages/AdminContent.css';
import type { AdminPage, MemberFilters } from '../types';
import { DEFAULT_SORT } from '../memberSort';
import { MemberTable } from './MemberTable';

export function LiveAdminDirectory() {
  const { user, loading, request } = useAuth();
  const [filters, setFilters] = useState<MemberFilters>({
    query: '',
    status: '',
    sort: DEFAULT_SORT,
  });
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(filters.query.trim(), 300);
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (search) params.set('search', search);
  if (filters.status) params.set('status', filters.status);
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort);
  // The last page stays on screen while the next loads, so the header controls keep focus.
  const members = useLoad(
    ['members', 'admin', params.toString()],
    () => request<AdminPage>(`members/admin?${params}`, 'GET'),
    'Could not load members.',
    { enabled: Boolean(user) && !loading, placeholderData: keepPreviousData },
  );
  const data = members.data;
  const changeFilters = (next: Partial<MemberFilters>) => {
    setPage(1);
    setFilters((current) => ({ ...current, ...next }));
  };
  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: ['members', 'admin'] });
  };
  const notice = members.error ? (
    <p className="admin-empty" role="alert">
      {members.error}{' '}
      <button className="admin-outline-button" type="button" onClick={members.reload}>
        Try again
      </button>
    </p>
  ) : !data ? (
    <Loading className="admin-empty">Loading member data…</Loading>
  ) : null;
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">COMMUNITY</p>
          <h1>Members</h1>
          <p>Find your church community.</p>
        </div>
      </div>
      <section className="admin-panel admin-members-panel">
        {loading ? (
          <Loading className="admin-empty">Checking your session…</Loading>
        ) : (
          user && (
            <>
              <p className="admin-members-count" role="status">
                {data ? `${data.total} ${data.total === 1 ? 'member' : 'members'} found` : ''}
              </p>
              <MemberTable
                members={data?.data ?? []}
                filters={filters}
                onFilters={changeFilters}
                fetching={members.query.isFetching}
                notice={notice}
                canEdit={hasAdminScope(user, 'member:edit') || hasAdminScope(user, 'member:manage')}
                canEditDates={hasAdminScope(user, 'member:dates:edit')}
                canSuspend={
                  hasAdminScope(user, 'member:suspend') || hasAdminScope(user, 'member:manage')
                }
                canDelete={hasAdminScope(user, 'member:delete')}
                onChanged={reload}
              />
              {data && (
                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  total={data.total}
                  label="Member pages"
                  onPage={setPage}
                />
              )}
            </>
          )
        )}
      </section>
    </div>
  );
}
