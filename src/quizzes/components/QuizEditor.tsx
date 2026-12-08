import { useConfirmation } from '../../components/useConfirmation';
import { useState } from 'react';
import { type EditableQuestion, blankQuestion, editorProblems } from '../../sunday-school/quizApi';
import { useQuery } from '@tanstack/react-query';
import { getAdminQuiz, saveQuiz } from '../api/quizzes';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { Modal } from '../../components/Modal';
import { MAX_QUESTIONS } from '../adminFormat';
import { Loading } from '../../components/Loading';
import { Lock } from 'lucide-react';
import { QuestionsEditor } from './QuestionsEditor';

export type Settings = {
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

export function QuizEditor({
  id,
  onClose,
  onSaved,
}: {
  id: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const confirm = useConfirmation();
  // Edits live in drafts over the saved quiz, so a refetch never wipes them.
  const [settingsDraft, setSettings] = useState<Settings | null>(
    id ? null : { title: '', description: '', timeLimit: '', closesAt: '', shuffle: true },
  );
  const [questionsDraft, setQuestions] = useState<EditableQuestion[] | null>(
    id ? null : [blankQuestion()],
  );
  const { data: quiz } = useQuery({
    queryKey: ['quizzes', 'admin', id],
    enabled: Boolean(id),
    retry: false,
    queryFn: () =>
      getAdminQuiz(id ?? '').catch((failure: unknown) => {
        toast.error(errorMessage(failure, 'The quiz could not be loaded.'));
        onClose();
        throw failure;
      }),
  });
  const settings =
    settingsDraft ??
    (quiz
      ? {
          title: quiz.title,
          description: quiz.description ?? '',
          timeLimit: quiz.timeLimitMinutes ? String(quiz.timeLimitMinutes) : '',
          closesAt: localInput(quiz.closesAt),
          shuffle: quiz.shuffle,
        }
      : null);
  const questions =
    questionsDraft ??
    (quiz
      ? quiz.questions.map(({ prompt, options, correctIndex, explanation }) => ({
          prompt,
          options,
          correctIndex,
          explanation: explanation ?? '',
        }))
      : null);
  const locked = (quiz?.entries ?? 0) > 0;
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);

  const change = (next: Partial<Settings>) => {
    setDirty(true);
    if (settings) setSettings({ ...settings, ...next });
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
      toast.error(errorMessage(failure, 'The quiz could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  async function close() {
    if (
      dirty &&
      !(await confirm({ message: 'Discard your unsaved changes?', confirmLabel: 'Discard' }))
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
