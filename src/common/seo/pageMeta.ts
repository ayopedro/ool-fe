import { moduleLinks, workspaceLinks } from '../layouts/adminNavigation';
import { DEFAULT_DESCRIPTION, publicPages, publicTitle, SITE } from './publicPages';

export type RouteMetaInfo = { title: string; description: string; private?: boolean };

/** Tab titles for the portal's sections, so members can tell their tabs apart. */
const portalPages: Record<string, string> = {
  '/portal': 'My feed',
  '/portal/calendar': 'Calendar',
  '/portal/people': 'People',
  '/portal/community': 'Community',
  '/portal/groups': 'Groups',
  '/portal/departments': 'Departments',
  '/portal/fellowships': 'House fellowships',
  '/portal/celebrations': 'Celebrations',
  '/portal/bible': 'Bible',
  '/portal/trivia': 'Bible trivia',
  '/portal/testimony': 'Share a testimony',
  '/portal/recognition-feedback': 'Recognition & feedback',
  '/portal/recognitions': 'Recognition',
  '/portal/prayer-wall': 'Prayer wall',
  '/portal/ask': 'Ask a question',
  '/portal/give': 'Give offering',
  '/portal/help-bank': 'Help Bank',
  '/portal/notifications': 'Notifications',
  '/portal/profile': 'Your profile',
  '/portal/profile/settings': 'Profile settings',
  '/portal/delete-account': 'Delete account',
  '/portal/question-bank': 'Question bank',
  '/portal/counselling': 'Counselling requests',
  '/portal/feedback': 'Private feedback',
};

/** The admin page's sidebar label, so staff can tell their tabs apart. */
function adminLabel(path: string) {
  if (path === '/admin') return 'Overview';
  return (
    [...workspaceLinks, ...moduleLinks].find((link) => link.to === path)?.label ??
    'Church workspace'
  );
}

/** Title and description for a path. The portal and admin are private and kept out of search results. */
export function metaFor(pathname: string): RouteMetaInfo {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path.startsWith('/portal') || path.startsWith('/admin') || path.startsWith('/studio')) {
    return {
      title: path.startsWith('/portal')
        ? `${portalPages[path] ?? portalPages[path.split('/').slice(0, 3).join('/')] ?? 'Oasis Connect'} · Oasis Connect`
        : path.startsWith('/admin')
          ? `${adminLabel(path)} · Admin`
          : `Oasis Connect · ${SITE}`,
      description: DEFAULT_DESCRIPTION,
      private: true,
    };
  }
  const exact = publicPages[path];
  const section = exact ?? publicPages[`/${path.split('/')[1]}`];
  if (!section) return { title: 'Oasis Of Life | RCCG', description: DEFAULT_DESCRIPTION };
  const [title, description] = section;
  return {
    title: publicTitle(path, title),
    description,
    private: path === '/login' || path === '/signup' || path === '/forgot-password',
  };
}
