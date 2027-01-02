export const discover = [
  { to: '/live', label: 'Watch online', description: 'Join us for worship' },
  {
    to: '/bulletins',
    label: 'Sunday bulletins',
    description: 'Read this week and past Sundays',
  },
  {
    to: '/calendar',
    label: 'Church calendar',
    description: 'Services, events and outreach',
  },
  { to: '/events', label: 'Upcoming events', description: 'Gather with us' },
  {
    to: '/about',
    label: 'About Oasis of Life',
    description: 'Our church and values',
  },
  {
    to: '/departments',
    label: 'Departments',
    description: 'Find a place to serve',
  },
  {
    to: '/pastors',
    label: 'Meet our leaders',
    description: 'Get to know our church',
  },
  { to: '/gallery', label: 'Gallery', description: 'Life at Oasis' },
];

export const grow = [
  {
    to: '/messages',
    label: 'Messages & media',
    description: 'Read, watch and listen',
  },
  {
    to: '/pastors-desk',
    label: 'From the pastor’s desk',
    description: 'Messages from our church',
  },
  {
    to: '/devotionals',
    label: 'Devotionals',
    description: 'Make space for the Word',
  },
  {
    to: '/sunday-school/manual',
    label: 'Sunday School',
    description: 'Learn and grow together',
  },
  {
    to: '/hymns',
    label: 'Hymn book',
    description: 'Find a hymn and read its verses',
  },
  {
    to: '/declarations',
    label: 'Declarations',
    description: 'Speak the Word over your week',
  },
];

export const getInvolved = [
  {
    to: '/new',
    label: "I'm new here",
    description: 'Let us welcome you properly',
  },
  {
    to: '/connect',
    label: 'Oasis Connect',
    description: 'Our members’ space and app',
  },
  {
    to: '/fellowships',
    label: 'House fellowships',
    description: 'Find a local gathering',
  },
  {
    to: '/care',
    label: 'Care & volunteering',
    description: 'Support and serving together',
  },
  {
    to: '/csr',
    label: 'Community outreach',
    description: 'Baby equipment bank, Christmas outreach and more',
  },
  {
    to: '/help-bank',
    label: 'Help Bank',
    description: 'Share items, services and accommodation',
  },
  { to: '/give', label: 'Donate', description: "Support the church's work" },
];

export const support = [
  {
    to: '/prayer',
    label: 'Prayer request',
    description: 'Let us pray with you',
  },
  {
    to: '/counselling',
    label: 'Talk to someone',
    description: 'Request counselling support',
  },
  {
    to: '/ask',
    label: 'Ask a question',
    description: 'Ask the pastor or the Sunday school',
  },
  {
    to: '/testimony',
    label: 'Share a testimony',
    description: 'Tell us your story',
  },
  {
    to: '/feedback',
    label: 'Feedback',
    description: "Tell us how we're doing",
  },
];

export const sections = [
  { title: 'Discover', items: discover },
  { title: 'Grow', items: grow },
  { title: 'Get involved', items: getInvolved },
  { title: 'Care & support', items: support },
];

/** The footer's links: the pages people look for most, five to a column. */
export const footerSections = [
  {
    title: 'Visit us',
    links: [
      { to: '/new', label: "I'm new here" },
      { to: '/visit', label: 'Plan your visit' },
      { to: '/about', label: 'About us' },
      { to: '/pastors', label: 'Our leaders' },
      { to: '/gallery', label: 'Gallery' },
    ],
  },
  {
    title: 'Watch & read',
    links: [
      { to: '/live', label: 'Watch online' },
      { to: '/messages', label: 'Messages & media' },
      { to: '/bulletins', label: 'Sunday bulletins' },
      { to: '/devotionals', label: 'Devotionals' },
      { to: '/hymns', label: 'Hymn book' },
      { to: '/newsletter', label: 'Newsletter' },
    ],
  },
  {
    title: 'Get involved',
    links: [
      { to: '/groups', label: 'Groups' },
      { to: '/fellowships', label: 'House fellowships' },
      { to: '/departments', label: 'Departments' },
      { to: '/events', label: 'Events' },
      { to: '/connect', label: 'Oasis Connect' },
      { to: '/give', label: 'Give' },
    ],
  },
  {
    title: 'Care & support',
    links: [
      { to: '/prayer', label: 'Prayer request' },
      { to: '/counselling', label: 'Talk to someone' },
      { to: '/ask', label: 'Ask a question' },
      { to: '/testimony', label: 'Share a testimony' },
      { to: '/help-bank', label: 'Help Bank' },
    ],
  },
];
