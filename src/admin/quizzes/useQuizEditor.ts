import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import {
  type EditableQuestion,
  blankQuestion,
  editorProblems,
} from '../../common/sunday-school/quizApi';
import { errorMessage } from '../../common/lib/errors';
import { getAdminQuiz, saveQuiz } from '../../common/quizzes/api/quizzes';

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

export function useQuizEditor(id: string | null, onClose: () => void, onSaved: () => void) {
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

  const editQuestions = (next: EditableQuestion[]) => {
    setDirty(true);
    setQuestions(next);
  };

  return { settings, questions, locked, busy, change, editQuestions, save, close };
}
