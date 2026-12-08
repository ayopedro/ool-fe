import { apiUrl } from '../../auth/api/auth';
import { authenticatedRequest, optionalAuthRequest } from '../../auth/session';

export type CalendarKind = 'event' | 'fellowship' | 'duty' | 'birthday' | 'anniversary';

export type CalendarItem = {
  id: string;
  kind: CalendarKind;
  date: string;
  title: string;
  time: string | null;
  sortTime: string | null;
  location: string | null;
  path: string;
  host: { kind: 'department' | 'group'; name: string; path: string } | null;
  isCsr: boolean;
  repeats: boolean;
  replaces: string | null;
  private: boolean;
  mine: boolean;
};

export function getCalendar(from: string, to: string) {
  return optionalAuthRequest<CalendarItem[]>(`calendar?${new URLSearchParams({ from, to })}`);
}

/** One department's or group's own calendar: its events and rota. */
export function getTeamCalendar(
  team: { kind: 'department' | 'group'; id: string },
  from: string,
  to: string,
) {
  return authenticatedRequest<CalendarItem[]>(
    `calendar?${new URLSearchParams({ from, to, [team.kind]: team.id })}`,
  );
}

export function getFeedToken() {
  return authenticatedRequest<{ token: string }>('calendar/feed');
}

export function resetFeedToken() {
  return authenticatedRequest<{ token: string }>('calendar/feed/reset', 'POST');
}

/** Subscription addresses for calendar apps: https for copying, webcal to open the app directly. */
export function feedLinks(path: string) {
  const https = apiUrl(path);
  const webcal = https.replace(/^https?:/, 'webcal:');
  return {
    https,
    webcal,
    google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(https)}&name=${encodeURIComponent('Oasis of Life')}`,
  };
}

export const publicFeedPath = 'calendar/church.ics';
export const personalFeedPath = (token: string) => `calendar/feed/${encodeURIComponent(token)}.ics`;
