import { useEffect, useState } from 'react';
import { Loading } from './Loading';
import { toast } from 'sonner';
import { editorProblems, getAdminQuiz, getQuizResults, saveQuiz } from '../sunday-school/quizApi';
import type { EditableQuestion, QuizResult } from '../sunday-school/quizApi';
import { Modal } from './Modal';
import { useConfirmation } from './Confirmation';
import { QuestionsEditor } from './QuestionsEditor';
import { blankQuestion } from '../sunday-school/quizApi';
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
  const [questions, setQuestions] = useState<EditableQuestion[] | null>(null);
  const [results, setResults] = useState<QuizResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const confirm = useConfirmation();

  useEffect(() => {
    let active = true;
    getAdminQuiz(lessonId)
      .then((quiz) => {
        if (active)
          setQuestions(
            quiz.questions.length
              ? quiz.questions.map(({ prompt, options, correctIndex, explanation }) => ({
                  prompt,
                  options,
                  correctIndex,
                  explanation: explanation ?? '',
                }))
              : [blankQuestion()],
          );
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'The quiz could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  useEffect(() => {
    if (tab !== 'results' || results) return;
    let active = true;
    getQuizResults(lessonId)
      .then((value) => {
        if (active) setResults(value);
      })
      .catch((failure: unknown) => {
        if (active)
          toast.error(failure instanceof Error ? failure.message : 'Results could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [tab, results, lessonId]);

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
      toast.error(failure instanceof Error ? failure.message : 'The quiz could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  async function close() {
    if (
      dirty &&
      !(await confirm({
        message: 'Discard your unsaved quiz changes?',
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
        !results ? (
          <Loading>Loading results…</Loading>
        ) : results.length === 0 ? (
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
                {results.map((row) => (
                  <tr key={row.name + row.lastAttemptAt}>
                    <th scope="row">{row.name}</th>
                    <td>
                      <span className="quiz-results-score">
                        <span
                          style={{
                            width: `${(row.best.score / row.best.total) * 100}%`,
                          }}
                          aria-hidden="true"
                        />
                      </span>
                      {row.best.score}/{row.best.total}
                    </td>
                    <td>{row.attempts}</td>
                    <td>
                      {new Intl.DateTimeFormat(undefined, {
                        dateStyle: 'medium',
                      }).format(new Date(row.lastAttemptAt))}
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
