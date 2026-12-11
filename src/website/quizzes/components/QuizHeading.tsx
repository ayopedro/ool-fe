import type { PublicQuiz } from '../../../common/quizzes/api/quizzes';
import { ListChecks } from 'lucide-react';

export function QuizHeading({ quiz }: { quiz: PublicQuiz }) {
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
