import { defineField, defineType } from 'sanity';

/** A sermon or teaching recording: a YouTube link and/or audio and video files people can download. */
export const recordingSchema = defineType({
  name: 'recording',
  title: 'Recording',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'speaker',
      title: 'Speaker',
      type: 'string',
      description: 'e.g. Pastor Temi Oloruntuyi',
    }),
    defineField({
      name: 'series',
      title: 'Series',
      type: 'string',
      description: 'Optional. Recordings with the same series are grouped in the filter.',
    }),
    defineField({
      name: 'category',
      title: 'Type',
      type: 'string',
      initialValue: 'sermon',
      options: {
        list: [
          { title: 'Sunday sermon', value: 'sermon' },
          { title: 'Bible study', value: 'bible-study' },
          { title: 'Prayer', value: 'prayer' },
          { title: 'Special service', value: 'special' },
          { title: 'Other', value: 'other' },
        ],
        layout: 'radio',
      },
    }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 3 }),
    defineField({
      name: 'youtubeUrl',
      title: 'YouTube link',
      type: 'url',
      description: 'Optional. Plays on the website.',
    }),
    defineField({
      name: 'audio',
      title: 'Audio file',
      type: 'file',
      options: { accept: 'audio/*' },
      description: 'Optional. People can listen and download it.',
    }),
    defineField({
      name: 'video',
      title: 'Video file',
      type: 'file',
      options: { accept: 'video/*' },
      description: 'Optional. People can watch and download it.',
    }),
    defineField({ name: 'image', title: 'Thumbnail', type: 'image', options: { hotspot: true } }),
  ],
  orderings: [
    { title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] },
  ],
  preview: { select: { title: 'title', subtitle: 'speaker', media: 'image' } },
});
