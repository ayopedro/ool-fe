import type { PublicQuiz, QuizEntry, QuizResultRow } from '../../../common/quizzes/api/quizzes';
import { QuizHeading } from './QuizHeading';
import { Check, X } from 'lucide-react';

export function QuizResult({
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

export function ReviewRow({ row, number }: { row: QuizResultRow; number: number }) {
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
