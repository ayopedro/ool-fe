import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { getCalendar, getTeamCalendar } from '../api/calendar';
import type { CalendarItem } from '../api/calendar';
import {
  addMonths,
  dayTitle,
  isMonth,
  localToday,
  monthGrid,
  monthTitle,
  WEEKDAY_HEADINGS,
} from '../month';
import { useLoad } from '../../hooks/useLoad';
import { keepPreviousData } from '@tanstack/react-query';
import './ChurchCalendar.css';
import { type Category, CATEGORIES, categoryOf, shortTime } from '../categories';
import { Agenda } from './Agenda';
import { Subscribe } from './Subscribe';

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
  const [hidden, setHidden] = useState<Set<Category>>(new Set());
  const [mineOnly, setMineOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const teamKind = team?.kind;
  const teamId = team?.id;
  // Keep last month's items on screen while the next month loads.
  const calendar = useLoad(
    ['calendar', teamKind, teamId, grid.from, grid.to, user?.id],
    () =>
      teamKind && teamId
        ? getTeamCalendar({ kind: teamKind, id: teamId }, grid.from, grid.to)
        : getCalendar(grid.from, grid.to),
    'The calendar could not be loaded.',
    { placeholderData: keepPreviousData },
  );
  const state = { items: calendar.data, error: calendar.error };

  const loading = calendar.query.isPlaceholderData || calendar.query.isPending;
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
          <button type="button" className="btn btn-small btn-ghost" onClick={calendar.reload}>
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
