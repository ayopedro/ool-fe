import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check, Clock, ListChecks, X } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { useConfirmation } from '../components/Confirmation';
import { Loading } from '../components/Loading';
import { getQuiz, saveToken, startQuiz, submitQuiz } from '../quizzes/api';
import type { PublicQuiz, QuizEntry, QuizResultRow } from '../quizzes/api';
import '../quizzes/Quiz.css';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

function minutes(value: number) {
  return `${value} ${value === 1 ? 'minute' : 'minutes'}`;
}

/** A quiz shared by link: members start straight away, guests give a name and email. One go each. */
export function QuizPage() {
  const { code = '' } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [quiz, setQuiz] = useState<PublicQuiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    getQuiz(code)
      .then((value) => {
        if (active) {
          setQuiz(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'This quiz could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [code, authLoading, user?.id, attempt]);

  const update = useCallback(
    (value: PublicQuiz) => {
      if (value.entry?.state === 'started' && value.entry.token) saveToken(code, value.entry.token);
      setQuiz(value);
    },
    [code],
  );

  return (
    <div className="quiz-shell">
      {error ? (
        <div className="quiz-card quiz-message">
          <h1>Quiz not found</h1>
          <p>
            {error === 'Quiz not found'
              ? 'Check the link you were given. The quiz may not have been opened yet.'
              : error}
          </p>
          <button
            className="btn btn-small btn-ghost"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !quiz ? (
        <Loading>Loading the quiz…</Loading>
      ) : quiz.entry?.state === 'submitted' ? (
        <QuizResult quiz={quiz} entry={quiz.entry} />
      ) : quiz.entry?.state === 'started' ? (
        <QuizRunner
          key={quiz.entry.startedAt}
          quiz={quiz}
          entry={quiz.entry}
          onDone={update}
          onExpired={() => setAttempt((n) => n + 1)}
        />
      ) : (
        <QuizCover
          quiz={quiz}
          signedInAs={
            user?.profile
              ? `${user.profile.firstName} ${user.profile.lastName}`
              : user
                ? user.email
                : null
          }
          onStarted={update}
        />
      )}
    </div>
  );
}

function QuizHeading({ quiz }: { quiz: PublicQuiz }) {
  return (
    <header className="quiz-heading">
      <p className="quiz-eyebrow">
        <ListChecks size={16} aria-hidden="true" />
        Quiz
      </p>
      <h1>{quiz.title}</h1>
      {quiz.description && <p className="quiz-description">{quiz.description}</p>}
    </header>
  );
}

function QuizCover({
  quiz,
  signedInAs,
  onStarted,
}: {
  quiz: PublicQuiz;
  signedInAs: string | null;
  onStarted: (quiz: PublicQuiz) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  async function start(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!signedInAs && (!name.trim() || !email.trim())) {
      toast.error('Give your name and email address to start.');
      return;
    }
    setBusy(true);
    try {
      onStarted(
        await startQuiz(
          quiz.code,
          signedInAs ? undefined : { name: name.trim(), email: email.trim() },
        ),
      );
    } catch (failure) {
      toast.error(message(failure, 'The quiz could not be started.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="quiz-card">
      <QuizHeading quiz={quiz} />
      <ul className="quiz-facts">
        <li>
          <ListChecks size={16} aria-hidden="true" />
          {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}
        </li>
        <li>
          <Clock size={16} aria-hidden="true" />
          {quiz.timeLimitMinutes
            ? `${minutes(quiz.timeLimitMinutes)} once you start`
            : 'No time limit'}
        </li>
        <li>
          <Check size={16} aria-hidden="true" />
          One go only: you can’t retake it
        </li>
      </ul>
      {!quiz.open ? (
        <p className="quiz-closed" role="status">
          This quiz isn’t open at the moment. Ask your teacher when it starts.
        </p>
      ) : (
        <form
          className="quiz-start"
          onSubmit={(event) => {
            void start(event);
          }}
        >
          {signedInAs ? (
            <p className="quiz-who">
              Taking it as <strong>{signedInAs}</strong>.
            </p>
          ) : (
            <>
              <p className="quiz-who">
                Not a member yet? Just tell us who you are.{' '}
                <Link className="link" to="/login" state={{ returnTo: `/quiz/${quiz.code}` }}>
                  Members, sign in
                </Link>
              </p>
              <div className="quiz-guest">
                <label>
                  Your name
                  <input
                    value={name}
                    maxLength={120}
                    autoComplete="name"
                    required
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label>
                  Email address
                  <input
                    type="email"
                    value={email}
                    maxLength={254}
                    autoComplete="email"
                    required
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
              </div>
              <p className="quiz-small">
                We use your email so each person takes the quiz once. If you join Oasis Connect
                later with the same email, your score will be there.
              </p>
            </>
          )}
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Starting…' : 'Start the quiz'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
}

/** Remembers answers in this browser so a refresh doesn't lose them. */
function useDraft(token: string | null) {
  const key = token ? `ool-quiz-answers-${token.slice(0, 16)}` : null;
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    if (!key) return {};
    try {
      return JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, number>;
    } catch {
      return {};
    }
  });
  useEffect(() => {
    if (key)
      try {
        localStorage.setItem(key, JSON.stringify(answers));
      } catch {
        /* private mode */
      }
  }, [key, answers]);
  const clear = useCallback(() => {
    if (key)
      try {
        localStorage.removeItem(key);
      } catch {
        /* private mode */
      }
  }, [key]);
  return [answers, setAnswers, clear] as const;
}

function useCountdown(deadline: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);
  return deadline ? Math.max(0, Math.floor((new Date(deadline).getTime() - now) / 1000)) : null;
}

function QuizRunner({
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
        toast.error(message(failure, 'Your answers could not be handed in.'));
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
            className="btn btn-small"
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

function QuizResult({
  quiz,
  entry,
}: {
  quiz: PublicQuiz;
  entry: Extract<QuizEntry, { state: 'submitted' }>;
}) {
  const percent = entry.total ? Math.round((entry.score / entry.total) * 100) : 0;
  const verdict =
    percent === 100
      ? 'Full marks! Brilliant.'
      : percent >= 70
        ? 'Well done!'
        : percent >= 40
          ? 'Good effort.'
          : 'Thanks for taking part.';
  return (
    <div className="quiz-card">
      <QuizHeading quiz={quiz} />
      <div className="quiz-score" role="status">
        <p className="quiz-score-number">
          {entry.score}
          <span>/{entry.total}</span>
        </p>
        <div>
          <p className="quiz-score-verdict">{verdict}</p>
          <p>You got {percent}% right. Here are the answers.</p>
        </div>
      </div>
      <ol className="quiz-review">
        {entry.results.map((row, index) => (
          <ReviewRow key={row.questionId} row={row} number={index + 1} />
        ))}
      </ol>
    </div>
  );
}

function ReviewRow({ row, number }: { row: QuizResultRow; number: number }) {
  return (
    <li className={row.correct ? 'is-correct' : 'is-wrong'}>
      <p className="quiz-review-question">
        <span className="quiz-review-mark" aria-hidden="true">
          {row.correct ? <Check size={14} /> : <X size={14} />}
        </span>
        {number}. {row.prompt}
        <span className="sr-only">{row.correct ? ' (right)' : ' (wrong)'}</span>
      </p>
      <p className="quiz-review-answer">
        {row.correct ? (
          <>
            You answered <strong>{row.options[row.correctIndex]}</strong>
          </>
        ) : (
          <>
            {row.chosen === null ? 'Not answered.' : <>You answered {row.options[row.chosen]}.</>}{' '}
            The answer is <strong>{row.options[row.correctIndex]}</strong>
          </>
        )}
      </p>
      {row.explanation && <p className="quiz-review-explanation">{row.explanation}</p>}
    </li>
  );
}
