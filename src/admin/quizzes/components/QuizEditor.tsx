import { Lock } from 'lucide-react';
import { Modal } from '../../../common/components/Modal';
import { Loading } from '../../../common/components/Loading';
import { MAX_QUESTIONS } from '../adminFormat';
import { useQuizEditor } from '../useQuizEditor';
import { QuestionsEditor } from './QuestionsEditor';
import { QuizSettingsFields } from './QuizSettingsFields';

export function QuizEditor({
  id,
  onClose,
  onSaved,
}: {
  id: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { settings, questions, locked, busy, change, editQuestions, save, close } = useQuizEditor(
    id,
    onClose,
    onSaved,
  );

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
          <QuizSettingsFields settings={settings} change={change} />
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
            onChange={editQuestions}
          />
        </>
      )}
    </Modal>
  );
}
