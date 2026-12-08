import { defineField, defineType } from 'sanity';

/** The September–August ministry year a date falls in, by its starting year. */
function currentMinistryYear() {
  const date = new Date();
  return date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;
}

export const manualLessonSchema = defineType({
  name: 'manualLesson',
  title: 'Manual lesson',
  description:
    'A lesson in the house fellowship or Sunday school manual. Sunday school quizzes are added in the church workspace.',
  type: 'document',
  fields: [
    defineField({
      name: 'manual',
      title: 'Manual',
      type: 'string',
      options: {
        list: [
          { title: 'House fellowship manual', value: 'fellowship' },
          { title: 'Sunday school manual', value: 'sunday-school' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'startYear',
      title: 'Ministry year',
      type: 'number',
      description: 'The year it starts: 2026 means September 2026 to August 2027.',
      initialValue: currentMinistryYear,
      validation: (rule) => rule.required().integer().min(2000).max(2100),
    }),
    defineField({
      name: 'position',
      title: 'Order',
      type: 'number',
      description: 'Lessons in a year are listed from the lowest number up.',
      initialValue: 1,
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: 'body',
      title: 'Lesson',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [{ name: 'alt', title: 'Image description', type: 'string' }],
        },
      ],
      validation: (rule) => rule.required(),
    }),
  ],
  orderings: [
    {
      title: 'Ministry year, then order',
      name: 'yearOrder',
      by: [
        { field: 'startYear', direction: 'desc' },
        { field: 'position', direction: 'asc' },
      ],
    },
  ],
  preview: {
    select: { title: 'title', manual: 'manual', startYear: 'startYear', position: 'position' },
    prepare: ({ title, manual, startYear, position }) => ({
      title,
      subtitle: `${manual === 'sunday-school' ? 'Sunday school' : 'House fellowship'} · ${startYear}/${(startYear ?? 0) + 1} · #${position ?? '–'}`,
    }),
  },
});
