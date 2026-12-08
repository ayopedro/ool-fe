import { Loading } from '../../components/Loading';
import { Link } from 'react-router-dom';
import { Cake, Check, Heart, PartyPopper } from 'lucide-react';
import { celebrationLabel, celebrationWhen, getCelebrations, wishesFor } from '../celebrations';
import type { Celebration } from '../celebrations';
import type { Mention } from '../mentions';
import { useQuery } from '@tanstack/react-query';

function CelebrationIcon({ type }: { type: Celebration['type'] }) {
  return (
    <span
      className={`feed-celebration-icon ${type === 'BIRTHDAY' ? 'birthday' : 'wedding'}`}
      aria-hidden="true"
    >
      {type === 'BIRTHDAY' ? <Cake size={18} /> : <Heart size={18} />}
    </span>
  );
}

export function FeedCelebrations({
  enabled,
  sharing,
  selfMemberId,
  wishedIds,
  onSendWishes,
}: {
  enabled: boolean;
  sharing: boolean | null;
  selfMemberId?: string;
  wishedIds?: ReadonlySet<string>;
  onSendWishes: (message: string, mention: Mention) => void;
}) {
  const celebrations = useQuery({
    queryKey: ['celebrations', 7],
    queryFn: () => getCelebrations(7),
    enabled,
  });
  const items = celebrations.data ?? null;
  const failed = celebrations.isError;

  if (!enabled || failed) return null;
  const today = items?.filter((item) => item.daysAway === 0) ?? [];
  const upcoming = items?.filter((item) => item.daysAway > 0) ?? [];

  return (
    <section className="feed-panel feed-celebrations" aria-labelledby="feed-celebrations-title">
      <div className="feed-panel-heading">
        <h2 id="feed-celebrations-title">
          <PartyPopper size={18} aria-hidden="true" />
          Celebrations
        </h2>
        <Link className="feed-panel-link" to="/portal/celebrations">
          See all
        </Link>
      </div>
      {!items ? (
        <Loading className="feed-panel-muted">Loading celebrations…</Loading>
      ) : items.length === 0 ? (
        <p className="feed-panel-muted">No birthdays or anniversaries this week.</p>
      ) : (
        <>
          {today.length > 0 && (
            <ul className="feed-celebration-today">
              {today.map((item) => (
                <li key={`${item.memberId}-${item.type}`}>
                  <CelebrationIcon type={item.type} />
                  <div>
                    <strong>
                      <Link to={`/portal/people/${encodeURIComponent(item.memberId)}`}>
                        {item.memberId === selfMemberId ? 'You' : item.name}
                      </Link>
                    </strong>
                    <span>
                      {item.memberId === selfMemberId
                        ? item.type === 'BIRTHDAY'
                          ? 'It’s your birthday today 🎉'
                          : 'It’s your anniversary today 💍'
                        : item.type === 'BIRTHDAY'
                          ? 'Celebrating a birthday today'
                          : 'Celebrating their wedding anniversary today'}
                    </span>
                  </div>
                  {item.memberId !== selfMemberId &&
                    (item.wishedByMe || wishedIds?.has(item.memberId) ? (
                      <button
                        type="button"
                        className="is-sent"
                        disabled
                        aria-label={`You’ve sent wishes to ${item.name}`}
                      >
                        <Check size={14} aria-hidden="true" />
                        Wishes sent
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onSendWishes(wishesFor(item), { id: item.memberId, name: item.name })
                        }
                        aria-label={`Send wishes to ${item.name}`}
                      >
                        Send wishes
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          )}
          {upcoming.length > 0 && (
            <>
              {today.length > 0 && <h3 className="feed-panel-subheading">Coming up</h3>}
              <ul className="feed-celebration-list">
                {upcoming.map((item) => (
                  <li key={`${item.memberId}-${item.type}`}>
                    <CelebrationIcon type={item.type} />
                    <div>
                      <strong>
                        <Link to={`/portal/people/${encodeURIComponent(item.memberId)}`}>
                          {item.memberId === selfMemberId ? 'You' : item.name}
                        </Link>
                      </strong>
                      <span>{celebrationLabel(item.type)}</span>
                    </div>
                    <time dateTime={item.date}>{celebrationWhen(item)}</time>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
      {sharing === false && (
        <p className="feed-panel-footnote">
          Want your special days here? <Link to="/portal/profile">Turn on celebrations</Link> in
          your profile.
        </p>
      )}
    </section>
  );
}
