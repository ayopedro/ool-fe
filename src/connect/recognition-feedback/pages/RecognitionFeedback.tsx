import { useEffect, useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { getRecognitions } from '../../../common/recognition-feedback/api/recognition-feedback';
import type {
  Recognition,
  RecognitionPage,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { errorMessage } from '../../../common/lib/errors';
import '../../../common/site/pages/ChurchPages.css';
import './RecognitionFeedback.css';
import { RecognitionForm } from '../components/RecognitionForm';
import { FeedbackForm } from '../../../common/recognition-feedback/components/FeedbackForm';
import { RecognitionItem } from '../components/RecognitionItem';
import { RecognitionPagination } from '../components/RecognitionPagination';

export function RecognitionFeedback() {
  const [recognitions, setRecognitions] = useState<RecognitionPage | null>(null);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getRecognitions(0, controller.signal)
      .then((page) => {
        if (!controller.signal.aborted) setRecognitions(page);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setFeedError(errorMessage(failure, 'Recognitions could not be loaded.'));
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setRecognitions(null);
    setFeedError(null);
    setAttempt((value) => value + 1);
  }

  function addRecognition(item: Recognition) {
    setRecognitions(
      (current) =>
        current && {
          ...current,
          items: [item, ...current.items.filter((entry) => entry.id !== item.id)].slice(0, 20),
        },
    );
  }

  return (
    <div className="recognition-feedback">
      <header className="recognition-feedback-header">
        <h1>Recognition &amp; feedback</h1>
        <p>Celebrate someone in our community or share feedback with the church team.</p>
      </header>
      <section
        className="section recognition-feedback-forms"
        aria-label="Recognition and feedback forms"
      >
        <RecognitionForm onSubmitted={addRecognition} />
        <FeedbackForm />
      </section>
      <section className="section recognition-feed" aria-labelledby="recognition-feed-heading">
        <h2 id="recognition-feed-heading">Community recognition</h2>
        <p>Thank-yous from across the church family.</p>
        {feedError ? (
          <div role="alert">
            <p>Recognitions could not be loaded. {feedError}</p>
            <button className="recognition-text-button" type="button" onClick={retry}>
              Try again
            </button>
          </div>
        ) : !recognitions ? (
          <Loading>Loading recognitions…</Loading>
        ) : recognitions.items.length === 0 ? (
          <p>No recognitions have been shared yet.</p>
        ) : (
          <ul className="recognition-list">
            {recognitions.items.map((item) => (
              <RecognitionItem item={item} key={item.id} />
            ))}
          </ul>
        )}
        {recognitions?.nextOffset !== null && recognitions?.nextOffset !== undefined && (
          <RecognitionPagination
            offset={recognitions.nextOffset}
            onLoaded={(page) =>
              setRecognitions(
                (current) =>
                  current && {
                    ...page,
                    items: [
                      ...current.items,
                      ...page.items.filter(
                        (entry) => !current.items.some((existing) => existing.id === entry.id),
                      ),
                    ],
                  },
              )
            }
          />
        )}
      </section>
    </div>
  );
}
