/**
 * Titles and descriptions of the public pages. Kept free of imports so the build (vite.config.ts)
 * can read it too and write each page's head tags into its own HTML file.
 */
export const SITE = 'Oasis of Life';
export const DEFAULT_DESCRIPTION =
  'RCCG Oasis of Life is a welcoming church family in Southampton. Join us on Sundays at 9am and 11am, Wednesday midweek service and Friday prayer hour, in person or online.';

export const publicPages: Record<string, [string, string]> = {
  '/': ['Oasis Of Life | RCCG', DEFAULT_DESCRIPTION],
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
  '/connect': [
    'Oasis Connect',
    'Oasis Connect is the members’ space for RCCG Oasis of Life Southampton: announcements, house fellowships, departments, events, the Bible and more. Free for everyone who worships with us.',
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
  '/declarations': ['Declarations', 'The church’s declarations, to speak over your week.'],
  '/hymns': ['Hymn book', 'Find a hymn by number, title or words, and read its verses.'],
  '/bulletins': ['Sunday bulletins', 'Read this week’s Sunday bulletin and past editions.'],
  '/newsletter': ['Newsletter', 'Sign up for church news, events and encouragement by email.'],
  '/login': ['Sign in', 'Sign in to the Oasis of Life Oasis Connect.'],
  '/signup': ['Join the community', 'Create your Oasis of Life account to join Oasis Connect.'],
  '/forgot-password': ['Reset your password', 'Reset the password for your Oasis Connect account.'],
};

/** The tab title of a public page: the homepage's title as is, the rest followed by the site name. */
export function publicTitle(path: string, title: string) {
  return path === '/' ? title : `${title} · ${SITE}`;
}
