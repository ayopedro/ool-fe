import type { Entry } from '../common/content/schema';
import { type LucideIcon, Baby, Gift, BookOpen, HeartHandshake, HandHeart } from 'lucide-react';

/** Shown until the church adds its own initiatives in the content studio. */
export const STARTER_INITIATIVES: Entry[] = [
  {
    id: 'baby-equipment-bank',
    title: 'Baby Equipment Bank Southampton',
    summary:
      'Pre-loved baby equipment for new families who are struggling, across Southampton and Hampshire.',
    description:
      'Run by volunteers from Oasis of Life, we collect pre-loved baby equipment, clean it to hygiene and safety standards and pass it on to families who need it. Families can ask for help by sending us a request sheet from our website.',
    when: 'At the Oasis of Life Centre, 118-120 Lodge Road',
    howToHelp: 'Donate pre-loved baby equipment, or volunteer with the team.',
    link: 'https://www.oolbabyequipmentbank.co.uk',
    linkLabel: 'Visit the baby equipment bank',
  },
  {
    id: 'christmas-outreach',
    title: 'Christmas outreach',
    summary: 'Sharing the joy of Christmas with neighbours who might otherwise go without.',
    description:
      'Hampers, gifts and a warm Christmas meal for families, older neighbours and anyone spending the season alone.',
    when: 'Each December',
    howToHelp: 'Give towards hampers, wrap gifts or serve on the day.',
  },
  {
    id: 'bibles-to-schools',
    title: 'Bibles to schools',
    summary: 'Placing Bibles in local schools so every young person can explore the Word.',
    description:
      'We partner with schools in Southampton to provide Bibles for libraries, RE classes and students who ask for one.',
    when: 'Through the school year',
    howToHelp: 'Sponsor a Bible, or help us connect with a school near you.',
  },
];

export const icons: [RegExp, LucideIcon][] = [
  [/baby|famil|mother|equipment/i, Baby],
  [/christmas|gift|hamper/i, Gift],
  [/bible|school|book/i, BookOpen],
  [/food|meal|hunger/i, HeartHandshake],
];

export const iconFor = (title: string) =>
  icons.find(([pattern]) => pattern.test(title))?.[1] ?? HandHeart;
