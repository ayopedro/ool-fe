import { services } from '../data/site';
import type { Content } from './schema';

export const initialContent: Content = {
  livestream: { url: '', enabled: false },
  recordings: [],
  csr: [],
  pastorDesk: [],
  devotionals: [],
  hymns: [],
  declarations: [],
  // Articles and messages come only from the content studio.
  posts: [],
  events: [
    {
      id: 'easter-2026',
      title: 'Easter Sunday Service',
      date: '2026-04-05',
      times: '9:00am - 10:45am & 11:00am - 1:00pm',
      description: '',
    },
  ],
  messages: [],
  groups: [],
  departments: [],
  services: services.map((service, index) => ({
    id: `service-${index + 1}`,
    name: service.name,
    day: service.day,
    times: service.times.join('\n'),
    where: service.where,
    online: service.online.join('\n'),
  })),
};
