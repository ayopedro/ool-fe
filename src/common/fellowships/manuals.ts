import type { ManualEntry } from '../content/manuals';

export const manuals = {
  fellowship: {
    title: 'House fellowship manual',
    description:
      'Lessons shared by all house fellowships, grouped by the September-August ministry year.',
    adminDescription: 'Manage the shared lessons for every house fellowship.',
    publicPath: '/fellowship-manual',
    backPath: '/fellowships',
    backLabel: 'House fellowships',
    scope: 'manuals:manage',
  },
  'sunday-school': {
    title: 'Sunday school manual',
    description: 'Sunday school lessons grouped by the September-August ministry year.',
    adminDescription: 'Manage the shared Sunday school lessons.',
    publicPath: '/sunday-school/manual',
    backPath: '/resources',
    backLabel: 'Resources',
    scope: 'manuals:manage',
  },
} as const;

export function ministryYear(startYear: number) {
  return `${startYear}/${startYear + 1}`;
}

export function groupByYear(lessons: ManualEntry[]) {
  const years = [...new Set(lessons.map((lesson) => lesson.startYear))].sort((a, b) => b - a);
  return years.map((year) => ({
    year,
    lessons: lessons.filter((lesson) => lesson.startYear === year),
  }));
}
