import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../components/Loading';
import { Pagination } from '../../components/Pagination';
import { DIFFICULTY_LABELS, getTriviaBank, LETTERS } from '../api/trivia';
import type { TriviaDifficulty, TriviaQuestion } from '../api/trivia';
import { useLoad } from '../../hooks/useLoad';
import { keepPreviousData } from '@tanstack/react-query';
import '../../admin/pages/AdminDashboard.css';
import '../components/Trivia.css';
import { QuestionEditor } from '../components/QuestionEditor';

type Filters = { search: string; difficulty: TriviaDifficulty | ''; active: 'true' | 'false' | '' };

/** Review, edit, add and retire the daily Bible trivia questions. */
export function AdminTrivia() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'trivia:manage');
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState('');
  const [filters, setFilters] = useState<Filters>({ search: '', difficulty: '', active: '' });
  const [editing, setEditing] = useState<TriviaQuestion | 'new' | null>(null);

  // Keep the last page while the next loads, so the counts stay put.
  const {
    data: latest,
    error,
    reload,
    query,
  } = useLoad(
    ['trivia', 'bank', page, filters],
    () => getTriviaBank({ page, ...filters }),
    'The questions could not be loaded.',
    { enabled: allowed, placeholderData: keepPreviousData },
  );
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
          {latest && (
            <div className="admin-metrics trivia-bank-metrics">
              <div className="admin-metric">
                <span>In use</span>
                <strong>{latest.bank.active}</strong>
              </div>
              <div className="admin-metric">
                <span>Retired</span>
                <strong>{latest.bank.retired}</strong>
              </div>
              <div className="admin-metric">
                <span>Days asked so far</span>
                <strong>{latest.bank.daysAsked}</strong>
              </div>
              <div className="admin-metric">
                <span>Days left before repeats</span>
                <strong>{Math.max(0, latest.bank.active - latest.bank.daysAsked)}</strong>
              </div>
            </div>
          )}
          <section className="admin-panel admin-members-panel">
            <form
              className="admin-table-tools"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                filter({ search: draft.trim() });
              }}
            >
              <label>
                Search
                <span className="trivia-search">
                  <input
                    type="search"
                    value={draft}
                    placeholder="Words or a book, e.g. Ruth"
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <button className="admin-outline-button" type="submit">
                    <Search size={15} aria-hidden="true" />
                    Search
                  </button>
                </span>
              </label>
              <label>
                Difficulty
                <select
                  value={filters.difficulty}
                  onChange={(event) =>
                    filter({ difficulty: event.target.value as Filters['difficulty'] })
                  }
                >
                  <option value="">All</option>
                  {(Object.keys(DIFFICULTY_LABELS) as TriviaDifficulty[]).map((level) => (
                    <option key={level} value={level}>
                      {DIFFICULTY_LABELS[level]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select
                  value={filters.active}
                  onChange={(event) => filter({ active: event.target.value as Filters['active'] })}
                >
                  <option value="">All</option>
                  <option value="true">In use</option>
                  <option value="false">Retired</option>
                </select>
              </label>
            </form>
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
                  <li key={item.id} className={item.active ? undefined : 'is-retired'}>
                    <div>
                      <p className="trivia-meta">
                        <span className={`trivia-level is-${item.difficulty.toLowerCase()}`}>
                          {DIFFICULTY_LABELS[item.difficulty]}
                        </span>
                        {item.reference}
                        {!item.active && <span className="admin-status">Retired</span>}
                        {item.timesAsked ? (
                          <span>
                            Asked {item.timesAsked === 1 ? 'once' : `${item.timesAsked} times`} ·{' '}
                            {item.answers} {item.answers === 1 ? 'answer' : 'answers'}
                          </span>
                        ) : null}
                      </p>
                      <p className="trivia-bank-question">{item.question}</p>
                      <p className="trivia-bank-options">
                        {item.options.map((option, index) => (
                          <span
                            key={index}
                            className={index === item.answerIndex ? 'is-answer' : undefined}
                          >
                            {LETTERS[index]}. {option}
                          </span>
                        ))}
                      </p>
                    </div>
                    <button
                      className="admin-outline-button"
                      type="button"
                      onClick={() => setEditing(item)}
                    >
                      Edit
                    </button>
                  </li>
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
