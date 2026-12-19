import { Loading } from '../../../common/components/Loading';
import { Link } from 'react-router-dom';
import { Cake, Heart, PartyPopper } from 'lucide-react';
import { celebrationKey, celebrationLabel, localDate } from '../../../common/feed/celebrations';
import { useOwnCelebrations } from '../ownCelebrations';
import { Confetti } from '../../components/Confetti';
import type { Celebration } from '../../../common/feed/celebrations';
import './Celebrations.css';
import { useMonthCelebrations } from '../queries';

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
  // Your own birthday or anniversary: confetti, once per sign-in (shared with the feed).
  const own = useOwnCelebrations(true);

  const { data: items, error, reload } = useMonthCelebrations();

  const days = new Map<string, Celebration[]>();
  for (const item of items ?? []) days.set(item.date, [...(days.get(item.date) ?? []), item]);

  return (
    <div className="celebrations-page">
      {own.today && <Confetti onceKey={`${own.today.type}:${localDate()}`} />}
      <header className="celebrations-header">
        <span aria-hidden="true">
          <PartyPopper size={24} />
        </span>
        <div>
          <h1>Celebrations</h1>
          <p>
            Birthdays, children&apos;s birthdays and wedding anniversaries across the church family
            over the next month.
          </p>
        </div>
      </header>
      {error ? (
        <div className="celebrations-empty" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={reload}>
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
                  <li key={celebrationKey(item)}>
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
                      <span>{celebrationLabel(item)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
      <p className="celebrations-note">
        Only members who choose to share appear here, with children their parents chose to share,
        and only the day and month are shown.{' '}
        <Link className="link" to="/portal/profile">
          Manage yours and your children&apos;s in your profile
        </Link>
        .
      </p>
    </div>
  );
}
