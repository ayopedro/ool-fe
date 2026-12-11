import { BarChart3, Copy, Pencil, Play, Square, Trash2 } from 'lucide-react';
import { useConfirmation } from '../../../common/components/useConfirmation';
import {
  deleteQuiz,
  duplicateQuiz,
  type listQuizzes,
  setQuizOpen,
} from '../../../common/quizzes/api/quizzes';
import { copyLink, when } from '../adminFormat';

type AdminQuiz = Awaited<ReturnType<typeof listQuizzes>>[number];

export function QuizAdminItem({
  quiz,
  busy,
  act,
  onResults: setViewing,
  onEdit: setEditing,
}: {
  quiz: AdminQuiz;
  busy: boolean;
  act: (id: string, run: () => Promise<unknown>, done: string) => Promise<void>;
  onResults: (id: string) => void;
  onEdit: (id: string) => void;
}) {
  const confirm = useConfirmation();
  const status = quiz.status === 'DRAFT' ? 'draft' : quiz.open ? 'open' : 'closed';
  return (
    <article className="admin-panel quiz-admin-item">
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
            disabled={busy}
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
            disabled={busy || !quiz.questionCount}
            onClick={() => {
              void act(quiz.id, () => setQuizOpen(quiz.id, true), 'Quiz open. Share the link.');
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
        <button className="admin-outline-button" type="button" onClick={() => setViewing(quiz.id)}>
          <BarChart3 size={15} aria-hidden="true" />
          Results
        </button>
        <button className="admin-outline-button" type="button" onClick={() => setEditing(quiz.id)}>
          <Pencil size={15} aria-hidden="true" />
          Edit
        </button>
        <button
          className="admin-outline-button"
          type="button"
          disabled={busy}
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
          disabled={busy}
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
}
