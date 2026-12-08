import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { useLoad } from '../hooks/useLoad';
import { getCalendar, getTeamCalendar } from './api/calendar';
import type { CalendarItem } from './api/calendar';
import { addMonths, isMonth, localToday, monthGrid } from './month';
import { type Category, CATEGORIES, categoryOf } from './categories';

export type CalendarTeam = { kind: 'department' | 'group'; id: string };

/** The month on show (from the URL), its entries, the filters and the chosen day. */
export function useChurchCalendar(portal: boolean, team?: CalendarTeam) {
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
  const items = calendar.data ?? [];

  const counts = new Map<Category, number>();
  for (const item of items)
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
  const visible = items.filter((item) => !hidden.has(categoryOf(item)) && (!mineOnly || item.mine));
  const byDay = new Map<string, CalendarItem[]>();
  for (const item of visible) byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);
  const monthDays = [...byDay.keys()].filter((day) => day >= grid.first && day <= grid.last).sort();
  const focusDay =
    selected && selected.startsWith(month)
      ? selected
      : today.startsWith(month)
        ? today
        : (monthDays[0] ?? grid.first);

  const showMonth = (next: string | null) =>
    setParams(
      (current) => {
        if (next) current.set('month', next);
        else current.delete('month');
        return current;
      },
      { replace: true },
    );

  return {
    signedIn,
    today,
    month,
    grid,
    loading: calendar.query.isPlaceholderData || calendar.query.isPending,
    error: calendar.error,
    reload: calendar.reload,
    counts,
    categories,
    hidden,
    mineOnly,
    setMineOnly,
    byDay,
    monthDays,
    focusDay,
    go: (months: number) => {
      setSelected(null);
      showMonth(addMonths(month, months));
    },
    goToday: () => {
      setSelected(today);
      showMonth(null);
    },
    selectDay: (day: string) => {
      setSelected(day);
      if (!day.startsWith(month)) showMonth(day.slice(0, 7));
    },
    toggle: (category: Category) =>
      setHidden((current) => {
        const next = new Set(current);
        if (next.has(category)) next.delete(category);
        else next.add(category);
        return next;
      }),
  };
}

export type ChurchCalendarState = ReturnType<typeof useChurchCalendar>;
