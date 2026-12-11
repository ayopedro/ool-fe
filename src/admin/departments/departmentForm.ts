import type { DepartmentValues } from './create';

export const empty: DepartmentValues = {
  slug: '',
  name: '',
  tagline: '',
  description: '',
  activities: '',
  image: '',
  hue: '',
  isPublic: true,
};

export const fields = [
  'slug',
  'name',
  'tagline',
  'description',
  'activities',
  'image',
  'hue',
  'isPublic',
] as const;

export const hues = [
  { value: '', label: 'Automatic' },
  { value: '160', label: 'Green' },
  { value: '205', label: 'Blue' },
  { value: '260', label: 'Violet' },
  { value: '335', label: 'Rose' },
  { value: '30', label: 'Amber' },
  { value: '95', label: 'Olive' },
];
