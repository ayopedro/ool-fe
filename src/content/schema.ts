import {
  type Field,
  articleFields,
  csrFields,
  eventFields,
  groupFields,
  ministryFields,
  serviceFields,
} from './schemaFields';
export type Section =
  | 'posts'
  | 'events'
  | 'messages'
  | 'groups'
  | 'departments'
  | 'services'
  | 'hymns'
  | 'declarations'
  | 'pastorDesk'
  | 'devotionals'
  | 'recordings'
  | 'csr';
export type Entry = { id: string; [key: string]: string };
export type Livestream = { url: string; enabled: boolean };
export type Content = Record<Section, Entry[]> & { livestream: Livestream };

export const sections: Record<Section, { label: string; singular: string; fields: Field[] }> = {
  posts: {
    label: 'Sermons & articles',
    singular: 'article',
    fields: articleFields,
  },
  recordings: {
    label: 'Recordings',
    singular: 'recording',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'url', label: 'YouTube video URL', type: 'url' },
      { key: 'image', label: 'Thumbnail URL', type: 'url', optional: true },
    ],
  },
  csr: {
    label: 'CSR initiatives',
    singular: 'CSR initiative',
    fields: csrFields,
  },
  pastorDesk: {
    label: 'Pastor’s desk',
    singular: 'pastor’s message',
    fields: articleFields,
  },
  devotionals: {
    label: 'Devotionals',
    singular: 'devotional',
    fields: articleFields,
  },
  events: {
    label: 'Events & notices',
    singular: 'event',
    fields: eventFields,
  },
  messages: {
    label: 'Monthly message',
    singular: 'message',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'description', label: 'Message', type: 'textarea' },
      { key: 'image', label: 'Image URL', type: 'url', optional: true },
    ],
  },
  groups: {
    label: 'Groups',
    singular: 'group',
    fields: groupFields,
  },
  departments: {
    label: 'Departments',
    singular: 'department',
    fields: ministryFields,
  },
  services: {
    label: 'Service times',
    singular: 'service',
    fields: serviceFields,
  },
  hymns: {
    label: 'Hymns',
    singular: 'hymn',
    fields: [
      { key: 'title', label: 'Title' },
      {
        key: 'url',
        label: 'Hymn link',
        type: 'url',
        hint: 'Link to a source you have permission to share.',
      },
    ],
  },
  declarations: {
    label: 'Declarations',
    singular: 'declaration',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'body', label: 'Declaration', type: 'textarea' },
    ],
  },
};

export const sectionKeys = Object.keys(sections) as Section[];
