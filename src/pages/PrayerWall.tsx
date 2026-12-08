import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { HandHeart } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { getPrayerWall, setPrayed } from '../prayer/api';
import type { PrayerWallItem, PrayerWallStatus } from '../prayer/api';
import './Prayer.css';

type Status = PrayerWallStatus;

function timeAgo(value: string) {
  const date = new Date(value);
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  for (const [unit, size] of [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ] as const) {
    if (Math.abs(seconds) >= size)
      return Math.abs(seconds) >= 86400 * 7
        ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
        : format.format(Math.round(seconds / size), unit);
  }
  return 'just now';
}

/** Every prayer request: "Open" until someone prays, then "Prayed for". `embedded` drops the page heading (used as a tab on the Intercessors wall). */
export function PrayerWall({ embedded = false }: { embedded?: boolean }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<Status>('open');
  const [items, setItems] = useState<PrayerWallItem[] | null>(null);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [error, setError] = useState<{
    message: string;
    forbidden: boolean;
  } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getPrayerWall(status)
      .then((page) => {
        if (!active) return;
        setItems(page.items);
        setNextOffset(page.nextOffset);
        setError(null);
      })
      .catch((failure: unknown) => {
        if (!active) return;
        const forbidden =
          typeof failure === 'object' &&
          failure !== null &&
          'status' in failure &&
          failure.status === 403;
        setError({
          forbidden,
          message:
            failure instanceof Error ? failure.message : 'The prayer wall could not be loaded.',
        });
      });
    return () => {
      active = false;
    };
  }, [status, attempt, user?.id]);

  function changeStatus(next: Status) {
    if (next === status) return;
    setItems(null);
    setNextOffset(null);
    setStatus(next);
  }

  async function loadMore() {
    if (nextOffset === null || busy) return;
    setBusy('more');
    try {
      const page = await getPrayerWall(status, nextOffset);
      setItems((current) => [
        ...(current ?? []),
        ...page.items.filter((item) => !current?.some((entry) => entry.id === item.id)),
      ]);
      setNextOffset(page.nextOffset);
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'More requests could not be loaded.',
      );
    } finally {
      setBusy(null);
    }
  }

  async function togglePrayed(item: PrayerWallItem) {
    if (busy) return;
    setBusy(item.id);
    try {
      const result = await setPrayed(item.id, !item.prayedByMe);
      // Your lists are your own: once you've prayed it moves to your "Prayed for", and back if you undo it.
      const moves = status === 'open' ? result.prayedByMe : !result.prayedByMe;
      setItems((current) =>
        moves
          ? (current?.filter((entry) => entry.id !== item.id) ?? null)
          : (current?.map((entry) => (entry.id === item.id ? { ...entry, ...result } : entry)) ??
            null),
      );
      if (moves && status === 'open')
        toast.success('Thank you for praying. It’s now under “Prayed for”.');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not update this request.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={`prayer-wall${embedded ? ' is-embedded' : ''}`}>
      <div className="prayer-wall-header">
        {embedded ? (
          <p className="prayer-wall-intro">
            Prayer requests shared with the church. Please keep them confidential, and mark each one
            as you pray.
          </p>
        ) : (
          <div>
            <h1>Intercessors prayer wall</h1>
            <p>
              Prayer requests shared with the church. Please keep them confidential, and mark each
              one as you pray.
            </p>
          </div>
        )}
        {!error?.forbidden && (
          <div className="prayer-wall-tabs" role="group" aria-label="Show requests">
            <button
              type="button"
              aria-pressed={status === 'open'}
              onClick={() => changeStatus('open')}
            >
              Open
            </button>
            <button
              type="button"
              aria-pressed={status === 'prayed'}
              onClick={() => changeStatus('prayed')}
            >
              Prayed for
            </button>
          </div>
        )}
      </div>
      {error ? (
        error.forbidden ? (
          <div className="prayer-wall-state">
            <h2>This wall is for the Intercessors department</h2>
            <p>
              Ask the department leader to add you if you’d like to pray with the team. Anyone can{' '}
              <Link className="link" to="/prayer">
                share a prayer request
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="prayer-wall-state" role="alert">
            <p>{error.message}</p>
            <button
              className="prayer-wall-more"
              type="button"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
          </div>
        )
      ) : !items ? (
        <Loading>Loading prayer requests…</Loading>
      ) : items.length === 0 ? (
        <div className="prayer-wall-state">
          <h2>{status === 'open' ? 'You’ve prayed for every request' : 'Nothing here yet'}</h2>
          <p>
            {status === 'open'
              ? 'New requests will appear here. Thank you for standing in the gap.'
              : 'Requests move here once you mark that you’ve prayed for them.'}
          </p>
        </div>
      ) : (
        <ul className="prayer-wall-list">
          {items.map((item) => (
            <li key={item.id} className={`prayer-wall-item${item.prayedByMe ? ' is-prayed' : ''}`}>
              <div className="prayer-wall-meta">
                <span aria-hidden="true">{(item.displayName ?? 'A').charAt(0).toUpperCase()}</span>
                <div>
                  <strong>{item.displayName ?? 'Anonymous'}</strong>
                  <time dateTime={item.createdAt}>{timeAgo(item.createdAt)}</time>
                  {item.email && <a href={`mailto:${item.email}`}>{item.email}</a>}
                </div>
              </div>
              <p>{item.message}</p>
              <div className="prayer-wall-actions">
                <button
                  className="prayer-wall-pray"
                  type="button"
                  aria-pressed={item.prayedByMe}
                  disabled={busy === item.id}
                  onClick={() => {
                    void togglePrayed(item);
                  }}
                >
                  <HandHeart size={16} aria-hidden="true" />
                  {item.prayedByMe ? 'I prayed' : 'I’ll pray'}
                </button>
                <span className="prayer-wall-count">
                  {item.prayedCount === 0 ? 'No one yet' : `${item.prayedCount} prayed`}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {items && nextOffset !== null && (
        <button
          className="prayer-wall-more"
          type="button"
          disabled={busy === 'more'}
          onClick={() => {
            void loadMore();
          }}
        >
          {busy === 'more' ? 'Loading…' : 'Load more'}
        </button>
      )}
    </div>
  );
}
