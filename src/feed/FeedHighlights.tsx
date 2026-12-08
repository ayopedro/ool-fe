import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import type { OwnCelebration } from './ownCelebrations';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Cake,
  Check,
  HandHeart,
  Heart,
  MessageSquareQuote,
  Moon,
  PartyPopper,
  Radio,
  Sun,
  Sunrise,
} from 'lucide-react';
import {
  celebrationLabel,
  celebrationWhen,
  getCelebrations,
  greetingFor,
  wishesFor,
} from './celebrations';
import type { Celebration } from './celebrations';
import type { Mention } from './mentions';

export function FeedGreeting({ firstName }: { firstName?: string }) {
  const [now] = useState(() => new Date());
  const greeting = greetingFor(now);
  const Icon = greeting === 'Good morning' ? Sunrise : greeting === 'Good afternoon' ? Sun : Moon;
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);
  const isSunday = now.getDay() === 0;
  return (
    <header className="feed-greeting">
      <div className="feed-greeting-text">
        <p className="feed-greeting-date">
          <Icon size={16} aria-hidden="true" />
          {today}
        </p>
        <h1>
          {greeting}
          {firstName ? `, ${firstName}` : ''}
        </h1>
        <p>
          {isSunday
            ? 'Have a blessed Sunday. Here’s what’s happening across the church family.'
            : 'Here’s what’s happening across the church family today.'}
        </p>
      </div>
      <nav className="feed-quick-links" aria-label="Quick actions">
        <Link to="/prayer">
          <HandHeart size={17} aria-hidden="true" />
          Prayer request
        </Link>
        <Link to="/portal/testimony">
          <MessageSquareQuote size={17} aria-hidden="true" />
          Share a testimony
        </Link>
        <Link to="/live">
          <Radio size={17} aria-hidden="true" />
          Watch live
        </Link>
        <Link to="/bulletins">
          <BookOpen size={17} aria-hidden="true" />
          Bulletins
        </Link>
      </nav>
    </header>
  );
}

const ordinal = (n: number) => {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix}`;
};

/** A warm banner for the member on their own birthday or wedding anniversary. */
export function OwnCelebrationBanner({
  celebration,
  firstName,
}: {
  celebration: OwnCelebration;
  firstName?: string;
}) {
  const birthday = celebration.type === 'BIRTHDAY';
  return (
    <section
      className={`own-celebration ${birthday ? 'is-birthday' : 'is-wedding'}`}
      aria-label={birthday ? 'Happy birthday' : 'Happy anniversary'}
    >
      <span className="own-celebration-confetti" aria-hidden="true" />
      <span className="own-celebration-icon" aria-hidden="true">
        {birthday ? <Cake size={26} /> : <Heart size={26} />}
      </span>
      <div>
        <h2>
          {birthday
            ? `Happy birthday${firstName ? `, ${firstName}` : ''}! 🎉`
            : `Happy ${celebration.years ? `${ordinal(celebration.years)} ` : ''}anniversary${firstName ? `, ${firstName}` : ''}! 💍`}
        </h2>
        <p>
          {birthday
            ? 'The whole Oasis of Life family celebrates you today. May this new year be filled with God’s favour, joy and peace. “The Lord bless you and keep you.” Numbers 6:24'
            : 'We thank God for your marriage and celebrate with you today. “Therefore what God has joined together, let no one separate.” Mark 10:9'}
        </p>
      </div>
    </section>
  );
}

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
  const [items, setItems] = useState<Celebration[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getCelebrations(7)
      .then((value) => {
        if (active) setItems(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [enabled]);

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
                          onSendWishes(wishesFor(item), {
                            id: item.memberId,
                            name: item.name,
                          })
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
