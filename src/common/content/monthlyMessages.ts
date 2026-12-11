import type { PortableTextProps } from '@portabletext/react';
import type { Entry } from './schema';

export type MonthlyMessage = {
  id: string;
  title: string;
  date: string | null;
  excerpt: string | null;
  body: PortableTextProps['value'];
  image: string | null;
  imageAlt: string | null;
};

/** The text of a rich body's paragraphs, joined, for a summary. */
export function plainText(body: PortableTextProps['value']) {
  if (!Array.isArray(body)) return '';
  return body
    .map((block) => {
      const item = block as { _type?: string; children?: { text?: string }[] };
      return item._type === 'block'
        ? (item.children ?? []).map((child) => child.text ?? '').join('')
        : '';
    })
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A monthly message as an entry on From the pastor's desk. Without a date it uses when it was
 * written (or today); without a summary, the opening of the message, marked so the full page
 * doesn't repeat it.
 */
export function pastorDeskEntry(
  message: MonthlyMessage,
  today = new Date().toISOString().slice(0, 10),
): Entry {
  const date = (message.date ?? '').slice(0, 10);
  const summary = message.excerpt?.trim();
  const opening = plainText(message.body);
  return {
    id: message.id,
    title: message.title,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today,
    excerpt: summary || (opening.length > 180 ? `${opening.slice(0, 177).trimEnd()}…` : opening),
    ...(summary ? {} : { autoExcerpt: 'true' }),
    body: '',
    image: message.image || '',
    imageAlt: message.imageAlt || '',
    url: '',
  };
}
