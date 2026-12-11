import { defineField, defineType } from 'sanity';

export const newsletterSchema = defineType({
  name: 'newsletter',
  title: 'Newsletter',
  type: 'document',
  fields: [
    defineField({
      name: 'subject',
      title: 'Email subject',
      type: 'string',
      description: 'Publishing makes this newsletter available to send; it does not send it.',
      validation: (rule) =>
        rule
          .required()
          .max(200)
          .custom((value) =>
            typeof value === 'string' && value.trim() ? true : 'Enter an email subject.',
          ),
    }),
    defineField({
      name: 'body',
      title: 'Newsletter content',
      type: 'array',
      description:
        'Use single-level lists. Images and embedded content are not supported in email.',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading', value: 'h2' },
            { title: 'Subheading', value: 'h3' },
            { title: 'Quote', value: 'blockquote' },
          ],
          lists: [
            { title: 'Bullet', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Strong', value: 'strong' },
              { title: 'Emphasis', value: 'em' },
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  {
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule.required().uri({ scheme: ['http', 'https', 'mailto'] }),
                  },
                ],
              },
            ],
          },
        },
      ],
      validation: (rule) =>
        rule
          .required()
          .min(1)
          .custom((value) => {
            if (!Array.isArray(value)) return true;
            return value.some(
              (block) =>
                typeof block === 'object' &&
                block !== null &&
                'level' in block &&
                typeof block.level === 'number' &&
                block.level > 1,
            )
              ? 'Nested lists are not supported in newsletters.'
              : true;
          }),
    }),
  ],
  preview: { select: { title: 'subject' } },
});
