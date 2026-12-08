import { useQuery } from '@tanstack/react-query';
import { getMyQuestions, AUDIENCE_LABELS } from '../api/questions';
import { dateLabel } from '../format';

export function MyQuestions() {
  // If they can't load, the section is left out.
  const { data: questions } = useQuery({
    queryKey: ['questions', 'mine'],
    queryFn: getMyQuestions,
  });
  if (!questions?.length) return null;
  return (
    <section className="ask-section" id="mine" aria-labelledby="ask-mine-title">
      <h2 id="ask-mine-title">Your questions</h2>
      <ol className="ask-list">
        {questions.map((item) => (
          <li key={item.id} className="ask-item">
            <p className="ask-meta">
              {AUDIENCE_LABELS[item.audience]} · {dateLabel(item.createdAt)}
              {item.anonymous ? ' · Asked anonymously' : ''}
            </p>
            <p className="ask-question">{item.body}</p>
            {item.answer ? (
              <div className="ask-answer">
                <p className="ask-answer-label">
                  Answer
                  {item.answeredAt ? ` · ${dateLabel(item.answeredAt)}` : ''}
                </p>
                <p>{item.answer}</p>
              </div>
            ) : (
              <p className="ask-waiting">
                {item.status === 'ARCHIVED'
                  ? 'Closed without a written answer.'
                  : 'Waiting for an answer.'}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
