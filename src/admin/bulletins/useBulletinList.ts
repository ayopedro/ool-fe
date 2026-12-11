import { useEffect, useState } from 'react';
import { getBulletins, type Bulletin } from '../../common/bulletins/api/bulletins';
import { messageFor } from '../../common/bulletins/bulletinFormat';

/** Every uploaded bulletin, for admins to replace or delete. */
export function useBulletinList() {
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getBulletins(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setBulletins(items);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) setError(messageFor(failure));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setError(null);
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  return { bulletins, loading, error, refresh };
}
