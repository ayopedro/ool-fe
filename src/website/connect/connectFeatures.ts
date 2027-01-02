/**
 * Store listings for the Oasis Connect app. Empty until the app is live in each store: the
 * download buttons on /connect only appear once a link is set here.
 */
export const STORE_LINKS: { appStore: string | null; googlePlay: string | null } = {
  appStore: null,
  googlePlay: null,
};

/** The screenshots down the page: real screens from Oasis Connect, with made-up members. */
export const SHOWCASE = [
  {
    image: '/assets/connect/feed.jpg',
    alt: 'The Oasis Connect feed on a phone: a church announcement about Thanksgiving Sunday, then a member thanking everyone for praying for her mum, with reactions.',
    title: 'Stay close through the week',
    body: 'Church announcements, news from your house fellowship and posts from members, all in one feed. React, comment and mention people by name, so Sunday’s conversations can carry on.',
  },
  {
    image: '/assets/connect/worker.jpg',
    alt: 'Choosing departments in Oasis Connect: “Yes, I’m a worker” is selected, with Choir and Media ticked.',
    title: 'Find your place to belong',
    body: 'Join a house fellowship near you, the departments you serve in and groups for your season of life. Leaders confirm you, and each has its own space for updates, rotas and prayer.',
  },
  {
    image: '/assets/connect/reactions.jpg',
    alt: 'The list of members who reacted to a post, with a tab for each reaction.',
    title: 'Encourage one another',
    body: 'See who’s praying with you and who’s celebrating alongside you. Share birthdays and milestones if you’d like to, and never miss a chance to cheer someone on.',
  },
] as const;

export const MORE_FEATURES = [
  {
    icon: 'calendar',
    title: 'Events and reminders',
    body: 'The church calendar, with a reminder the day before the events you care about.',
  },
  {
    icon: 'book',
    title: 'Bible and devotionals',
    body: 'Read the Bible (NKJV by default) and the daily devotional wherever you are.',
  },
  {
    icon: 'music',
    title: 'Hymn book',
    body: 'Find any hymn by number or title and follow the words during the service.',
  },
  {
    icon: 'users',
    title: 'Your family',
    body: 'Add your spouse and children, and keep their details up to date for children’s church.',
  },
  {
    icon: 'help',
    title: 'Ask and get help',
    body: 'Ask the pastor a question, request counselling, or share and find help through the Help Bank.',
  },
  {
    icon: 'bell',
    title: 'Notifications you control',
    body: 'Choose what you hear about, by notification or email, and turn anything off at any time.',
  },
] as const;

export const FAQS = [
  {
    question: 'What is Oasis Connect?',
    answer:
      'Oasis Connect is the members’ space for RCCG Oasis of Life Southampton. It keeps our church family connected between Sundays: announcements, house fellowships, departments, events, the Bible and more, on the website today and soon as an app for iPhone and Android.',
  },
  {
    question: 'Who can join?',
    answer:
      'Anyone who worships with us, whether you’ve been coming for years or visited for the first time last Sunday. It’s free. Create an account, answer a few welcome questions, and you’re in.',
  },
  {
    question: 'Who can see my details?',
    answer:
      'Only signed-in members can see the community, and your email address and phone number are hidden unless you choose to show them. You can block or report anyone, and you can delete your account from your profile at any time.',
  },
  {
    question: 'Is there an app?',
    answer:
      'Yes, the Oasis Connect app for iPhone and Android is on its way. Until then, everything works in your phone’s browser: sign in on this website and add it to your home screen.',
  },
  {
    question: 'I’m new to Oasis of Life. Where should I start?',
    answer:
      'Tell us a little about yourself on our “I’m new here” page and our welcome team will be in touch. You can create your Oasis Connect account at the same time.',
  },
] as const;
