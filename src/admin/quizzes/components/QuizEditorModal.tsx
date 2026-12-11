import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { QuizEditorTabs, type QuizTab } from './QuizEditorTabs';
import { QuizResults } from './QuizResults';
import { toast } from 'sonner';
import { editorProblems, saveQuiz } from '../../../common/sunday-school/quizApi';
import type { EditableQuestion } from '../../../common/sunday-school/quizApi';
import { Modal } from '../../../common/components/Modal';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { QuestionsEditor } from './QuestionsEditor';
import { blankQuestion } from '../../../common/sunday-school/quizApi';
import { errorMessage } from '../../../common/lib/errors';
import './QuizEditorModal.css';
import { useLessonQuizResults, useLessonQuizAdmin } from '../../../common/quizzes/queries';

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
  const [tab, setTab] = useState<QuizTab>('questions');
  const quiz = useLessonQuizAdmin(lessonId);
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
  const results = useLessonQuizResults(lessonId, tab === 'results');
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
      <QuizEditorTabs tab={tab} onTab={setTab} />
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : tab === 'results' ? (
        <QuizResults rows={results.data} error={results.error} />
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
