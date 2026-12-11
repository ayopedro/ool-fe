import type { QuizSummary } from '../../../common/sunday-school/quizApi';

export function QuizBadge({ summary }: { summary: QuizSummary }) {
  return (
    <span className={`manual-quiz-badge${summary.myBest ? ' is-done' : ''}`}>
      {summary.myBest
        ? `Quiz · best ${summary.myBest.score}/${summary.myBest.total}`
        : `Quiz · ${summary.questionCount} ${summary.questionCount === 1 ? 'question' : 'questions'}`}
    </span>
  );
}
