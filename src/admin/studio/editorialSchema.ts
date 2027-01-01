import { defineField, defineType } from 'sanity';

export const editorialSchema = defineType({
  name: 'editorial',
  title: 'Editorial content',
  type: 'document',
  fields: [
    defineField({
      name: 'kind',
      title: 'Content type',
      type: 'string',
      options: {
        list: [
          { title: 'Article', value: 'posts' },
          { title: 'Pastor’s message', value: 'pastorDesk' },
          { title: 'Devotional', value: 'devotionals' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'string',
      description: 'Optional. As it should appear, such as “Pastor Temi Oloruntuyi”.',
    }),
    defineField({
      name: 'slug',
      title: 'URL slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Publication date',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'body', title: 'Article', type: 'array', of: [{ type: 'block' }] }),
    defineField({
      name: 'image',
      title: 'Cover image',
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
    defineField({
      name: 'download',
      title: 'PDF download',
      type: 'file',
      description:
        'Optional. A PDF readers can download, such as the slides or the printed version.',
      // The upload picker offers PDFs only; the website ignores any other file.
      options: { accept: 'application/pdf,.pdf' },
    }),
    defineField({
      name: 'originalUrl',
      title: 'Original article URL',
      type: 'url',
      description: 'Optional link to an article hosted elsewhere.',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'kind', media: 'image' } },
});
