import { useState } from 'react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useAdminChildren, useChildBirthdays } from '../../../common/children/queries';
import { Pagination } from '../../../common/components/Pagination';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { ChildList } from '../components/ChildList';
import { ChildSearch } from '../components/ChildSearch';
import '../../dashboard/pages/AdminDashboard.css';
import '../../access/pages/AdminAccess.css';
import '../../../connect/children/components/Children.css';

const PAGE_SIZE = 25;
const BIRTHDAY_DAYS = 30;

/** Children parents have added, for admins with "View children". */
export function AdminChildren() {
  const { user } = useAuth();
  const canEdit = hasAdminScope(user, 'children:edit');
  const [view, setView] = useState<'birthdays' | 'all'>('birthdays');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (search) params.set('search', search);
  const birthdays = useChildBirthdays(BIRTHDAY_DAYS);
  const all = useAdminChildren(params);

  return (
    <div className="admin-page admin-card-list">
      <AdminPageHeader
        eyebrow="Members"
        title="Children"
        description="Children parents have added to their profiles. Only parents and admins with this permission can see them."
      />
      <div className="directory-filters" role="group" aria-label="Which children">
        <button
          type="button"
          aria-pressed={view === 'birthdays'}
          onClick={() => setView('birthdays')}
        >
          Birthdays in the next {BIRTHDAY_DAYS} days
        </button>
        <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>
          All children{all.data ? ` (${all.data.total})` : ''}
        </button>
      </div>
      {view === 'birthdays' ? (
        <ChildList
          items={birthdays.data}
          error={birthdays.error}
          reload={birthdays.reload}
          empty={`No birthdays in the next ${BIRTHDAY_DAYS} days.`}
          canEdit={canEdit}
        />
      ) : (
        <>
          <ChildSearch
            onSearch={(term) => {
              setPage(1);
              setSearch(term);
            }}
          />
          <ChildList
            items={all.data?.data ?? null}
            error={all.error}
            reload={all.reload}
            empty={search ? `No children match “${search}”.` : 'No children have been added yet.'}
            canEdit={canEdit}
          />
          {all.data && all.data.totalPages > 1 && (
            <Pagination
              page={all.data.page}
              totalPages={all.data.totalPages}
              total={all.data.total}
              pageSize={PAGE_SIZE}
              onPage={setPage}
              label="Children pages"
            />
          )}
        </>
      )}
    </div>
  );
}
