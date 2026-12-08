export type Field = {
  key: string;
  label: string;
  type?: 'textarea' | 'date' | 'url' | 'select';
  optional?: boolean;
  hint?: string;
  options?: { value: string; label: string }[];
};

export const articleFields: Field[] = [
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

export const ministryFields: Field[] = [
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

export const csrFields: Field[] = [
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
];

export const eventFields: Field[] = [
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
];

export const groupFields: Field[] = [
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
];

export const serviceFields: Field[] = [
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
];
