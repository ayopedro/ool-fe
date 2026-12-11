import { useEffect, useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { Link } from 'react-router-dom';
import { getBulletins, groupBySunday } from '../../../common/bulletins/api/bulletins';
import type { Bulletin } from '../../../common/bulletins/api/bulletins';
import './Bulletins.css';
import { messageFor } from '../../../common/bulletins/bulletinFormat';
import { BulletinSundays } from '../components/BulletinSundays';

export function Bulletins() {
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

  return (
    <div className="bulletins-page page-top">
      <Link className="link" to="/">
        ← Home
      </Link>
      <h1>Sunday bulletins</h1>
      <p className="bulletins-intro">Read the latest bulletin or catch up on previous Sundays.</p>
      {loading ? (
        <Loading className="bulletins-status">Loading bulletins…</Loading>
      ) : error ? (
        <div className="bulletins-status" role="alert">
          <p className="error">{error}</p>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              setError(null);
              setLoading(true);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : bulletins.length === 0 ? (
        <p className="bulletins-status">
          There are no bulletins available yet. Please check back later.
        </p>
      ) : (
        <BulletinSundays sundays={groupBySunday(bulletins)} />
      )}
    </div>
  );
}
