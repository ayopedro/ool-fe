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
type Field = {
  key: string;
  label: string;
  type?: 'textarea' | 'date' | 'url' | 'select';
  optional?: boolean;
  hint?: string;
  options?: { value: string; label: string }[];
};

const articleFields: Field[] = [
  { key: 'title', label: 'Title' },
  { key: 'date', label: 'Publication date', type: 'date' },
  { key: 'excerpt', label: 'Summary', type: 'textarea' },
  { key: 'body', label: 'Article text', type: 'textarea', optional: true },
  {
    key: 'url',
    label: 'External article URL',
    type: 'url',
    optional: true,
    hint: 'Use for an existing article hosted elsewhere.',
  },
  { key: 'image', label: 'Image URL', type: 'url', optional: true },
];

const ministryFields: Field[] = [
  { key: 'name', label: 'Name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'leader', label: 'Leader' },
  {
    key: 'activities',
    label: 'Activities',
    type: 'textarea',
    hint: 'One activity per line.',
  },
  {
    key: 'image',
    label: 'Banner image URL',
    type: 'url',
    optional: true,
    hint: 'Leave empty to use a general church community photo.',
  },
];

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
    fields: [
      { key: 'title', label: 'Name' },
      { key: 'summary', label: 'Short summary' },
      {
        key: 'description',
        label: 'About it',
        type: 'textarea',
        optional: true,
      },
      { key: 'when', label: 'When it happens', optional: true },
      {
        key: 'howToHelp',
        label: 'How people can help',
        type: 'textarea',
        optional: true,
      },
      {
        key: 'link',
        label: 'Website',
        type: 'url',
        optional: true,
        hint: 'Its own website, if it has one.',
      },
      { key: 'linkLabel', label: 'Website button text', optional: true },
    ],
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
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'times', label: 'Time' },
      {
        key: 'description',
        label: 'Details',
        type: 'textarea',
        optional: true,
      },
      {
        key: 'image',
        label: 'Event image URL',
        type: 'url',
        optional: true,
        hint: 'Use an image you have permission to share.',
      },
      {
        key: 'imageAlt',
        label: 'Image description',
        optional: true,
        hint: 'Describe important information in the image; leave blank if decorative.',
      },
      {
        key: 'calendarUrl',
        label: 'Calendar link',
        type: 'url',
        optional: true,
        hint: 'Use a link created for this event with its correct date and time.',
      },
      {
        key: 'registrationUrl',
        label: 'Registration link',
        type: 'url',
        optional: true,
      },
    ],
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
    fields: [
      ...ministryFields,
      { key: 'audience', label: 'Who the group is for', optional: true },
      {
        key: 'access',
        label: 'Group type',
        type: 'select',
        optional: true,
        options: [
          { value: '', label: 'Not specified' },
          { value: 'open', label: 'Open group' },
          { value: 'closed', label: 'Closed group (approval required)' },
          {
            value: 'information-only',
            label: 'Information only (no membership)',
          },
        ],
        hint: 'This controls the public description. Membership and approvals require a backend.',
      },
    ],
  },
  departments: {
    label: 'Departments',
    singular: 'department',
    fields: ministryFields,
  },
  services: {
    label: 'Service times',
    singular: 'service',
    fields: [
      { key: 'name', label: 'Name' },
      {
        key: 'day',
        label: 'Day',
        optional: true,
        hint: 'For example: Sundays, Wednesdays or Fridays.',
      },
      {
        key: 'times',
        label: 'Times',
        type: 'textarea',
        hint: 'One time per line.',
      },
      {
        key: 'exception',
        label: 'Attendance exception',
        optional: true,
        hint: 'Only add this when the service is not both in person and online.',
      },
    ],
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
