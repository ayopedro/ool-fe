import { useEffect, useRef, useState } from 'react';
import { Loading } from './Loading';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle2, CircleHelp, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { getQuiz, submitQuiz } from '../sunday-school/quizApi';
import type { GradedQuiz, MemberQuiz, QuizSummary } from '../sunday-school/quizApi';
import './LessonQuiz.css';

function ScoreRing({ score, total }: { score: number; total: number }) {
  const share = total ? score / total : 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="quiz-ring" role="img" aria-label={`${score} out of ${total}`}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r={radius} className="quiz-ring-track" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          className="quiz-ring-fill"
          strokeDasharray={`${share * circumference} ${circumference}`}
        />
      </svg>
      <span>
        <strong>{score}</strong>/{total}
      </span>
    </div>
  );
}

function message(score: number, total: number) {
  const share = total ? score / total : 0;
  if (share === 1) return 'Excellent! Every answer correct.';
  if (share >= 0.7) return 'Well done. You know this lesson well.';
  if (share >= 0.4) return 'Good effort. Read the notes below and try again.';
  return 'Keep going. Re-read the lesson and have another go.';
}

/** Quiz shown at the end of a Sunday school lesson. Scores are saved for signed-in members. */
export function LessonQuiz({ lessonId, summary }: { lessonId: string; summary: QuizSummary }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [quiz, setQuiz] = useState<MemberQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<GradedQuiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open || !user) return;
    let active = true;
    getQuiz(lessonId)
      .then((value) => {
        if (active) {
          setQuiz(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'The quiz could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [open, user, lessonId]);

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
      toast.error(
        failure instanceof Error ? failure.message : 'Your answers could not be checked.',
      );
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setResult(null);
    setAnswers({});
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const best = quiz?.attempts.best ?? summary.myBest;
  const outcomes = new Map(result?.results.map((item) => [item.questionId, item]));

  return (
    <section className="lesson-quiz" ref={top} aria-labelledby="lesson-quiz-title">
      <div className="lesson-quiz-head">
        <span className="lesson-quiz-icon" aria-hidden="true">
          <CircleHelp size={22} />
        </span>
        <div>
          <h2 id="lesson-quiz-title">Lesson quiz</h2>
          <p>
            {summary.questionCount} {summary.questionCount === 1 ? 'question' : 'questions'} to
            check what you’ve learned
            {best ? ` · Your best: ${best.score}/${best.total}` : ''}
          </p>
        </div>
        {best && best.score === best.total && (
          <span className="lesson-quiz-badge">
            <Trophy size={14} aria-hidden="true" />
            Full marks
          </span>
        )}
      </div>

      {loading ? null : !user ? (
        <div className="lesson-quiz-cta">
          <p>Sign in to take the quiz and keep track of your scores.</p>
          <Link className="btn btn-small" to="/login" state={{ returnTo: location.pathname }}>
            Sign in to take the quiz
          </Link>
        </div>
      ) : !open ? (
        <div className="lesson-quiz-cta">
          <p>
            {best
              ? 'Take it again any time. Your best score is kept.'
              : 'Ready? It only takes a minute.'}
          </p>
          <button className="btn btn-small" type="button" onClick={() => setOpen(true)}>
            {best ? 'Retake the quiz' : 'Start the quiz'}
          </button>
        </div>
      ) : error ? (
        <p className="lesson-quiz-error" role="alert">
          {error}
        </p>
      ) : !quiz ? (
        <Loading>Loading the quiz…</Loading>
      ) : (
        <>
          {result && (
            <div className="lesson-quiz-result" role="status">
              <ScoreRing score={result.score} total={result.total} />
              <div>
                <h3>{message(result.score, result.total)}</h3>
                <p>
                  Your score has been saved.
                  {quiz.attempts.count > 1 ? ` Attempt ${quiz.attempts.count}.` : ''}
                </p>
                <button className="btn btn-ghost btn-small" type="button" onClick={retry}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Try again
                </button>
              </div>
            </div>
          )}
          <form
            className="lesson-quiz-form"
            onSubmit={(event) => {
              void submit(event);
            }}
            noValidate
          >
            {quiz.questions.map((question, index) => {
              const outcome = outcomes.get(question.id);
              return (
                <fieldset
                  key={question.id}
                  className={`lesson-quiz-question${outcome ? (outcome.correct ? ' is-correct' : ' is-wrong') : ''}`}
                  disabled={Boolean(result)}
                >
                  <legend>
                    <span>Question {index + 1}</span>
                    {question.prompt}
                  </legend>
                  <div className="lesson-quiz-options">
                    {question.options.map((option, optionIndex) => {
                      const state = outcome
                        ? optionIndex === outcome.correctIndex
                          ? 'correct'
                          : optionIndex === outcome.chosen
                            ? 'wrong'
                            : ''
                        : '';
                      return (
                        <label
                          key={optionIndex}
                          className={`lesson-quiz-option${state ? ` is-${state}` : ''}`}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            checked={answers[question.id] === optionIndex}
                            onChange={() =>
                              setAnswers((current) => ({
                                ...current,
                                [question.id]: optionIndex,
                              }))
                            }
                          />
                          <span className="lesson-quiz-letter" aria-hidden="true">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span>{option}</span>
                          {state === 'correct' && (
                            <CheckCircle2 size={18} aria-label="Correct answer" />
                          )}
                          {state === 'wrong' && <XCircle size={18} aria-label="Your answer" />}
                        </label>
                      );
                    })}
                  </div>
                  {outcome && (
                    <p className="lesson-quiz-feedback">
                      <strong>{outcome.correct ? 'Correct.' : 'Not quite.'}</strong>
                      {outcome.explanation ? ` ${outcome.explanation}` : ''}
                    </p>
                  )}
                </fieldset>
              );
            })}
            {!result && (
              <div className="lesson-quiz-actions">
                <span>
                  {Object.keys(answers).length} of {quiz.questions.length} answered
                </span>
                <button className="btn" type="submit" disabled={busy}>
                  {busy ? 'Checking…' : 'Check my answers'}
                </button>
              </div>
            )}
          </form>
        </>
      )}
    </section>
  );
}
