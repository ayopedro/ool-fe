import { useState } from 'react';
import { useChildBirthdays, useFamilies } from '../../../common/children/queries';
import { Loading } from '../../../common/components/Loading';
import { Pagination } from '../../../common/components/Pagination';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { ChildList } from '../components/ChildList';
import { ChildSearch } from '../components/ChildSearch';
import { FamilyCard } from '../components/FamilyCard';
import '../../dashboard/pages/AdminDashboard.css';
import '../../access/pages/AdminAccess.css';
import '../../../connect/children/components/Children.css';
import './AdminFamilies.css';

const PAGE_SIZE = 25;
const BIRTHDAY_DAYS = 30;

/** Families, with their children, for admins with "View families and children". */
export function AdminFamilies() {
  const [view, setView] = useState<'families' | 'birthdays'>('families');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (search) params.set('search', search);
  const families = useFamilies(params);
  const birthdays = useChildBirthdays(BIRTHDAY_DAYS);

  return (
    <div className="admin-page admin-card-list">
      <AdminPageHeader
        eyebrow="Members"
        title="Families"
        description="Members joined by marriage or a child they look after, with their children. Only parents can change or remove their children."
      />
      <div className="directory-filters" role="group" aria-label="What to show">
        <button
          type="button"
          aria-pressed={view === 'families'}
          onClick={() => setView('families')}
        >
          All families{families.data ? ` (${families.data.total})` : ''}
        </button>
        <button
          type="button"
          aria-pressed={view === 'birthdays'}
          onClick={() => setView('birthdays')}
        >
          Children’s birthdays in the next {BIRTHDAY_DAYS} days
        </button>
      </div>
      {view === 'birthdays' ? (
        <ChildList
          items={birthdays.data}
          error={birthdays.error}
          reload={birthdays.reload}
          empty={`No children’s birthdays in the next ${BIRTHDAY_DAYS} days.`}
        />
      ) : (
        <>
          <ChildSearch
            onSearch={(term) => {
              setPage(1);
              setSearch(term);
            }}
          />
          {families.error ? (
            <ErrorState onRetry={families.reload}>{families.error}</ErrorState>
          ) : !families.data ? (
            <Loading>Loading families…</Loading>
          ) : families.data.data.length === 0 ? (
            <EmptyState>
              {search ? `No families match “${search}”.` : 'No families yet.'}
            </EmptyState>
          ) : (
            <ul className="family-list">
              {families.data.data.map((family) => (
                <FamilyCard key={family.id} family={family} />
              ))}
            </ul>
          )}
          {families.data && families.data.totalPages > 1 && (
            <Pagination
              page={families.data.page}
              totalPages={families.data.totalPages}
              total={families.data.total}
              pageSize={PAGE_SIZE}
              onPage={setPage}
              label="Family pages"
            />
          )}
        </>
      )}
    </div>
  );
}
