import { defineField, defineType } from 'sanity';

export const monthlyMessageSchema = defineType({
  name: 'monthlyMessage',
  title: 'Monthly message',
  description: 'Shown on the website under From the pastor’s desk.',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      description: 'Usually the first of the month. Orders it among the pastor’s messages.',
      initialValue: () => new Date().toISOString().slice(0, 10),
    }),
    defineField({
      name: 'excerpt',
      title: 'Summary',
      type: 'text',
      rows: 2,
      description:
        'Optional. A line or two for the list; without it, the opening of the message is used.',
    }),
    defineField({
      name: 'body',
      title: 'Message',
      type: 'array',
      of: [{ type: 'block' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          title: 'Image description',
          type: 'string',
          description: 'Describe meaningful images; leave empty only if decorative.',
        },
      ],
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'date', media: 'image' } },
});
