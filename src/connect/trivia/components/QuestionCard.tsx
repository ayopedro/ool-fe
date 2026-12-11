import { shareTrivia } from '../share';
import { toast } from 'sonner';
import {
  type TriviaToday,
  DIFFICULTY_LABELS,
  triviaDate,
  LETTERS,
} from '../../../common/trivia/api/trivia';
import { Check, X, Share2 } from 'lucide-react';

async function share(correct: boolean, streak: number) {
  try {
    if ((await shareTrivia(correct, streak)) === 'copied')
      toast.success('Copied. Paste it into a message to challenge a friend.');
  } catch {
    toast.error('Sharing didn’t work on this device.');
  }
}

export function QuestionCard({
  today,
  choice,
  busy,
  onChoose,
  onSubmit,
}: {
  today: TriviaToday;
  choice: number | null;
  busy: boolean;
  onChoose: (choice: number) => void;
  onSubmit: () => void;
}) {
  const { question, result } = today;
  const answered = Boolean(result);
  const percent =
    result && result.church.answered
      ? Math.round((result.church.correct / result.church.answered) * 100)
      : null;
  return (
    <section
      className={`trivia-card${result ? (result.correct ? ' is-correct' : ' is-wrong') : ''}`}
      aria-labelledby="trivia-question"
    >
      <p className="trivia-meta">
        <span className={`trivia-level is-${question.difficulty.toLowerCase()}`}>
          {DIFFICULTY_LABELS[question.difficulty]}
        </span>
        {triviaDate(today.date)}
      </p>
      <h2 id="trivia-question">{question.question}</h2>
      <div
        className="trivia-options"
        role={answered ? undefined : 'radiogroup'}
        aria-labelledby="trivia-question"
      >
        {question.options.map((option, index) => {
          const isAnswer = result?.answerIndex === index;
          const isChoice = result ? result.choice === index : choice === index;
          const state = result
            ? isAnswer
              ? ' is-answer'
              : isChoice
                ? ' is-missed'
                : ' is-faded'
            : isChoice
              ? ' is-chosen'
              : '';
          return (
            <button
              key={index}
              type="button"
              className={`trivia-option${state}`}
              disabled={answered || busy}
              role={answered ? undefined : 'radio'}
              aria-checked={answered ? undefined : isChoice}
              onClick={() => onChoose(index)}
            >
              <span className="trivia-letter" aria-hidden="true">
                {result && isAnswer ? (
                  <Check size={16} />
                ) : result && isChoice ? (
                  <X size={16} />
                ) : (
                  LETTERS[index]
                )}
              </span>
              <span>{option}</span>
              {result && isChoice && <span className="sr-only">(your answer)</span>}
              {result && isAnswer && <span className="sr-only">(right answer)</span>}
            </button>
          );
        })}
      </div>
      {result ? (
        <div className="trivia-result" role="status">
          <p className="trivia-verdict">
            {result.correct ? (
              'Correct, well done!'
            ) : (
              <>
                Not this time. The answer is{' '}
                <strong>
                  {LETTERS[result.answerIndex]}: {question.options[result.answerIndex]}
                </strong>
                .
              </>
            )}
          </p>
          {result.reference && (
            <p>
              Read it in <strong>{result.reference}</strong>.
            </p>
          )}
          {percent !== null && (
            <p className="trivia-church">
              {percent}% of the{' '}
              {result.church.answered === 1 ? 'one person' : `${result.church.answered} people`} who
              answered today got it right.
            </p>
          )}
          <p className="trivia-next">Come back tomorrow for the next question.</p>
          <div className="trivia-share">
            <p>
              {result.correct ? 'Think others can get it too?' : 'See how others get on.'} Challenge
              a friend to today&rsquo;s question.
            </p>
            <button
              type="button"
              className="btn btn-small"
              onClick={() => {
                void share(result.correct, today.stats.streak);
              }}
            >
              <Share2 size={16} aria-hidden="true" />
              Share today&rsquo;s trivia
            </button>
          </div>
        </div>
      ) : (
        <div className="trivia-actions">
          <button
            type="button"
            className="btn"
            disabled={choice === null || busy}
            onClick={onSubmit}
          >
            {busy ? 'Checking…' : 'Lock in my answer'}
          </button>
          <small>
            {choice === null
              ? 'Choose an answer first.'
              : 'You can’t change it once it’s locked in.'}
          </small>
        </div>
      )}
    </section>
  );
}
