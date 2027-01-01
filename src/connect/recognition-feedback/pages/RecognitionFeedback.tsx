import { useEffect, useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { getRecognitions } from '../../../common/recognition-feedback/api/recognition-feedback';
import type {
  Recognition,
  RecognitionPage,
  RecognitionView,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { errorMessage } from '../../../common/lib/errors';
import '../../../common/site/pages/ChurchPages.css';
import './RecognitionFeedback.css';
import { RECOGNITION_INTRO, RecognitionForm } from '../components/RecognitionForm';
import {
  FEEDBACK_INTRO,
  FeedbackForm,
} from '../../../common/recognition-feedback/components/FeedbackForm';
import { Modal } from '../../../common/components/Modal';
import { Award, MessageSquare } from 'lucide-react';
import { RecognitionItem } from '../components/RecognitionItem';
import { RecognitionPagination } from '../components/RecognitionPagination';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

const TABS: { value: RecognitionView; label: string; empty: string }[] = [
  { value: 'all', label: 'All', empty: 'No recognitions have been shared yet.' },
  {
    value: 'given',
    label: 'Given',
    empty: 'You haven’t recognised anyone yet. Use “Recognise someone” to thank someone.',
  },
  {
    value: 'received',
    label: 'Received',
    empty:
      'Nothing yet. Recognitions naming you, or a group, department or fellowship you belong to, will appear here.',
  },
];

export function RecognitionFeedback() {
  const [tab, setTab] = useState<RecognitionView>('all');
  const [recognitions, setRecognitions] = useState<RecognitionPage | null>(null);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState<'recognition' | 'feedback' | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getRecognitions(0, tab)
      .then((page) => {
        if (!controller.signal.aborted) setRecognitions(page);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setFeedError(errorMessage(failure, 'Recognitions could not be loaded.'));
      });
    return () => controller.abort();
  }, [attempt, tab]);

  function chooseTab(value: RecognitionView) {
    if (value === tab) return;
    setRecognitions(null);
    setFeedError(null);
    setTab(value);
  }

  function retry() {
    setRecognitions(null);
    setFeedError(null);
    setAttempt((value) => value + 1);
  }

  function removeRecognition(id: string) {
    setRecognitions(
      (current) =>
        current && { ...current, items: current.items.filter((entry) => entry.id !== id) },
    );
  }

  function addRecognition(item: Recognition) {
    setOpen(null);
    // A new one is yours, so it belongs under All and Given, not Received.
    if (tab === 'received') return;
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
        <div className="recognition-feedback-actions">
          <button className="btn" type="button" onClick={() => setOpen('recognition')}>
            <Award size={20} aria-hidden="true" />
            Recognise someone
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setOpen('feedback')}>
            <MessageSquare size={20} aria-hidden="true" />
            Share feedback
          </button>
        </div>
      </header>
      <Modal
        open={open === 'recognition'}
        title="Recognise someone"
        description={RECOGNITION_INTRO}
        onClose={() => setOpen(null)}
        size="large"
      >
        <RecognitionForm inModal onSubmitted={addRecognition} />
      </Modal>
      <Modal
        open={open === 'feedback'}
        title="Share private feedback"
        description={FEEDBACK_INTRO}
        onClose={() => setOpen(null)}
      >
        <FeedbackForm inModal onSubmitted={() => setOpen(null)} />
      </Modal>
      <section className="section recognition-feed" aria-labelledby="recognition-feed-heading">
        <h2 id="recognition-feed-heading">Community recognition</h2>
        <p>Thank-yous from across the church family.</p>
        <div className="recognition-tabs" role="tablist" aria-label="Show recognitions">
          {TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              onClick={() => chooseTab(value)}
            >
              {label}
            </button>
          ))}
        </div>
        {feedError ? (
          <ErrorState title="Recognitions could not be loaded" onRetry={retry}>
            {feedError}
          </ErrorState>
        ) : !recognitions ? (
          <Loading>Loading recognitions…</Loading>
        ) : recognitions.items.length === 0 ? (
          <EmptyState size="inline">{TABS.find(({ value }) => value === tab)?.empty}</EmptyState>
        ) : (
          <ul className="recognition-list">
            {recognitions.items.map((item) => (
              <RecognitionItem
                item={item}
                key={item.id}
                onUpdated={(updated) =>
                  setRecognitions(
                    (current) =>
                      current && {
                        ...current,
                        items: current.items.map((entry) =>
                          entry.id === updated.id ? updated : entry,
                        ),
                      },
                  )
                }
                onDeleted={() => removeRecognition(item.id)}
              />
            ))}
          </ul>
        )}
        {recognitions?.nextOffset !== null && recognitions?.nextOffset !== undefined && (
          <RecognitionPagination
            offset={recognitions.nextOffset}
            view={tab}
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
