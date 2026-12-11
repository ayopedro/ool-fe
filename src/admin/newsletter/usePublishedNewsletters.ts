import { useEffect, useState } from 'react';
import {
  type PublishedNewsletter,
  getPublishedNewsletters,
} from '../../common/newsletter/api/newsletter';
import { messageFor } from '../../common/newsletter/messages';

/** Newsletters published in the content editor. onLoad runs as each load starts; keep it stable. */
export function usePublishedNewsletters(onLoad: () => void) {
  const [newsletters, setNewsletters] = useState<PublishedNewsletter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    onLoad();
    Promise.resolve()
      .then(() => getPublishedNewsletters(controller.signal))
      .then((items) => {
        if (!controller.signal.aborted) setNewsletters(items);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) setError(messageFor(failure));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, onLoad]);

  return {
    newsletters,
    loading,
    error,
    refresh: () => {
      setLoading(true);
      setError(null);
      setAttempt((value) => value + 1);
    },
  };
}
