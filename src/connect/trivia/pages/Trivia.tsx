import { useState } from 'react';
import { toast } from 'sonner';
import { BookOpenCheck } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { answerTrivia } from '../../../common/trivia/api/trivia';
import { TriviaStatTiles } from '../components/TriviaWidgets';
import { errorMessage } from '../../../common/lib/errors';
import { queryClient } from '../../../common/lib/queryClient';
import '../../../common/trivia/components/Trivia.css';
import { QuestionCard } from '../components/QuestionCard';
import { TriviaHistory } from '../components/TriviaHistory';
import { useTriviaToday } from '../../../common/trivia/queries';

/** Daily Bible trivia: the same question for the whole church, one go each. */
export function Trivia() {
  const [choice, setChoice] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: today, setData: setToday, error, reload } = useTriviaToday();

  async function submit() {
    if (!today || choice === null || busy) return;
    setBusy(true);
    try {
      const result = await answerTrivia(today.question.id, choice);
      setToday(result);
      void queryClient.invalidateQueries({ queryKey: ['trivia', 'stats'] });
      void queryClient.invalidateQueries({ queryKey: ['trivia', 'history'] });
      if (result.result?.correct)
        toast.success(
          result.stats.streak > 1
            ? `Correct! That’s a ${result.stats.streak}-day streak.`
            : 'Correct!',
        );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your answer could not be saved.'));
      // A new day, or already answered elsewhere: show the latest.
      setChoice(null);
      reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="trivia-page">
      <header className="trivia-head">
        <p className="trivia-eyebrow">
          <BookOpenCheck size={16} aria-hidden="true" />
          Bible trivia
        </p>
        <h1>Today&rsquo;s question</h1>
        <p>One question a day for the whole church. You get one go, so take your time.</p>
      </header>

      {error ? (
        <p className="trivia-error" role="alert">
          {error}{' '}
          <button type="button" className="btn btn-small btn-ghost" onClick={reload}>
            Try again
          </button>
        </p>
      ) : !today ? (
        <Loading>Loading today&rsquo;s question…</Loading>
      ) : (
        <>
          <TriviaStatTiles stats={today.stats} />
          <QuestionCard
            today={today}
            choice={choice}
            busy={busy}
            onChoose={setChoice}
            onSubmit={() => {
              void submit();
            }}
          />
        </>
      )}

      <TriviaHistory />
    </div>
  );
}
