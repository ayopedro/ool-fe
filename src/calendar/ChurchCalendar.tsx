import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Cake,
  CalendarDays,
  Church,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  HandHeart,
  Heart,
  House,
  MapPin,
  Repeat,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { useConfirmation } from '../components/Confirmation';
import { Loading } from '../components/Loading';
import {
  feedLinks,
  getCalendar,
  getFeedToken,
  getTeamCalendar,
  personalFeedPath,
  publicFeedPath,
  resetFeedToken,
} from './api';
import type { CalendarItem } from './api';
import {
  addMonths,
  dayTitle,
  isMonth,
  localToday,
  monthGrid,
  monthTitle,
  WEEKDAY_HEADINGS,
} from './month';
import './ChurchCalendar.css';

type Category = 'services' | 'church' | 'outreach' | 'teams' | 'fellowship' | 'celebrations';

const CATEGORIES: {
  key: Category;
  label: string;
  icon: LucideIcon;
  membersOnly?: boolean;
}[] = [
  { key: 'services', label: 'Services', icon: Church },
  { key: 'church', label: 'Church events', icon: CalendarDays },
  { key: 'outreach', label: 'Outreach', icon: HandHeart },
  { key: 'teams', label: 'Departments & groups', icon: Users },
  {
    key: 'fellowship',
    label: 'House fellowship',
    icon: House,
    membersOnly: true,
  },
  { key: 'celebrations', label: 'Celebrations', icon: Cake, membersOnly: true },
];

function categoryOf(item: CalendarItem): Category {
  if (item.kind === 'fellowship') return 'fellowship';
  if (item.kind === 'birthday' || item.kind === 'anniversary') return 'celebrations';
  if (item.kind === 'duty') return 'teams';
  if (item.isCsr) return 'outreach';
  if (item.host) return 'teams';
  return item.repeats || item.replaces ? 'services' : 'church';
}

/** "9am" or "7:30pm" from HH:mm. */
function shortTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'pm' : 'am';
  return `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${suffix}`;
}

function iconFor(item: CalendarItem) {
  if (item.kind === 'anniversary') return Heart;
  if (item.kind === 'duty') return ClipboardList;
  return CATEGORIES.find((category) => category.key === categoryOf(item))?.icon ?? CalendarDays;
}

/**
 * The church calendar. On the website it shows church events and those departments and groups
 * shared; in Oasis Connect it adds the member's own departments, groups, fellowship and
 * celebrations, with a "Just mine" filter. On a department's or group's page (`team`) it shows
 * just that team's events and rota.
 */
export function ChurchCalendar({
  variant,
  team,
}: {
  variant: 'public' | 'portal';
  team?: { kind: 'department' | 'group'; id: string };
}) {
  const portal = variant === 'portal';
  const { user } = useAuth();
  const signedIn = portal && Boolean(user) && !team;
  const [params, setParams] = useSearchParams();
  const today = localToday();
  const requested = params.get('month');
  const month = isMonth(requested) ? requested : today.slice(0, 7);
  const grid = monthGrid(month);
  const [state, setState] = useState<{
    key: string;
    items: CalendarItem[] | null;
    error: string | null;
  }>({ key: '', items: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [hidden, setHidden] = useState<Set<Category>>(new Set());
  const [mineOnly, setMineOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const key = `${team?.id ?? ''}:${grid.from}:${grid.to}:${user?.id ?? ''}:${attempt}`;

  const teamKind = team?.kind;
  const teamId = team?.id;
  useEffect(() => {
    let active = true;
    const load =
      teamKind && teamId
        ? getTeamCalendar({ kind: teamKind, id: teamId }, grid.from, grid.to)
        : getCalendar(grid.from, grid.to);
    load
      .then((items) => {
        if (active) setState({ key, items, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            key,
            items: null,
            error: failure instanceof Error ? failure.message : 'The calendar could not be loaded.',
          });
      });
    return () => {
      active = false;
    };
  }, [grid.from, grid.to, key, teamKind, teamId]);

  const loading = state.key !== key;
  const counts = new Map<Category, number>();
  for (const item of state.items ?? [])
    if (item.date >= grid.first && item.date <= grid.last)
      counts.set(categoryOf(item), (counts.get(categoryOf(item)) ?? 0) + 1);
  // Visitors only see the kinds of entry there are this month, so an empty "Departments & groups"
  // filter doesn't suggest private events exist.
  const categories = CATEGORIES.filter((category) =>
    signedIn
      ? true
      : !category.membersOnly &&
        (category.key === 'services' || category.key === 'church' || counts.get(category.key)),
  );
  const visible = (state.items ?? []).filter(
    (item) => !hidden.has(categoryOf(item)) && (!mineOnly || item.mine),
  );
  const byDay = new Map<string, CalendarItem[]>();
  for (const item of visible) byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);
  const monthDays = [...byDay.keys()].filter((day) => day >= grid.first && day <= grid.last).sort();
  const focusDay =
    selected && selected.startsWith(month)
      ? selected
      : today.startsWith(month)
        ? today
        : (monthDays[0] ?? grid.first);

  const go = (months: number) => {
    setSelected(null);
    setParams(
      (next) => {
        next.set('month', addMonths(month, months));
        return next;
      },
      { replace: true },
    );
  };
  const goToday = () => {
    setSelected(today);
    setParams(
      (next) => {
        next.delete('month');
        return next;
      },
      { replace: true },
    );
  };
  const toggle = (category: Category) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });

  return (
    <div className={`church-calendar${portal ? ' is-portal' : ''}${team ? ' is-team' : ''}`}>
      <div className="calendar-toolbar">
        <div className="calendar-nav">
          <button
            type="button"
            className="calendar-icon-button"
            aria-label="Previous month"
            onClick={() => go(-1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <h2 aria-live="polite">{monthTitle(month)}</h2>
          <button
            type="button"
            className="calendar-icon-button"
            aria-label="Next month"
            onClick={() => go(1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          {!today.startsWith(month) && (
            <button type="button" className="calendar-today" onClick={goToday}>
              Today
            </button>
          )}
          {!team && <Subscribe portal={signedIn} />}
        </div>
      </div>

      {!team && (
        <div className="calendar-filters" role="group" aria-label="Show on the calendar">
          {signedIn && (
            <button
              type="button"
              className="calendar-mine"
              aria-pressed={mineOnly}
              onClick={() => setMineOnly(!mineOnly)}
            >
              Just mine
            </button>
          )}
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.key}
                type="button"
                className={`calendar-filter is-${category.key}`}
                aria-pressed={!hidden.has(category.key)}
                onClick={() => toggle(category.key)}
              >
                <span className="calendar-swatch" aria-hidden="true">
                  <Icon size={13} />
                </span>
                {category.label}
                {counts.get(category.key) ? (
                  <span className="calendar-count">{counts.get(category.key)}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {state.error && !loading ? (
        <p className="calendar-error" role="alert">
          {state.error}{' '}
          <button
            type="button"
            className="btn btn-small btn-ghost"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Try again
          </button>
        </p>
      ) : (
        <>
          <div className="calendar-layout">
            <div
              className={`calendar-grid${loading ? ' is-loading' : ''}`}
              role="grid"
              aria-label={monthTitle(month)}
              aria-busy={loading}
            >
              <div className="calendar-weekdays" role="row">
                {WEEKDAY_HEADINGS.map((day) => (
                  <span key={day} role="columnheader">
                    {day}
                  </span>
                ))}
              </div>
              {grid.weeks.map((week) => (
                <div className="calendar-week" role="row" key={week[0]}>
                  {week.map((day) => {
                    const items = byDay.get(day) ?? [];
                    const outside = !day.startsWith(month);
                    return (
                      <button
                        key={day}
                        type="button"
                        role="gridcell"
                        aria-selected={day === focusDay}
                        className={`calendar-day${outside ? ' is-outside' : ''}${day === today ? ' is-today' : ''}${day === focusDay ? ' is-selected' : ''}`}
                        aria-label={`${dayTitle(day)}: ${items.length ? `${items.length} ${items.length === 1 ? 'entry' : 'entries'}` : 'nothing on'}`}
                        onClick={() => {
                          setSelected(day);
                          if (outside)
                            setParams(
                              (next) => {
                                next.set('month', day.slice(0, 7));
                                return next;
                              },
                              { replace: true },
                            );
                        }}
                      >
                        <span className="calendar-date">{Number(day.slice(8))}</span>
                        <span className="calendar-chips" aria-hidden="true">
                          {items.slice(0, 3).map((item) => (
                            <span key={item.id} className={`calendar-chip is-${categoryOf(item)}`}>
                              {item.sortTime && <b>{shortTime(item.sortTime)}</b>}
                              {item.title}
                            </span>
                          ))}
                          {items.length > 3 && (
                            <span className="calendar-more">+{items.length - 3} more</span>
                          )}
                        </span>
                        {items.length > 0 && (
                          <span className="calendar-dots" aria-hidden="true">
                            {items.slice(0, 4).map((item) => (
                              <i key={item.id} className={`is-${categoryOf(item)}`} />
                            ))}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <aside className="calendar-day-panel" aria-live="polite">
              <h3>
                {focusDay === today ? 'Today' : dayTitle(focusDay)}
                {focusDay === today && <small>{dayTitle(focusDay)}</small>}
              </h3>
              {loading ? (
                <Loading>Loading…</Loading>
              ) : (
                <Agenda items={byDay.get(focusDay) ?? []} empty="Nothing on this day." />
              )}
            </aside>
          </div>

          <section className="calendar-agenda" aria-label={`Everything in ${monthTitle(month)}`}>
            <h3>All of {monthTitle(month)}</h3>
            {loading ? (
              <Loading>Loading the calendar…</Loading>
            ) : monthDays.length === 0 ? (
              <p className="calendar-empty">
                {mineOnly
                  ? 'Nothing of yours this month.'
                  : 'Nothing on the calendar this month yet.'}
              </p>
            ) : (
              monthDays.map((day) => (
                <div key={day} className={`calendar-agenda-day${day === today ? ' is-today' : ''}`}>
                  <h4>
                    {day === today ? 'Today · ' : ''}
                    {dayTitle(day)}
                  </h4>
                  <Agenda items={byDay.get(day) ?? []} empty="" />
                </div>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Agenda({ items, empty }: { items: CalendarItem[]; empty: string }) {
  if (!items.length) return empty ? <p className="calendar-empty">{empty}</p> : null;
  return (
    <ul className="calendar-items">
      {items.map((item) => {
        const Icon = iconFor(item);
        return (
          <li key={item.id} className={`is-${categoryOf(item)}`}>
            <span className="calendar-item-icon" aria-hidden="true">
              <Icon size={15} />
            </span>
            <div>
              {item.path ? (
                <Link className="calendar-item-title" to={item.path}>
                  {item.title}
                </Link>
              ) : (
                <span className="calendar-item-title">{item.title}</span>
              )}
              <p className="calendar-item-meta">
                <span>{item.time ?? 'All day'}</span>
                {item.location && (
                  <span>
                    <MapPin size={12} aria-hidden="true" />
                    {item.location}
                  </span>
                )}
                {item.host && (
                  <span>
                    <Users size={12} aria-hidden="true" />
                    {item.host.name}
                  </span>
                )}
                {item.repeats && item.kind === 'event' && (
                  <span>
                    <Repeat size={12} aria-hidden="true" />
                    Regular
                  </span>
                )}
                {item.replaces && (
                  <span className="calendar-special">Instead of the usual {item.replaces}</span>
                )}
                {item.private && item.kind === 'event' && (
                  <span className="calendar-private">Members only</span>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Add the calendar to Google, Apple or Outlook. Members get a private link that includes their own meetings. */
function Subscribe({ portal }: { portal: boolean }) {
  const confirm = useConfirmation();
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !portal || token) return;
    let active = true;
    getFeedToken()
      .then((value) => {
        if (active) setToken(value.token);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error ? failure.message : 'Your calendar link could not be loaded.',
          );
      });
    return () => {
      active = false;
    };
  }, [open, portal, token]);

  let links: ReturnType<typeof feedLinks> | null = null;
  try {
    links = portal
      ? token
        ? feedLinks(personalFeedPath(token))
        : null
      : feedLinks(publicFeedPath);
  } catch {
    links = null;
  }

  async function copy() {
    if (!links) return;
    try {
      await navigator.clipboard.writeText(links.https);
      toast.success('Calendar link copied.');
    } catch {
      toast.error('Copy the link from the box instead.');
    }
  }

  async function reset() {
    if (
      busy ||
      !(await confirm({
        message:
          'Make a new private link? Calendars using the old link will stop updating until you add the new one.',
        confirmLabel: 'Make a new link',
      }))
    )
      return;
    setBusy(true);
    try {
      setToken((await resetFeedToken()).token);
      toast.success('New calendar link made.');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not make a new link.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="calendar-subscribe">
      <button
        type="button"
        className="btn btn-small"
        aria-expanded={open}
        aria-label="Add to my calendar"
        onClick={() => setOpen(!open)}
      >
        <CalendarPlus size={16} aria-hidden="true" />
        <span className="calendar-subscribe-full">Add to my calendar</span>
        <span className="calendar-subscribe-short" aria-hidden="true">
          Add
        </span>
      </button>
      {open && (
        <div className="calendar-subscribe-panel">
          <p>
            {portal
              ? 'Your private calendar has church events plus your departments, groups and fellowship. It updates by itself.'
              : 'Subscribe once and church events appear in your calendar app, kept up to date.'}
          </p>
          {error ? (
            <p role="alert">{error}</p>
          ) : !links ? (
            <Loading>Getting your link…</Loading>
          ) : (
            <>
              <div className="calendar-subscribe-apps">
                <a
                  className="btn btn-small btn-ghost"
                  href={links.google}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Calendar
                </a>
                <a className="btn btn-small btn-ghost" href={links.webcal}>
                  Apple Calendar
                </a>
                <a
                  className="btn btn-small btn-ghost"
                  href={links.outlook}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Outlook
                </a>
              </div>
              <label className="calendar-subscribe-link">
                Or copy the link
                <span>
                  <input readOnly value={links.https} onFocus={(event) => event.target.select()} />
                  <button
                    type="button"
                    className="calendar-icon-button"
                    aria-label="Copy link"
                    onClick={() => {
                      void copy();
                    }}
                  >
                    <Copy size={16} aria-hidden="true" />
                  </button>
                </span>
              </label>
              {portal && (
                <p className="calendar-subscribe-note">
                  Keep this link to yourself: anyone with it can see your calendar.{' '}
                  <button
                    type="button"
                    className="calendar-link-button"
                    disabled={busy}
                    onClick={() => {
                      void reset();
                    }}
                  >
                    Make a new link
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
