import { moduleLinks, workspaceLinks } from '../layouts/adminNavigation';
export type RouteMetaInfo = { title: string; description: string; private?: boolean };

const SITE = 'Oasis of Life';
const DEFAULT_DESCRIPTION =
  'RCCG Oasis of Life is a welcoming church family in Southampton. Join us on Sundays at 9am and 11am, Wednesday midweek service and Friday prayer hour, in person or online.';

const pages: Record<string, [string, string]> = {
  '/': ['Oasis of Life · RCCG church in Southampton', DEFAULT_DESCRIPTION],
  '/about': [
    'About us',
    'Who we are: a parish of the Redeemed Christian Church of God in Southampton, our story, beliefs and pastors.',
  ],
  '/visit': [
    'Plan your visit',
    'Service times, directions to 118–120 Lodge Road, parking and what to expect on your first Sunday at Oasis of Life.',
  ],
  '/live': [
    'Watch live',
    'Join our services online. Livestream every Sunday, Wednesday midweek service and Friday prayer hour.',
  ],
  '/events': [
    'Events',
    'What’s coming up at Oasis of Life: special services, conferences, outreach and fellowship events in Southampton.',
  ],
  '/messages': ['Messages and media', 'Sermons, recordings and teaching from Oasis of Life.'],
  '/pastors': ['Our pastors', 'Meet the pastors who lead Oasis of Life.'],
  '/pastors-desk': [
    'From the pastor’s desk',
    'Monthly messages and encouragement from our pastors.',
  ],
  '/devotionals': ['Devotionals', 'Daily devotionals to help you grow in faith.'],
  '/gallery': ['Gallery', 'Photos from life at Oasis of Life.'],
  '/groups': ['Groups', 'Find a group at Oasis of Life: children, youth, men, women and more.'],
  '/departments': [
    'Departments',
    'Serve at Oasis of Life: choir, media, ushering, children’s church and more.',
  ],
  '/fellowships': [
    'House fellowships',
    'Find a house fellowship near you in Southampton to share faith, friendship and the week ahead.',
  ],
  '/sunday-school': [
    'Sunday school',
    'Sunday school at Oasis of Life: lessons, the manual and weekly quizzes.',
  ],
  '/care': [
    'Care and support',
    'Pastoral care, counselling, prayer and practical help from the Oasis of Life church family.',
  ],
  '/counselling': [
    'Counselling',
    'Ask for confidential counselling from the Oasis of Life pastoral team.',
  ],
  '/new': [
    'I’m new here',
    'New to Oasis of Life? Tell us a little about yourself and our welcome team will help you settle in.',
  ],
  '/calendar': [
    'Church calendar',
    'Services, events and community outreach at Oasis of Life, Southampton. Subscribe to add them to your own calendar.',
  ],
  '/csr': [
    'Community outreach (CSR)',
    'Christian social responsibility at Oasis of Life: our baby equipment bank, Christmas outreach, Bibles to schools and more across Southampton.',
  ],
  '/prayer': [
    'Share a prayer request',
    'Tell us how we can pray with you. Our Intercessors pray for every request.',
  ],
  '/help-bank': [
    'Help Bank',
    'Share items, skills and accommodation with the church family, or ask for a helping hand.',
  ],
  '/testimony': ['Testimonies', 'Stories of what God has done in the lives of our church family.'],
  '/give': [
    'Donate',
    'Support the work of Oasis of Life in Southampton. Give online or by bank transfer, for tithes, offerings, missions and more.',
  ],
  '/feedback': [
    'Feedback',
    'Tell the Oasis of Life team what’s working and what we could do better.',
  ],
  '/resources': ['Hymns and declarations', 'Hymns and declarations for worship and reflection.'],
  '/bulletins': ['Sunday bulletins', 'Read this week’s Sunday bulletin and past editions.'],
  '/newsletter': ['Newsletter', 'Sign up for church news, events and encouragement by email.'],
  '/login': ['Sign in', 'Sign in to the Oasis of Life Oasis Connect.'],
  '/signup': ['Join the community', 'Create your Oasis of Life account to join Oasis Connect.'],
  '/forgot-password': ['Reset your password', 'Reset the password for your Oasis Connect account.'],
};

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
  '/portal/profile': 'Profile & settings',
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
  const exact = pages[path];
  const section = exact ?? pages[`/${path.split('/')[1]}`];
  if (!section)
    return { title: `${SITE} · RCCG church in Southampton`, description: DEFAULT_DESCRIPTION };
  const [title, description] = section;
  return {
    title: path === '/' ? title : `${title} · ${SITE}`,
    description,
    private: path === '/login' || path === '/signup' || path === '/forgot-password',
  };
}
