import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { Pagination } from '../../../common/components/Pagination';
import type { TriviaQuestion } from '../../../common/trivia/api/trivia';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/trivia/components/Trivia.css';
import { QuestionEditor } from '../components/QuestionEditor';
import { TriviaBankItem } from '../components/TriviaBankItem';
import { TriviaBankMetrics } from '../components/TriviaBankMetrics';
import {
  type TriviaFilterValues as Filters,
  TriviaFilters,
} from '../../../common/trivia/components/TriviaFilters';
import { useTriviaBank } from '../../../common/trivia/queries';

/** Review, edit, add and retire the daily Bible trivia questions. */
export function AdminTrivia() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'trivia:manage');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>({ search: '', difficulty: '', active: '' });
  const [editing, setEditing] = useState<TriviaQuestion | 'new' | null>(null);

  // Keep the last page while the next loads, so the counts stay put.
  const { data: latest, error, reload, query } = useTriviaBank(page, filters, allowed);
  const bank = query.isPlaceholderData ? null : latest;
  const filter = (change: Partial<Filters>) => {
    setPage(1);
    setFilters((current) => ({ ...current, ...change }));
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="Bible trivia"
        description="Everyone in Oasis Connect gets the same question each day, picked at random from the questions in use. Each question is asked once before any repeats."
        actions={
          allowed ? (
            <button className="btn btn-small" type="button" onClick={() => setEditing('new')}>
              <Plus size={16} aria-hidden="true" />
              Add a question
            </button>
          ) : undefined
        }
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p role="alert">The trivia:manage permission is required.</p>
      ) : (
        <>
          {latest && <TriviaBankMetrics bank={latest.bank} />}
          <section className="admin-panel admin-members-panel">
            <TriviaFilters filters={filters} filter={filter} />
            {error ? (
              <p role="alert">
                {error}{' '}
                <button className="admin-outline-button" type="button" onClick={reload}>
                  Try again
                </button>
              </p>
            ) : !bank ? (
              <Loading>Loading questions…</Loading>
            ) : bank.data.length === 0 ? (
              <p className="admin-empty">No questions match.</p>
            ) : (
              <ol className="trivia-bank-list">
                {bank.data.map((item) => (
                  <TriviaBankItem key={item.id} item={item} onEdit={() => setEditing(item)} />
                ))}
              </ol>
            )}
            {bank && (
              <div className="trivia-bank-pages">
                <Pagination
                  page={bank.page}
                  totalPages={bank.totalPages}
                  total={bank.total}
                  pageSize={bank.pageSize}
                  label="Question pages"
                  onPage={setPage}
                />
              </div>
            )}
          </section>
        </>
      )}
      {editing && (
        <QuestionEditor
          question={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
