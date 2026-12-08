import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { BookOpenCheck, Check, X } from 'lucide-react';
import { Loading } from '../components/Loading';
import { Pagination } from '../components/Pagination';
import {
  answerTrivia,
  DIFFICULTY_LABELS,
  getTriviaHistory,
  getTriviaToday,
  LETTERS,
  triviaDate,
} from '../trivia/api';
import type { Page, TriviaAnswer, TriviaToday } from '../trivia/api';
import { TriviaStatTiles } from '../trivia/TriviaWidgets';
import '../trivia/Trivia.css';

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

/** Daily Bible trivia: the same question for the whole church, one go each. */
export function Trivia() {
  const [today, setToday] = useState<TriviaToday | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [historyVersion, setHistoryVersion] = useState(0);

  useEffect(() => {
    let active = true;
    getTriviaToday()
      .then((value) => {
        if (active) {
          setToday(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'Today’s question could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  async function submit() {
    if (!today || choice === null || busy) return;
    setBusy(true);
    try {
      const result = await answerTrivia(today.question.id, choice);
      setToday(result);
      setHistoryVersion((n) => n + 1);
      if (result.result?.correct)
        toast.success(
          result.stats.streak > 1
            ? `Correct! That’s a ${result.stats.streak}-day streak.`
            : 'Correct!',
        );
    } catch (failure) {
      toast.error(message(failure, 'Your answer could not be saved.'));
      // A new day, or already answered elsewhere: show the latest.
      setChoice(null);
      setAttempt((n) => n + 1);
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
        <h1>Today’s question</h1>
        <p>One question a day for the whole church. You get one go, so take your time.</p>
      </header>

      {error ? (
        <p className="trivia-error" role="alert">
          {error}{' '}
          <button
            type="button"
            className="btn btn-small btn-ghost"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !today ? (
        <Loading>Loading today’s question…</Loading>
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

      <TriviaHistory key={historyVersion} />
    </div>
  );
}

function QuestionCard({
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

function TriviaHistory() {
  const [page, setPage] = useState(1);
  const [state, setState] = useState<{
    page: number;
    data: Page<TriviaAnswer> | null;
    error: string | null;
  }>({ page: 0, data: null, error: null });

  useEffect(() => {
    let active = true;
    getTriviaHistory(page)
      .then((data) => {
        if (active) setState({ page, data, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            page,
            data: null,
            error: message(failure, 'Your answers could not be loaded.'),
          });
      });
    return () => {
      active = false;
    };
  }, [page]);

  const data = state.page === page ? state.data : null;
  if (state.page === page && !state.error && data && data.total === 0) return null;
  return (
    <section className="trivia-history" aria-labelledby="trivia-history-title">
      <h2 id="trivia-history-title">Your answers</h2>
      {state.error ? (
        <p className="trivia-error" role="alert">
          {state.error}
        </p>
      ) : !data ? (
        <Loading>Loading your answers…</Loading>
      ) : (
        <>
          <ol className="trivia-history-list">
            {data.data.map((item) => (
              <li key={item.date} className={item.correct ? 'is-correct' : 'is-wrong'}>
                <span className="trivia-history-mark" aria-hidden="true">
                  {item.correct ? <Check size={15} /> : <X size={15} />}
                </span>
                <div>
                  <p className="trivia-history-date">
                    {triviaDate(item.date)}
                    <span className="sr-only">{item.correct ? ', right' : ', wrong'}</span>
                  </p>
                  <p className="trivia-history-question">{item.question}</p>
                  <p className="trivia-history-answer">
                    {item.correct ? (
                      <>
                        You answered <strong>{item.options[item.choice]}</strong>
                      </>
                    ) : (
                      <>
                        You answered {item.options[item.choice]}. The answer was{' '}
                        <strong>{item.options[item.answerIndex]}</strong>
                      </>
                    )}
                    {item.reference ? ` · ${item.reference}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            pageSize={data.pageSize}
            label="Your answer pages"
            onPage={setPage}
          />
        </>
      )}
    </section>
  );
}
