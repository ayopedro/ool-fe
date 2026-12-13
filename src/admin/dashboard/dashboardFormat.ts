export const activitySeries = [
  { key: 'posts' as const, label: 'Member posts', color: '#0d7f62' },
  { key: 'recognitions' as const, label: 'Recognitions', color: '#e09a1e' },
  { key: 'testimonies' as const, label: 'Testimonies', color: '#6a4ce2' },
];

export const ageOrder = [
  'UNDER_18',
  'AGE_18_24',
  'AGE_25_34',
  'AGE_35_44',
  'AGE_45_54',
  'AGE_55_PLUS',
];

export const ageLabels: Record<string, string> = {
  UNDER_18: 'Under 18',
  AGE_18_24: '18–24',
  AGE_25_34: '25–34',
  AGE_35_44: '35–44',
  AGE_45_54: '45–54',
  AGE_55_PLUS: '55+',
};

export const genderLabels: Record<string, string> = {
  FEMALE: 'Female',
  MALE: 'Male',
  UNSPECIFIED: 'Not specified',
};

export const shortDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(
    new Date(`${value}T12:00:00`),
  );

export const percent = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 100) : 0;

export const dayLabel = (value: string) =>
  new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(`${value}T12:00:00`),
  );
