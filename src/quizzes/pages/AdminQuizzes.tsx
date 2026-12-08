import { useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, Copy, Pencil, Play, Plus, Square, Trash2 } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { useConfirmation } from '../../components/useConfirmation';
import { Loading } from '../../components/Loading';
import { deleteQuiz, duplicateQuiz, listQuizzes, setQuizOpen } from '../api/quizzes';
import { errorMessage } from '../../lib/errors';
import { useLoad } from '../../hooks/useLoad';
import '../../admin/pages/AdminDashboard.css';
import '../components/Quiz.css';
import { when, copyLink } from '../adminFormat';
import { QuizEditor } from '../components/QuizEditor';
import { ResultsModal } from '../components/ResultsModal';

/** Quizzes to share by link, e.g. for a Sunday school quiz day. */
export function AdminQuizzes() {
  const { user, loading } = useAuth();
  const confirm = useConfirmation();
  const allowed = hasAdminScope(user, 'quizzes:manage');
  const {
    data: quizzes,
    error,
    reload,
  } = useLoad(['quizzes', 'admin'], listQuizzes, 'Quizzes could not be loaded.', {
    enabled: allowed,
  });
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function act(id: string, run: () => Promise<unknown>, done: string) {
    if (busy) return;
    setBusy(id);
    try {
      await run();
      toast.success(done);
      reload();
    } catch (failure) {
      toast.error(errorMessage(failure, 'That didn’t work.'));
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
