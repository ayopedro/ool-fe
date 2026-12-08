import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Loading } from '../components/Loading';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { DIFFICULTY_LABELS, getTriviaBank, LETTERS, saveTriviaQuestion } from '../trivia/api';
import type {
  TriviaBank,
  TriviaDifficulty,
  TriviaQuestion,
  TriviaQuestionInput,
} from '../trivia/api';
import './AdminDashboard.css';
import '../trivia/Trivia.css';

type Filters = {
  search: string;
  difficulty: TriviaDifficulty | '';
  active: 'true' | 'false' | '';
};

/** Review, edit, add and retire the daily Bible trivia questions. */
export function AdminTrivia() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'trivia:manage');
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState('');
  const [filters, setFilters] = useState<Filters>({
    search: '',
    difficulty: '',
    active: '',
  });
  const [state, setState] = useState<{
    key: string;
    bank: TriviaBank | null;
    error: string | null;
  }>({ key: '', bank: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<TriviaQuestion | 'new' | null>(null);
  const key = JSON.stringify({ page, filters, attempt });

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    getTriviaBank({ page, ...filters })
      .then((bank) => {
        if (active) setState({ key, bank, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            key,
            bank: null,
            error:
              failure instanceof Error ? failure.message : 'The questions could not be loaded.',
          });
      });
    return () => {
      active = false;
    };
  }, [allowed, page, filters, key]);

  const bank = state.key === key ? state.bank : null;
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
          {state.bank && (
            <div className="admin-metrics trivia-bank-metrics">
              <div className="admin-metric">
                <span>In use</span>
                <strong>{state.bank.bank.active}</strong>
              </div>
              <div className="admin-metric">
                <span>Retired</span>
                <strong>{state.bank.bank.retired}</strong>
              </div>
              <div className="admin-metric">
                <span>Days asked so far</span>
                <strong>{state.bank.bank.daysAsked}</strong>
              </div>
              <div className="admin-metric">
                <span>Days left before repeats</span>
                <strong>{Math.max(0, state.bank.bank.active - state.bank.bank.daysAsked)}</strong>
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
                    filter({
                      difficulty: event.target.value as Filters['difficulty'],
                    })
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
            {state.error && state.key === key ? (
              <p role="alert">
                {state.error}{' '}
                <button
                  className="admin-outline-button"
                  type="button"
                  onClick={() => setAttempt((n) => n + 1)}
                >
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
            setAttempt((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}

function QuestionEditor({
  question,
  onClose,
  onSaved,
}: {
  question: TriviaQuestion | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<TriviaQuestionInput>(() =>
    question
      ? {
          question: question.question,
          options: [...question.options],
          answerIndex: question.answerIndex,
          reference: question.reference,
          difficulty: question.difficulty,
          active: question.active,
        }
      : {
          question: '',
          options: ['', '', '', ''],
          answerIndex: 0,
          reference: '',
          difficulty: 'MEDIUM',
          active: true,
        },
  );
  const [busy, setBusy] = useState(false);
  const locked = Boolean(question?.answers);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!form.question.trim() || form.options.some((option) => !option.trim())) {
      toast.error('Write the question and all four options.');
      return;
    }
    setBusy(true);
    try {
      await saveTriviaQuestion(
        {
          ...form,
          question: form.question.trim(),
          options: form.options.map((option) => option.trim()),
          reference: form.reference?.trim() || null,
        },
        question?.id,
      );
      toast.success(question ? 'Question saved.' : 'Question added.');
      onSaved();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'The question could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      size="large"
      title={question ? 'Edit question' : 'Add a question'}
      description={
        locked
          ? 'People have answered this question, so the right option is fixed. You can still fix the wording or retire it.'
          : 'Write a question with one right answer and three believable wrong ones.'
      }
      onClose={onClose}
    >
      <form
        className="trivia-editor"
        onSubmit={(event) => {
          void save(event);
        }}
      >
        <label>
          Question
          <textarea
            rows={2}
            maxLength={300}
            required
            value={form.question}
            onChange={(event) => setForm({ ...form, question: event.target.value })}
          />
        </label>
        <fieldset>
          <legend>
            Options <small>Choose the right one</small>
          </legend>
          {form.options.map((option, index) => (
            <div key={index} className="trivia-editor-option">
              <input
                type="radio"
                name="trivia-answer"
                aria-label={`Option ${LETTERS[index]} is right`}
                checked={form.answerIndex === index}
                disabled={locked}
                onChange={() => setForm({ ...form, answerIndex: index })}
              />
              <span aria-hidden="true">{LETTERS[index]}</span>
              <input
                aria-label={`Option ${LETTERS[index]}`}
                maxLength={120}
                required
                value={option}
                onChange={(event) =>
                  setForm({
                    ...form,
                    options: form.options.map((item, i) =>
                      i === index ? event.target.value : item,
                    ),
                  })
                }
              />
            </div>
          ))}
        </fieldset>
        <div className="trivia-editor-row">
          <label>
            Reference <small>Optional</small>
            <input
              maxLength={80}
              placeholder="e.g. Genesis 6:14"
              value={form.reference ?? ''}
              onChange={(event) => setForm({ ...form, reference: event.target.value })}
            />
          </label>
          <label>
            Difficulty
            <select
              value={form.difficulty}
              onChange={(event) =>
                setForm({
                  ...form,
                  difficulty: event.target.value as TriviaDifficulty,
                })
              }
            >
              {(Object.keys(DIFFICULTY_LABELS) as TriviaDifficulty[]).map((level) => (
                <option key={level} value={level}>
                  {DIFFICULTY_LABELS[level]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="trivia-editor-check">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) => setForm({ ...form, active: event.target.checked })}
          />{' '}
          In use <small>Untick to retire it so it’s never asked again</small>
        </label>
        <div className="cms-actions">
          <button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-small" type="submit" disabled={busy}>
            {busy ? 'Saving…' : question ? 'Save question' : 'Add question'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
