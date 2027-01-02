import { type PublicQuiz, type QuizEntry, submitQuiz } from '../../../common/quizzes/api/quizzes';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { useState, useRef, useCallback, useEffect } from 'react';
import { useDraft, useCountdown } from '../useQuizRunner';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { Loading } from '../../../common/components/Loading';
import { Clock, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { LETTERS } from '../quizFormat';

export function QuizRunner({
  quiz,
  entry,
  onDone,
  onExpired,
}: {
  quiz: PublicQuiz;
  entry: Extract<QuizEntry, { state: 'started' }>;
  onDone: (quiz: PublicQuiz) => void;
  onExpired: () => void;
}) {
  const confirm = useConfirmation();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers, clearDraft] = useDraft(entry.token);
  const [busy, setBusy] = useState(false);
  const left = useCountdown(entry.deadline);
  const handedIn = useRef(false);
  const questions = entry.questions;
  const question = questions[index];
  const answered = questions.filter((item) => answers[item.id] !== undefined).length;

  const handIn = useCallback(
    async (automatic = false) => {
      if (handedIn.current || !entry.token) return;
      handedIn.current = true;
      setBusy(true);
      try {
        const result = await submitQuiz(
          quiz.code,
          entry.token,
          Object.entries(answers).map(([questionId, choice]) => ({ questionId, choice })),
        );
        clearDraft();
        if (automatic) toast.info('Time’s up. Your answers have been handed in.');
        onDone(result);
      } catch (failure) {
        handedIn.current = false;
        toast.error(errorMessage(failure, 'Your answers could not be handed in.'));
        if (automatic) onExpired();
      } finally {
        setBusy(false);
      }
    },
    [answers, clearDraft, entry.token, onDone, onExpired, quiz.code],
  );

  useEffect(() => {
    if (left === 0) void handIn(true);
  }, [left, handIn]);

  async function finish() {
    const blank = questions.length - answered;
    if (
      blank &&
      !(await confirm({
        message: `You haven’t answered ${blank} ${blank === 1 ? 'question' : 'questions'}. Hand in anyway? You can’t change your answers afterwards.`,
        confirmLabel: 'Hand in',
      }))
    )
      return;
    if (
      !blank &&
      !(await confirm({
        message: 'Hand in your answers? You can’t change them afterwards.',
        confirmLabel: 'Hand in',
      }))
    )
      return;
    await handIn();
  }

  if (!entry.token)
    return (
      <div className="quiz-card quiz-message">
        <h1>{quiz.title}</h1>
        <p>You started this quiz on another device. Finish it there.</p>
      </div>
    );
  if (!question) return <Loading>Loading…</Loading>;
  const clock =
    left === null ? null : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <div className="quiz-card quiz-runner">
      <div className="quiz-runner-top">
        <p className="quiz-progress-label">
          Question {index + 1} of {questions.length}
          <span>{answered} answered</span>
        </p>
        {clock && (
          <p
            className={`quiz-clock${left !== null && left <= 60 ? ' is-low' : ''}`}
            role="timer"
            aria-live={left !== null && left <= 60 ? 'polite' : 'off'}
          >
            <Clock size={16} aria-hidden="true" />
            {clock}
          </p>
        )}
      </div>
      <div className="quiz-progress" aria-hidden="true">
        <span style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>
      <h2 id="quiz-question">{question.prompt}</h2>
      <div className="quiz-options" role="radiogroup" aria-labelledby="quiz-question">
        {question.options.map((option, position) => (
          <button
            key={position}
            type="button"
            role="radio"
            aria-checked={answers[question.id] === position}
            className={`quiz-option${answers[question.id] === position ? ' is-chosen' : ''}`}
            disabled={busy}
            onClick={() => setAnswers({ ...answers, [question.id]: position })}
          >
            <span className="quiz-letter" aria-hidden="true">
              {LETTERS[position]}
            </span>
            <span>{option}</span>
          </button>
        ))}
      </div>
      <nav className="quiz-dots" aria-label="Questions">
        {questions.map((item, position) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Question ${position + 1}${answers[item.id] !== undefined ? ', answered' : ''}`}
            aria-current={position === index ? 'step' : undefined}
            className={answers[item.id] !== undefined ? 'is-answered' : undefined}
            onClick={() => setIndex(position)}
          >
            {position + 1}
          </button>
        ))}
      </nav>
      <div className="quiz-runner-actions">
        <button
          className="btn btn-ghost btn-small"
          type="button"
          disabled={index === 0 || busy}
          onClick={() => setIndex(index - 1)}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
        {index < questions.length - 1 ? (
          <button
            className="btn btn-small is-icon-end"
            type="button"
            disabled={busy}
            onClick={() => setIndex(index + 1)}
          >
            Next
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button
            className="btn btn-small"
            type="button"
            disabled={busy}
            onClick={() => {
              void finish();
            }}
          >
            {busy ? 'Handing in…' : 'Hand in'}
            <Check size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
