import type { AdminDashboard } from './dashboard';

/**
 * Whether this admin can see anything on the overview. The API sends null for each panel they
 * don't have permission for, so this checks the data itself.
 */
export function hasAnyPanel(data: AdminDashboard) {
  return Boolean(
    data.members ||
    data.engagement ||
    data.attention.length ||
    data.activity ||
    data.trivia ||
    data.upcomingEvents ||
    data.celebrations ||
    data.recentActivity ||
    data.announcements,
  );
}
