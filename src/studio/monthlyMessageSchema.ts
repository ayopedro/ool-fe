import { defineField, defineType } from 'sanity'

export const monthlyMessageSchema = defineType({
  name: 'monthlyMessage',
  title: 'Monthly message',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'body', title: 'Message', type: 'array', of: [{ type: 'block' }], validation: (rule) => rule.required() }),
    defineField({ name: 'image', title: 'Image', type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Image description', type: 'string', description: 'Describe meaningful images; leave empty only if decorative.' }] }),
  ],
  preview: { select: { title: 'title', media: 'image' } },
})
