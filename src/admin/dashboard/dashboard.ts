import { authenticatedRequest } from '../../common/auth/session';

/** The overview's panels. Each needs one of its permissions (see the API's dashboard-panels.ts). */
export type OverviewPanelKey =
  'members' | 'activity' | 'events' | 'celebrations' | 'announcements' | 'trivia' | 'audit';

export type TriviaOverview = {
  /** Null until someone opens today's trivia. */
  question?: { text: string; reference: string | null } | null;
  answeredToday: number;
  correctToday: number;
  playersThisWeek: number;
  playersLastWeek?: number;
  /** Answers each UK day over the last fortnight. */
  daily?: { date: string; answered: number; correct: number }[];
  /** Active questions not asked yet. */
  questionsLeft?: number;
  activeQuestions?: number;
};

/**
 * What the overview shows this admin. Data for a panel they don't have permission for is null.
 * (Older APIs sent every section and no `panels`.)
 */
export type AdminDashboard = {
  panels?: OverviewPanelKey[];
  members: {
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    gender: { gender: string; _count: { _all: number } }[];
    ageBands: { ageBand: string; _count: { _all: number } }[];
    lastSeen: {
      week: number;
      month: number;
      quarter: number;
      older: number;
      never: number;
    };
  } | null;
  activity:
    | {
        weekStart: string;
        posts: number;
        recognitions: number;
        testimonies: number;
      }[]
    | null;
  attention: { key: string; label: string; count: number; href: string }[];
  upcomingEvents:
    | {
        id: string;
        title: string;
        date: string;
        startsAt: string | null;
        location: string | null;
        /** The department or group the event is for; null (or missing) for church events. */
        team?: string | null;
      }[]
    | null;
  celebrations:
    | {
        memberId: string;
        name: string;
        type: 'BIRTHDAY' | 'WEDDING_ANNIVERSARY';
        date: string;
        daysAway: number;
      }[]
    | null;
  recentActivity:
    | {
        id: string;
        action: string;
        actor: string;
        target: string | null;
        createdAt: string;
      }[]
    | null;
  announcements: { id: string; title: string; publishedAt: string | null }[] | null;
  /** Members using Oasis Connect, by UK day. Null without member:read. */
  engagement: {
    members: number;
    activeToday: number;
    activeWeek: number;
    activeMonth: number;
    daily: { date: string; active: number; signIns: number }[];
    /** Members by their first day in the app. */
    joined: { weekStart: string; count: number }[];
    joinedThisMonth: number;
    joinedLastMonth: number;
  } | null;
  /** Null without permission to manage Bible trivia. */
  trivia: TriviaOverview | null;
};

export const getAdminDashboard = () => authenticatedRequest<AdminDashboard>('dashboard/admin');
