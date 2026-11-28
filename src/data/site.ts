export const church = {
  name: 'RCCG Oasis of Life',
  location: 'Southampton',
  address: 'Oasis of Life Centre, 118-120 Lodge Rd, Southampton SO14 6QS',
  phone: '+44 (0) 2382549777',
  since: 2006,
}

export const services = [
  { name: 'Sunday Services', times: ['9:00am – 10:45am', '11:00am – 1:00pm'], where: '118-120 Lodge Road' },
  { name: 'Midweek Service', times: ['7:00pm – 8:00pm'], where: 'Zoom · ID 612 910 0568' },
  { name: 'Friday Prayer Hour', times: ['6:00pm – 7:00pm'], where: 'Zoom · ID 612 910 0568' },
]

export interface Group {
  slug: string
  name: string
  audience?: string
  tagline: string
  description: string
  meets: string
  leader: string
  hue: number
  activities: string[]
}

// Placeholder content: replace meeting times and leaders with real details.
export const groups: Group[] = [
  {
    slug: 'mens-fellowship',
    name: 'Priest of the Lord',
    audience: 'Men’s fellowship',
    tagline: 'Iron sharpens iron.',
    description: 'A brotherhood of men growing in faith, leadership and responsibility in the home, church and community.',
    meets: 'First Saturday of the month, 9:00am',
    leader: 'To be announced',
    hue: 215,
    activities: ['Monthly breakfast & teaching', 'Mentorship circles', 'Community outreach'],
  },
  {
    slug: 'womens-ministry',
    name: 'Kingdom Builder',
    audience: 'Women’s fellowship',
    tagline: 'Strong, graceful, rooted in Christ.',
    description: 'Women encouraging one another through prayer, the Word, and practical support for every season of life.',
    meets: 'Second Saturday of the month, 11:00am',
    leader: 'To be announced',
    hue: 335,
    activities: ['Prayer & Bible study', 'Mentoring', 'Annual women’s conference'],
  },
  {
    slug: 'youth',
    name: 'Real & Righteous',
    audience: 'Youths',
    tagline: 'A generation on fire.',
    description: 'Young people discovering purpose, building friendships and living out their faith boldly.',
    meets: 'Fridays, 6:30pm',
    leader: 'To be announced',
    hue: 265,
    activities: ['Worship nights', 'Career & life skills', 'Retreats & game nights'],
  },
  {
    slug: 'children',
    name: 'Blessed Generation',
    audience: 'Children and teens',
    tagline: 'Let the little ones come.',
    description: 'A place for children and teens to connect and grow in faith.',
    meets: 'Sundays, during both services',
    leader: 'To be announced',
    hue: 40,
    activities: ['Sunday school', 'Holiday clubs', 'Annual children’s programme'],
  },
  {
    slug: 'sports',
    name: 'Sports',
    tagline: 'Connect through sport.',
    description: 'The sports group includes football. Contact the church to find out more.',
    meets: '',
    leader: 'To be announced',
    hue: 140,
    activities: [],
  },
]

export const departments: Group[] = [
  {
    slug: 'choir',
    name: 'Choir & Worship',
    tagline: 'Making a joyful noise.',
    description: 'Leading the congregation into the presence of God through song, instruments and sincere worship.',
    meets: 'Thursdays, 7:00pm rehearsal',
    leader: 'To be announced',
    hue: 15,
    activities: ['Sunday worship', 'Special concerts', 'Vocal & instrument training'],
  },
  {
    slug: 'ushers-protocol',
    name: 'Ushers & Protocol',
    tagline: 'Welcoming every guest with love.',
    description: 'The first faces you see — ensuring order, warmth and hospitality at every service and event.',
    meets: 'Sundays, 8:30am briefing',
    leader: 'To be announced',
    hue: 175,
    activities: ['Greeting & seating', 'Event protocol', 'Visitor follow-up'],
  },
  {
    slug: 'evangelism',
    name: 'Evangelism & Outreach',
    tagline: 'To take as many people with us.',
    description: 'Taking the good news to Southampton through street evangelism, community service and invitation.',
    meets: 'Third Saturday of the month, 10:00am',
    leader: 'To be announced',
    hue: 140,
    activities: ['Street evangelism', 'Food bank support', 'Follow-up & discipleship'],
  },
]

export const getGroup = (slug?: string) => groups.find((g) => g.slug === slug)
