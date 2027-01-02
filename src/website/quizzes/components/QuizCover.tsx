import { type PublicQuiz, startQuiz } from '../../../common/quizzes/api/quizzes';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { QuizHeading } from './QuizHeading';
import { ListChecks, Clock, Check, ArrowRight } from 'lucide-react';
import { minutes } from '../quizFormat';
import { Link } from 'react-router-dom';

export function QuizCover({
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
      toast.error(errorMessage(failure, 'The quiz could not be started.'));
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
          One go only: you can&rsquo;t retake it
        </li>
      </ul>
      {!quiz.open ? (
        <p className="quiz-closed" role="status">
          This quiz isn&rsquo;t open at the moment. Ask your teacher when it starts.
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
                    placeholder="e.g. Mary Hart"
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
                    placeholder="you@example.com"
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
          <button className="btn is-icon-end" type="submit" disabled={busy}>
            {busy ? 'Starting…' : 'Start the quiz'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
}
