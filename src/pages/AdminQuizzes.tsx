import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, Copy, Download, Lock, Pencil, Play, Plus, Square, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { useConfirmation } from '../components/Confirmation';
import { Loading } from '../components/Loading';
import { Modal } from '../components/Modal';
import { QuestionsEditor } from '../components/QuestionsEditor';
import { blankQuestion, editorProblems } from '../sunday-school/quizApi';
import type { EditableQuestion } from '../sunday-school/quizApi';
import {
  deleteQuiz,
  duplicateQuiz,
  getAdminQuiz,
  getQuizResults,
  listQuizzes,
  quizLink,
  saveQuiz,
  setQuizOpen,
} from '../quizzes/api';
import type { QuizListItem, QuizResults } from '../quizzes/api';
import './AdminDashboard.css';
import '../quizzes/Quiz.css';

const MAX_QUESTIONS = 100;

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

function when(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

async function copyLink(code: string) {
  try {
    await navigator.clipboard.writeText(quizLink(code));
    toast.success('Link copied. Share it with your class.');
  } catch {
    toast.error(`Copy this link: ${quizLink(code)}`);
  }
}

/** Quizzes to share by link, e.g. for a Sunday school quiz day. */
export function AdminQuizzes() {
  const { user, loading } = useAuth();
  const confirm = useConfirmation();
  const allowed = hasAdminScope(user, 'quizzes:manage');
  const [quizzes, setQuizzes] = useState<QuizListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    listQuizzes()
      .then((value) => {
        if (active) {
          setQuizzes(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Quizzes could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [allowed, attempt]);

  const reload = () => setAttempt((n) => n + 1);

  async function act(id: string, run: () => Promise<unknown>, done: string) {
    if (busy) return;
    setBusy(id);
    try {
      await run();
      toast.success(done);
      reload();
    } catch (failure) {
      toast.error(message(failure, 'That didn’t work.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="Quizzes"
        description="Make a multiple-choice quiz and share its link. Members start straight away; anyone else gives their name and email. Everyone gets one go and sees their score and the answers when they hand in."
        actions={
          allowed ? (
            <button className="btn btn-small" type="button" onClick={() => setEditing('new')}>
              <Plus size={16} aria-hidden="true" />
              New quiz
            </button>
          ) : undefined
        }
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p role="alert">The quizzes:manage permission is required.</p>
      ) : error ? (
        <p role="alert">
          {error}{' '}
          <button className="admin-outline-button" type="button" onClick={reload}>
            Try again
          </button>
        </p>
      ) : !quizzes ? (
        <Loading>Loading quizzes…</Loading>
      ) : quizzes.length === 0 ? (
        <div className="admin-panel admin-empty">
          No quizzes yet. Make one for your next quiz day.
        </div>
      ) : (
        <div className="quiz-admin-list">
          {quizzes.map((quiz) => {
            const status = quiz.status === 'DRAFT' ? 'draft' : quiz.open ? 'open' : 'closed';
            return (
              <article key={quiz.id} className="admin-panel quiz-admin-item">
                <div>
                  <h2>{quiz.title}</h2>
                  <p className="quiz-admin-meta">
                    <span className={`quiz-status is-${status}`}>
                      {status === 'draft' ? 'Draft' : status === 'open' ? 'Open' : 'Closed'}
                    </span>
                    <span>
                      {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}
                    </span>
                    {quiz.timeLimitMinutes && <span>{quiz.timeLimitMinutes} min limit</span>}
                    <span>{quiz.entries} handed in</span>
                    {quiz.open && quiz.closesAt && <span>Closes {when(quiz.closesAt)}</span>}
                    {status !== 'draft' && <span>Link: /quiz/{quiz.code}</span>}
                  </p>
                </div>
                <div className="quiz-admin-actions">
                  {status === 'open' ? (
                    <button
                      className="admin-outline-button"
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => {
                        void (async () => {
                          if (
                            await confirm({
                              message: `Close “${quiz.title}”? No one new can start, and anyone mid-way has two minutes to hand in.`,
                              confirmLabel: 'Close quiz',
                            })
                          )
                            await act(quiz.id, () => setQuizOpen(quiz.id, false), 'Quiz closed.');
                        })();
                      }}
                    >
                      <Square size={15} aria-hidden="true" />
                      Close
                    </button>
                  ) : (
                    <button
                      className="btn btn-small"
                      type="button"
                      disabled={Boolean(busy) || !quiz.questionCount}
                      onClick={() => {
                        void act(
                          quiz.id,
                          () => setQuizOpen(quiz.id, true),
                          'Quiz open. Share the link.',
                        );
                      }}
                    >
                      <Play size={15} aria-hidden="true" />
                      {status === 'draft' ? 'Open' : 'Reopen'}
                    </button>
                  )}
                  {status !== 'draft' && (
                    <button
                      className="admin-outline-button"
                      type="button"
                      onClick={() => {
                        void copyLink(quiz.code);
                      }}
                    >
                      <Copy size={15} aria-hidden="true" />
                      Copy link
                    </button>
                  )}
                  <button
                    className="admin-outline-button"
                    type="button"
                    onClick={() => setViewing(quiz.id)}
                  >
                    <BarChart3 size={15} aria-hidden="true" />
                    Results
                  </button>
                  <button
                    className="admin-outline-button"
                    type="button"
                    onClick={() => setEditing(quiz.id)}
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    className="admin-outline-button"
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => {
                      void act(quiz.id, () => duplicateQuiz(quiz.id), 'Copied into a new draft.');
                    }}
                  >
                    Duplicate
                  </button>
                  <button
                    className="admin-outline-button"
                    type="button"
                    aria-label={`Delete ${quiz.title}`}
                    disabled={Boolean(busy)}
                    onClick={() => {
                      void (async () => {
                        if (
                          await confirm({
                            message: quiz.entries
                              ? `Delete “${quiz.title}” and all ${quiz.entries} people’s answers? This can’t be undone.`
                              : `Delete “${quiz.title}”?`,
                            confirmLabel: 'Delete quiz',
                          })
                        )
                          await act(quiz.id, () => deleteQuiz(quiz.id), 'Quiz deleted.');
                      })();
                    }}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {editing && (
        <QuizEditor
          id={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      {viewing && <ResultsModal id={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

type Settings = {
  title: string;
  description: string;
  timeLimit: string;
  closesAt: string;
  shuffle: boolean;
};

/** "2026-12-06T10:30" in local time, for a datetime-local input. */
function localInput(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function QuizEditor({
  id,
  onClose,
  onSaved,
}: {
  id: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const confirm = useConfirmation();
  const [settings, setSettings] = useState<Settings | null>(
    id
      ? null
      : {
          title: '',
          description: '',
          timeLimit: '',
          closesAt: '',
          shuffle: true,
        },
  );
  const [questions, setQuestions] = useState<EditableQuestion[] | null>(
    id ? null : [blankQuestion()],
  );
  const [locked, setLocked] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getAdminQuiz(id)
      .then((quiz) => {
        if (!active) return;
        setSettings({
          title: quiz.title,
          description: quiz.description ?? '',
          timeLimit: quiz.timeLimitMinutes ? String(quiz.timeLimitMinutes) : '',
          closesAt: localInput(quiz.closesAt),
          shuffle: quiz.shuffle,
        });
        setQuestions(
          quiz.questions.map(({ prompt, options, correctIndex, explanation }) => ({
            prompt,
            options,
            correctIndex,
            explanation: explanation ?? '',
          })),
        );
        setLocked(quiz.entries > 0);
      })
      .catch((failure: unknown) => {
        if (active) {
          toast.error(message(failure, 'The quiz could not be loaded.'));
          onClose();
        }
      });
    return () => {
      active = false;
    };
  }, [id, onClose]);

  const change = (next: Partial<Settings>) => {
    setDirty(true);
    setSettings((current) => current && { ...current, ...next });
  };

  async function save() {
    if (!settings || !questions || busy) return;
    if (settings.title.trim().length < 3) {
      toast.error('Give the quiz a title.');
      return;
    }
    const filled = questions.filter(
      (question) => question.prompt.trim() || question.options.some((option) => option.trim()),
    );
    if (!filled.length) {
      toast.error('Add at least one question.');
      return;
    }
    const problems = editorProblems(filled);
    if (problems.length) {
      toast.error(problems[0]);
      return;
    }
    const limit = settings.timeLimit ? Number(settings.timeLimit) : null;
    if (limit !== null && (!Number.isInteger(limit) || limit < 1 || limit > 180)) {
      toast.error('Set a time limit between 1 and 180 minutes, or leave it empty.');
      return;
    }
    setBusy(true);
    try {
      await saveQuiz(
        {
          title: settings.title.trim(),
          description: settings.description.trim() || null,
          timeLimitMinutes: limit,
          closesAt: settings.closesAt ? new Date(settings.closesAt).toISOString() : null,
          shuffle: settings.shuffle,
          questions: filled.map((question) => ({
            ...question,
            explanation: question.explanation?.trim() || null,
          })),
        },
        id ?? undefined,
      );
      toast.success(
        id ? 'Quiz saved.' : 'Quiz saved as a draft. Open it when you’re ready to share the link.',
      );
      onSaved();
    } catch (failure) {
      toast.error(message(failure, 'The quiz could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  async function close() {
    if (
      dirty &&
      !(await confirm({
        message: 'Discard your unsaved changes?',
        confirmLabel: 'Discard',
      }))
    )
      return;
    onClose();
  }

  return (
    <Modal
      open
      size="large"
      title={id ? 'Edit quiz' : 'New quiz'}
      onClose={() => {
        void close();
      }}
      footer={
        <>
          <span className="quiz-editor-count">
            {questions?.length ?? 0} of {MAX_QUESTIONS} questions
          </span>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            onClick={() => {
              void close();
            }}
          >
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={busy || !questions}
            onClick={() => {
              void save();
            }}
          >
            {busy ? 'Saving…' : 'Save quiz'}
          </button>
        </>
      }
    >
      {!settings || !questions ? (
        <Loading>Loading the quiz…</Loading>
      ) : (
        <>
          <div className="quiz-settings">
            <label className="is-wide">
              Title
              <input
                value={settings.title}
                maxLength={120}
                placeholder="e.g. Quiz day: the life of Joseph"
                onChange={(event) => change({ title: event.target.value })}
              />
            </label>
            <label className="is-wide">
              Instructions <small>Optional, shown before people start</small>
              <textarea
                rows={2}
                maxLength={1000}
                value={settings.description}
                onChange={(event) => change({ description: event.target.value })}
              />
            </label>
            <label>
              Time limit (minutes) <small>Optional, from when each person starts</small>
              <input
                type="number"
                min={1}
                max={180}
                inputMode="numeric"
                value={settings.timeLimit}
                placeholder="No limit"
                onChange={(event) => change({ timeLimit: event.target.value })}
              />
            </label>
            <label>
              Close automatically at <small>Optional; you can also close it yourself</small>
              <input
                type="datetime-local"
                value={settings.closesAt}
                onChange={(event) => change({ closesAt: event.target.value })}
              />
            </label>
            <label className="is-wide quiz-settings-check">
              <input
                type="checkbox"
                checked={settings.shuffle}
                onChange={(event) => change({ shuffle: event.target.checked })}
              />{' '}
              Shuffle questions and answers for each person
            </label>
          </div>
          {locked && (
            <p className="quiz-locked-note">
              <Lock size={14} aria-hidden="true" /> People have already started this quiz, so you
              can only fix the wording. Duplicate it to add or remove questions or change answers.
            </p>
          )}
          <QuestionsEditor
            questions={questions}
            max={MAX_QUESTIONS}
            locked={locked}
            intro={
              locked
                ? undefined
                : 'Mark the right answer with the tick. Add an explanation to show people after they hand in.'
            }
            onChange={(next) => {
              setDirty(true);
              setQuestions(next);
            }}
          />
        </>
      )}
    </Modal>
  );
}

function csv(results: QuizResults) {
  const cell = (value: string | number | null) => {
    const text = value === null ? '' : String(value);
    // Quote everything and neutralise spreadsheet formulas.
    return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
  };
  const rows = [
    ['Name', 'Email', 'Member or guest', 'Score', 'Out of', 'Started', 'Handed in', 'Seconds'],
    ...results.entries.map((entry) => [
      entry.name,
      entry.email,
      entry.kind,
      entry.score,
      entry.total,
      entry.startedAt,
      entry.submittedAt,
      entry.seconds,
    ]),
  ];
  return rows.map((row) => row.map(cell).join(',')).join('\n');
}

function ResultsModal({ id, onClose }: { id: string; onClose: () => void }) {
  const [results, setResults] = useState<QuizResults | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getQuizResults(id)
      .then((value) => {
        if (active) setResults(value);
      })
      .catch((failure: unknown) => {
        if (active) {
          toast.error(message(failure, 'Results could not be loaded.'));
          onClose();
        }
      });
    return () => {
      active = false;
    };
  }, [id, attempt, onClose]);

  function download() {
    if (!results) return;
    const url = URL.createObjectURL(new Blob([csv(results)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${results.quiz.title.replace(/[^\w -]+/g, '').trim() || 'quiz'} results.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const done = results?.entries.filter((entry) => entry.submittedAt) ?? [];
  const average = done.length
    ? done.reduce((sum, entry) => sum + (entry.score ?? 0), 0) / done.length
    : null;
  return (
    <Modal
      open
      size="large"
      title={results ? `Results: ${results.quiz.title}` : 'Results'}
      onClose={onClose}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Refresh
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={!results?.entries.length}
            onClick={download}
          >
            <Download size={15} aria-hidden="true" />
            Download CSV
          </button>
        </>
      }
    >
      {!results ? (
        <Loading>Loading results…</Loading>
      ) : (
        <>
          <p className="quiz-admin-meta">
            {done.length} handed in
            {results.entries.length > done.length
              ? ` · ${results.entries.length - done.length} still going`
              : ''}
            {average !== null
              ? ` · average ${average.toFixed(1)}/${results.quiz.questionCount}`
              : ''}
          </p>
          {results.entries.length === 0 ? (
            <p className="quiz-editor-empty">No one has started this quiz yet.</p>
          ) : (
            <>
              <div className="admin-table-scroll" role="region" aria-label="Scores" tabIndex={0}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Score</th>
                      <th scope="col">Time taken</th>
                      <th scope="col">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.entries.map((entry) => (
                      <tr key={entry.id}>
                        <th scope="row">
                          {entry.name}
                          {entry.kind === 'guest' && (
                            <span className="quiz-guest-badge">Guest</span>
                          )}
                        </th>
                        <td>
                          {entry.submittedAt ? `${entry.score}/${entry.total}` : 'Still going'}
                        </td>
                        <td>
                          {entry.seconds === null
                            ? '–'
                            : `${Math.floor(entry.seconds / 60)}m ${String(entry.seconds % 60).padStart(2, '0')}s`}
                        </td>
                        <td>{entry.email ?? '–'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {done.length > 0 && (
                <>
                  <div className="quiz-results-head">
                    <h3>How each question went</h3>
                  </div>
                  <ol className="quiz-stats">
                    {results.questions.map((question) => {
                      const percent = question.answered
                        ? Math.round((question.correct / question.answered) * 100)
                        : 0;
                      return (
                        <li key={question.number}>
                          <span>
                            <strong>{question.number}.</strong> {question.prompt}{' '}
                            <small className="quiz-admin-meta">Answer: {question.answer}</small>
                          </span>
                          <span>
                            <span className="quiz-stats-bar" aria-hidden="true">
                              <span style={{ width: `${percent}%` }} />
                            </span>
                            <small>{percent}% right</small>
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  );
}
