import { useState } from 'react';
import { Loading } from '../../components/Loading';
import { toast } from 'sonner';
import {
  editorProblems,
  getAdminQuiz,
  getQuizResults,
  saveQuiz,
} from '../../sunday-school/quizApi';
import type { EditableQuestion } from '../../sunday-school/quizApi';
import { Modal } from '../../components/Modal';
import { useConfirmation } from '../../components/useConfirmation';
import { QuestionsEditor } from './QuestionsEditor';
import { blankQuestion } from '../../sunday-school/quizApi';
import { errorMessage } from '../../lib/errors';
import { useLoad } from '../../hooks/useLoad';
import './QuizEditorModal.css';

const MAX_QUESTIONS = 30;

export function QuizEditorModal({
  lessonId,
  lessonTitle,
  onClose,
  onSaved,
}: {
  lessonId: string;
  lessonTitle: string;
  onClose: () => void;
  onSaved?: (count: number) => void;
}) {
  const [tab, setTab] = useState<'questions' | 'results'>('questions');
  const quiz = useLoad(
    ['lesson-quiz', lessonId, 'admin'],
    () => getAdminQuiz(lessonId),
    'The quiz could not be loaded.',
  );
  const savedQuestions =
    quiz.data &&
    (quiz.data.questions.length
      ? quiz.data.questions.map(({ prompt, options, correctIndex, explanation }) => ({
          prompt,
          options,
          correctIndex,
          explanation: explanation ?? '',
        }))
      : [blankQuestion()]);
  // Changes being made; until there are any, the editor shows the saved quiz.
  const [edited, setQuestions] = useState<EditableQuestion[] | null>(null);
  const questions = edited ?? savedQuestions;
  const error = quiz.error;
  const results = useLoad(
    ['lesson-quiz', lessonId, 'results'],
    () => getQuizResults(lessonId),
    'Results could not be loaded.',
    { enabled: tab === 'results' },
  );
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const confirm = useConfirmation();

  async function save() {
    if (!questions || busy) return;
    const filled = questions.filter(
      (question) => question.prompt.trim() || question.options.some((option) => option.trim()),
    );
    const problems = editorProblems(filled);
    if (problems.length) {
      toast.error(problems[0]);
      return;
    }
    setBusy(true);
    try {
      const saved = await saveQuiz(
        lessonId,
        filled.map((question) => ({
          ...question,
          explanation: question.explanation?.trim() || null,
        })),
      );
      toast.success(
        saved.questions.length
          ? `Quiz saved with ${saved.questions.length} ${saved.questions.length === 1 ? 'question' : 'questions'}.`
          : 'Quiz removed.',
      );
      setDirty(false);
      onSaved?.(saved.questions.length);
      onClose();
    } catch (failure) {
      toast.error(errorMessage(failure, 'The quiz could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  async function close() {
    if (
      dirty &&
      !(await confirm({ message: 'Discard your unsaved quiz changes?', confirmLabel: 'Discard' }))
    )
      return;
    onClose();
  }

  return (
    <Modal
      open
      size="large"
      title="Lesson quiz"
      description={lessonTitle}
      onClose={() => {
        void close();
      }}
      footer={
        tab === 'questions' ? (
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
        ) : (
          <button
            className="btn btn-ghost btn-small"
            type="button"
            onClick={() => {
              void close();
            }}
          >
            Close
          </button>
        )
      }
    >
      <div className="directory-filters quiz-editor-tabs" role="tablist" aria-label="Quiz sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'questions'}
          aria-pressed={tab === 'questions'}
          onClick={() => setTab('questions')}
        >
          Questions
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'results'}
          aria-pressed={tab === 'results'}
          onClick={() => setTab('results')}
        >
          Results
        </button>
      </div>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : tab === 'results' ? (
        results.error ? (
          <p role="alert">{results.error}</p>
        ) : !results.data ? (
          <Loading>Loading results…</Loading>
        ) : results.data.length === 0 ? (
          <p className="quiz-editor-empty">No one has taken this quiz yet.</p>
        ) : (
          <div className="quiz-results-wrap">
            <table className="quiz-results">
              <thead>
                <tr>
                  <th scope="col">Member</th>
                  <th scope="col">Best score</th>
                  <th scope="col">Attempts</th>
                  <th scope="col">Last taken</th>
                </tr>
              </thead>
              <tbody>
                {results.data.map((row) => (
                  <tr key={row.name + row.lastAttemptAt}>
                    <th scope="row">{row.name}</th>
                    <td>
                      <span className="quiz-results-score">
                        <span
                          style={{ width: `${(row.best.score / row.best.total) * 100}%` }}
                          aria-hidden="true"
                        />
                      </span>
                      {row.best.score}/{row.best.total}
                    </td>
                    <td>{row.attempts}</td>
                    <td>
                      {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                        new Date(row.lastAttemptAt),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : !questions ? (
        <Loading>Loading the quiz…</Loading>
      ) : (
        <QuestionsEditor
          questions={questions}
          max={MAX_QUESTIONS}
          intro="Members answer these after reading the lesson. Choose the correct answer with the tick. Leave every question empty and save to remove the quiz."
          onChange={(next) => {
            setDirty(true);
            setQuestions(next);
          }}
        />
      )}
    </Modal>
  );
}
