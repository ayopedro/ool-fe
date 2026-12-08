import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ListChecks } from 'lucide-react';
import { getMyQuizzes } from '../api/quizzes';
import '../../trivia/components/Trivia.css';

/** Quizzes the member has handed in, including any taken as a guest with the same email. */
export function MyQuizzes() {
  // Optional: on failure it's simply left out.
  const { data: quizzes } = useQuery({ queryKey: ['quizzes', 'mine'], queryFn: getMyQuizzes });
  if (!quizzes?.length) return null;
  return (
    <section className="trivia-summary" aria-labelledby="my-quizzes-title">
      <div className="trivia-summary-head">
        <h2 id="my-quizzes-title">
          <ListChecks size={19} aria-hidden="true" />
          Quizzes you’ve taken
        </h2>
      </div>
      <ul className="my-quizzes">
        {quizzes.map((quiz) => (
          <li key={quiz.code}>
            <Link to={`/quiz/${quiz.code}`}>{quiz.title}</Link>
            <span>
              {new Intl.DateTimeFormat('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }).format(new Date(quiz.submittedAt))}
            </span>
            <strong>
              {quiz.score}/{quiz.total}
            </strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
