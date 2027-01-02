import { Loading } from '../../../common/components/Loading';
import { Link } from 'react-router-dom';
import { Cake, Check, Heart, PartyPopper } from 'lucide-react';
import {
  celebrationKey,
  celebrationLabel,
  celebrationWhen,
  isOwnCelebration,
  wishesFor,
  wishesMentions,
} from '../../../common/feed/celebrations';
import type { Celebration } from '../../../common/feed/celebrations';
import type { Mention } from '../mentions';
import { useWeekCelebrations } from '../queries';
import { EmptyState } from '../../../common/components/StateMessage';

function CelebrationIcon({ type }: { type: Celebration['type'] }) {
  return (
    <span
      className={`feed-celebration-icon ${type === 'BIRTHDAY' ? 'birthday' : 'wedding'}`}
      aria-hidden="true"
    >
      {type === 'BIRTHDAY' ? <Cake size={20} /> : <Heart size={20} />}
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
  onSendWishes: (message: string, mentions: Mention[]) => void;
}) {
  const celebrations = useWeekCelebrations(enabled);
  const items = celebrations.data ?? null;
  const failed = celebrations.isError;

  if (!enabled || failed) return null;
  const today = items?.filter((item) => item.daysAway === 0) ?? [];
  const upcoming = items?.filter((item) => item.daysAway > 0) ?? [];

  return (
    <section className="feed-panel feed-celebrations" aria-labelledby="feed-celebrations-title">
      <div className="feed-panel-heading">
        <h2 id="feed-celebrations-title">
          <PartyPopper size={20} aria-hidden="true" />
          Celebrations
        </h2>
        <Link className="feed-panel-link" to="/portal/celebrations">
          See all
        </Link>
      </div>
      {!items ? (
        <Loading className="feed-panel-muted">Loading celebrations…</Loading>
      ) : items.length === 0 ? (
        <EmptyState size="inline">No birthdays or anniversaries this week.</EmptyState>
      ) : (
        <>
          {today.length > 0 && (
            <ul className="feed-celebration-today">
              {today.map((item) => {
                const own = isOwnCelebration(item, selfMemberId);
                const mentions = wishesMentions(item);
                return (
                  <li key={celebrationKey(item)}>
                    <CelebrationIcon type={item.type} />
                    <div>
                      <strong>
                        <Link to={`/portal/people/${encodeURIComponent(item.memberId)}`}>
                          {own ? 'You' : item.name}
                        </Link>
                      </strong>
                      <span>
                        {item.child
                          ? item.child.mine
                            ? 'Your child’s birthday today 🎂'
                            : celebrationLabel(item)
                          : own
                            ? item.type === 'BIRTHDAY'
                              ? 'It’s your birthday today 🎉'
                              : 'It’s your anniversary today 💍'
                            : item.type === 'BIRTHDAY'
                              ? 'Celebrating a birthday today'
                              : 'Celebrating their wedding anniversary today'}
                      </span>
                    </div>
                    {!own &&
                      !item.child?.mine &&
                      (item.wishedByMe || mentions.some((person) => wishedIds?.has(person.id)) ? (
                        <button
                          type="button"
                          className="is-sent"
                          disabled
                          aria-label={`You’ve sent wishes to ${item.name}`}
                        >
                          <Check size={16} aria-hidden="true" />
                          Wishes sent
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSendWishes(wishesFor(item), mentions)}
                          aria-label={`Send wishes to ${item.name}`}
                        >
                          Send wishes
                        </button>
                      ))}
                  </li>
                );
              })}
            </ul>
          )}
          {upcoming.length > 0 && (
            <>
              {today.length > 0 && <h3 className="feed-panel-subheading">Coming up</h3>}
              <ul className="feed-celebration-list">
                {upcoming.map((item) => (
                  <li key={celebrationKey(item)}>
                    <CelebrationIcon type={item.type} />
                    <div>
                      <strong>
                        <Link to={`/portal/people/${encodeURIComponent(item.memberId)}`}>
                          {isOwnCelebration(item, selfMemberId) ? 'You' : item.name}
                        </Link>
                      </strong>
                      <span>{celebrationLabel(item)}</span>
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
          Want your special days here?{' '}
          <Link to="/portal/profile/settings">Turn on celebrations</Link> in your profile.
        </p>
      )}
    </section>
  );
}
