import { useState } from 'react';
import { triviaDate } from '../../../common/trivia/api/trivia';
import { Loading } from '../../../common/components/Loading';
import { Check, X } from 'lucide-react';
import { Pagination } from '../../../common/components/Pagination';
import { useTriviaHistory } from '../../../common/trivia/queries';

export function TriviaHistory() {
  const [page, setPage] = useState(1);
  const { data, error } = useTriviaHistory(page);
  if (!error && data && data.total === 0) return null;
  return (
    <section className="trivia-history" aria-labelledby="trivia-history-title">
      <h2 id="trivia-history-title">Your answers</h2>
      {error ? (
        <p className="trivia-error" role="alert">
          {error}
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
