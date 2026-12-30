/** Where each part of the app is, in words. */
export const PAGES: Record<string, string> = {
  '': 'the home page',
  feed: 'the feed',
  people: 'People',
  groups: 'Groups',
  departments: 'Departments',
  fellowships: 'House fellowships',
  events: 'Events',
  calendar: 'the calendar',
  announcements: 'Announcements',
  'prayer-wall': 'the prayer wall',
  celebrations: 'Celebrations',
  'help-bank': 'the Help Bank',
  give: 'Giving',
  profile: 'their profile',
  notifications: 'notifications',
  bible: 'the Bible',
  trivia: 'trivia',
  ask: 'Ask the pastor',
  'question-bank': 'the question bank',
  testimony: 'Share a testimony',
  counselling: 'counselling',
  feedback: 'feedback',
  'recognition-feedback': 'recognition feedback',
  recognitions: 'a recognition',
  'fellowship-manual': 'the fellowship manual',
  'sunday-school': 'Sunday school',
  members: 'Members',
  'new-members': 'New members',
  access: 'Access',
  audit: 'the audit log',
  'church-settings': 'church settings',
  'email-settings': 'email settings',
  livestream: 'livestream settings',
  homepage: 'the homepage settings',
  newsletter: 'the newsletter',
  bulletins: 'bulletins',
  devotionals: 'devotionals',
  testimonies: 'testimonies',
  quizzes: 'quizzes',
};

export const unslug = (value: string) => {
  try {
    return decodeURIComponent(value).replace(/[-_]+/g, ' ');
  } catch {
    return value;
  }
};

/** "/portal/departments/choir" → "the choir page in Departments"; "/admin/members" → "Admin: Members". */
export function pageName(path: string) {
  const parts = path.split('/').filter(Boolean);
  const admin = parts[0] === 'admin';
  if (parts[0] === 'portal' || admin) parts.shift();
  const section = PAGES[parts[0] ?? ''] ?? unslug(parts[0] ?? '');
  const name =
    parts.length > 1 && !['offer', 'request', 'activity', 'manual'].includes(parts[1])
      ? `the ${unslug(parts[1])} page in ${section}`
      : section;
  return admin ? `Admin: ${parts.length ? name : 'the overview'}` : name;
}
