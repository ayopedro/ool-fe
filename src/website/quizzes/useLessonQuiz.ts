import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { useLoad } from '../../common/hooks/useLoad';
import { errorMessage } from '../../common/lib/errors';
import { getQuiz, submitQuiz } from '../../common/sunday-school/quizApi';
import type { GradedQuiz } from '../../common/sunday-school/quizApi';

/** A lesson quiz: loading it once opened, the chosen answers, and checking them. */
export function useLessonQuiz(lessonId: string) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<GradedQuiz | null>(null);
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLElement>(null);

  const {
    data: quiz,
    setData: setQuiz,
    error,
  } = useLoad(['lesson-quiz', lessonId], () => getQuiz(lessonId), 'The quiz could not be loaded.', {
    enabled: open && Boolean(user),
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!quiz || busy) return;
    if (quiz.questions.some((question) => answers[question.id] === undefined)) {
      toast.error('Answer every question before checking.');
      return;
    }
    setBusy(true);
    try {
      const graded = await submitQuiz(
        lessonId,
        quiz.questions.map((question) => answers[question.id]),
      );
      setResult(graded);
      setQuiz(
        (current) =>
          current && {
            ...current,
            attempts: {
              count: current.attempts.count + 1,
              last: {
                score: graded.score,
                total: graded.total,
                createdAt: new Date().toISOString(),
              },
              best:
                !current.attempts.best ||
                graded.score / graded.total >=
                  current.attempts.best.score / current.attempts.best.total
                  ? {
                      score: graded.score,
                      total: graded.total,
                      createdAt: new Date().toISOString(),
                    }
                  : current.attempts.best,
            },
          },
      );
      top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your answers could not be checked.'));
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setResult(null);
    setAnswers({});
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const choose = (questionId: string, option: number) =>
    setAnswers((current) => ({ ...current, [questionId]: option }));

  return { open, setOpen, answers, choose, result, busy, top, quiz, error, submit, retry };
}
