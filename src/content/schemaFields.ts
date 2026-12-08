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
