import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { Link } from 'react-router-dom';
import { Cake, Heart, PartyPopper } from 'lucide-react';
import { getCelebrations, celebrationLabel } from '../feed/celebrations';
import type { Celebration } from '../feed/celebrations';
import './Celebrations.css';

function dayHeading(item: Celebration) {
  if (item.daysAway === 0) return 'Today';
  if (item.daysAway === 1) return 'Tomorrow';
  const date = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${item.date}T12:00:00`));
  return `In ${item.daysAway} days · ${date}`;
}

/** Every opted-in birthday and wedding anniversary in the next month, grouped by day. */
export function Celebrations() {
  const [items, setItems] = useState<Celebration[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getCelebrations(31)
      .then((value) => {
        if (active) {
          setItems(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error ? failure.message : 'Celebrations could not be loaded.',
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const days = new Map<string, Celebration[]>();
  for (const item of items ?? []) days.set(item.date, [...(days.get(item.date) ?? []), item]);

  return (
    <div className="celebrations-page">
      <header className="celebrations-header">
        <span aria-hidden="true">
          <PartyPopper size={24} />
        </span>
        <div>
          <h1>Celebrations</h1>
          <p>Birthdays and wedding anniversaries across the church family over the next month.</p>
        </div>
      </header>
      {error ? (
        <div className="celebrations-empty" role="alert">
          <p>{error}</p>
          <button
            className="btn btn-small"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !items ? (
        <Loading>Loading celebrations…</Loading>
      ) : items.length === 0 ? (
        <div className="celebrations-empty">
          <h2>Nothing coming up this month</h2>
          <p>When members share their special days, they&apos;ll appear here.</p>
        </div>
      ) : (
        <ol className="celebrations-days">
          {[...days.entries()].map(([date, list]) => (
            <li key={date} className={list[0].daysAway === 0 ? 'is-today' : undefined}>
              <h2>
                <time dateTime={date}>{dayHeading(list[0])}</time>
              </h2>
              <ul>
                {list.map((item) => (
                  <li key={`${item.memberId}-${item.type}`}>
                    <span
                      className={`celebrations-icon ${item.type === 'BIRTHDAY' ? 'is-birthday' : 'is-wedding'}`}
                      aria-hidden="true"
                    >
                      {item.type === 'BIRTHDAY' ? <Cake size={18} /> : <Heart size={18} />}
                    </span>
                    <div>
                      <strong>
                        <Link to={`/portal/people/${encodeURIComponent(item.memberId)}`}>
                          {item.name}
                        </Link>
                      </strong>
                      <span>{celebrationLabel(item.type)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
      <p className="celebrations-note">
        Only members who choose to share appear here, and only the day and month are shown.{' '}
        <Link className="link" to="/portal/profile">
          Manage yours in your profile
        </Link>
        .
      </p>
    </div>
  );
}
