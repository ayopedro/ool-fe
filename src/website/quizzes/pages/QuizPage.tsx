import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { saveToken } from '../../../common/quizzes/api/quizzes';
import type { PublicQuiz } from '../../../common/quizzes/api/quizzes';
import '../../../common/quizzes/components/Quiz.css';
import { QuizCover } from '../components/QuizCover';
import { QuizRunner } from '../components/QuizRunner';
import { QuizResult } from '../components/QuizResult';
import { usePublicQuiz } from '../../../common/quizzes/queries';

/** A quiz shared by link: members start straight away, guests give a name and email. One go each. */
export function QuizPage() {
  const { code = '' } = useParams();
  const { user, loading: authLoading } = useAuth();
  const {
    data: quiz,
    setData: setQuiz,
    error,
    reload,
  } = usePublicQuiz(code, user?.id, !authLoading);

  const update = useCallback(
    (value: PublicQuiz) => {
      if (value.entry?.state === 'started' && value.entry.token) saveToken(code, value.entry.token);
      setQuiz(value);
    },
    [code, setQuiz],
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
          <button className="btn btn-small btn-ghost" type="button" onClick={reload}>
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
          onExpired={reload}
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
