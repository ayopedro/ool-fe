import { Link, useLocation } from 'react-router-dom';
import { CircleHelp, RotateCcw, Trophy } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import type { QuizSummary } from '../../../common/sunday-school/quizApi';
import { useLessonQuiz } from '../useLessonQuiz';
import { LessonQuizQuestion } from './LessonQuizQuestion';
import './LessonQuiz.css';
import { ScoreRing } from './ScoreRing';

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
  const { open, setOpen, answers, choose, result, busy, top, quiz, error, submit, retry } =
    useLessonQuiz(lessonId);

  const best = quiz?.attempts.best ?? summary.myBest;
  const outcomes = new Map(result?.results.map((item) => [item.questionId, item]));

  return (
    <section className="lesson-quiz" ref={top} aria-labelledby="lesson-quiz-title">
      <div className="lesson-quiz-head">
        <span className="lesson-quiz-icon" aria-hidden="true">
          <CircleHelp size={24} />
        </span>
        <div>
          <h2 id="lesson-quiz-title">Lesson quiz</h2>
          <p>
            {summary.questionCount} {summary.questionCount === 1 ? 'question' : 'questions'} to
            check what you&rsquo;ve learned
            {best ? ` · Your best: ${best.score}/${best.total}` : ''}
          </p>
        </div>
        {best && best.score === best.total && (
          <span className="lesson-quiz-badge">
            <Trophy size={16} aria-hidden="true" />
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
                  <RotateCcw size={16} aria-hidden="true" />
                  Retake quiz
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
            {quiz.questions.map((question, index) => (
              <LessonQuizQuestion
                key={question.id}
                question={question}
                index={index}
                outcome={outcomes.get(question.id)}
                locked={Boolean(result)}
                answer={answers[question.id]}
                onChoose={(option) => choose(question.id, option)}
              />
            ))}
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
