import { defineField, defineType } from 'sanity';

/** An outreach project on the Christian social responsibility (CSR) page. */
export const csrInitiativeSchema = defineType({
  name: 'csrInitiative',
  title: 'CSR initiative',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required(),
      description: 'e.g. Baby equipment bank',
    }),
    defineField({
      name: 'summary',
      title: 'Short summary',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({ name: 'description', title: 'About it', type: 'text', rows: 4 }),
    defineField({
      name: 'when',
      title: 'When it happens',
      type: 'string',
      description: 'e.g. Every first Saturday, or Each December',
    }),
    defineField({
      name: 'howToHelp',
      title: 'How people can help',
      type: 'text',
      rows: 3,
      description: 'e.g. Donate baby clothes, volunteer on the day…',
    }),
    defineField({
      name: 'link',
      title: 'Website',
      type: 'url',
      description: 'Its own website, if it has one, e.g. https://www.oolbabyequipmentbank.co.uk',
      validation: (rule) => rule.uri({ scheme: ['https', 'http'] }),
    }),
    defineField({
      name: 'linkLabel',
      title: 'Website button text',
      type: 'string',
      description: 'e.g. Visit the baby equipment bank. Leave empty for “Visit the website”.',
    }),
    defineField({
      name: 'image',
      title: 'Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', title: 'Image description', type: 'string' }],
    }),
    defineField({
      name: 'order',
      title: 'Order on the page',
      type: 'number',
      initialValue: 10,
      description: 'Lower numbers appear first.',
    }),
  ],
  orderings: [{ title: 'Page order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'summary', media: 'image' } },
});
