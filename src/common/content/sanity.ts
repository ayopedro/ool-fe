import { createClient } from '@sanity/client';
import type { PortableTextProps } from '@portabletext/react';
import type { Entry } from './schema';
import { pdfDownload } from './downloads';
import { pastorDeskEntry } from './monthlyMessages';
import type { MonthlyMessage } from './monthlyMessages';

export type EditorialSection =
  'posts' | 'pastorDesk' | 'devotionals' | 'messages' | 'recordings' | 'csr';
export type RichBodies = Record<string, PortableTextProps['value']>;
type SanityArticle = {
  kind: Exclude<EditorialSection, 'messages'>;
  id: string;
  title: string;
  date: string;
  excerpt: string;
  body: PortableTextProps['value'];
  image: string | null;
  imageAlt: string | null;
  url: string | null;
  author?: string | null;
  download?: string | null;
  downloadName?: string | null;
  downloadSize?: number | null;
};

type SanityCsr = {
  id: string;
  title: string;
  summary?: string | null;
  description?: string | null;
  when?: string | null;
  howToHelp?: string | null;
  link?: string | null;
  linkLabel?: string | null;
  image?: string | null;
  imageAlt?: string | null;
};
type SanityRecording = {
  id: string;
  title: string;
  date?: string;
  speaker?: string | null;
  series?: string | null;
  category?: string | null;
  description?: string | null;
  youtubeUrl?: string | null;
  image?: string | null;
  audioUrl?: string | null;
  videoUrl?: string | null;
};

export const projectId = import.meta.env.VITE_SANITY_PROJECT_ID?.trim() || '';
export const dataset = import.meta.env.VITE_SANITY_DATASET?.trim() || '';
export const sanityConfigured = Boolean(projectId && dataset);
export const sanityIncomplete = Boolean(projectId) !== Boolean(dataset);

const query = `{
  "editorial": *[_type == "editorial" && kind in ["posts", "pastorDesk", "devotionals"] && defined(slug.current)] | order(date desc) {
    kind, "id": slug.current, title, date, excerpt, body,
    "image": image.asset->url, "imageAlt": image.alt, "url": originalUrl, author,
    "download": download.asset->url, "downloadName": download.asset->originalFilename,
    "downloadSize": download.asset->size
  },
  "messages": *[_type == "monthlyMessage"] | order(_createdAt desc) {
    "id": _id, title, body, "date": coalesce(date, _createdAt), excerpt, "image": image.asset->url, "imageAlt": image.alt
  },
  "recordings": *[_type == "recording" && defined(slug.current)] | order(date desc) {
    "id": slug.current, title, date, speaker, series, category, description, youtubeUrl,
    "image": image.asset->url, "audioUrl": audio.asset->url, "videoUrl": video.asset->url
  },
  "csr": *[_type == "csrInitiative"] | order(coalesce(order, 10) asc, title asc) {
    "id": _id, title, summary, description, when, howToHelp, link, linkLabel, "image": image.asset->url, "imageAlt": image.alt
  }
}`;

/** A read-only client for published content. */
export function sanityClient() {
  return createClient({
    projectId,
    dataset,
    apiVersion: '2025-02-19',
    useCdn: true,
    perspective: 'published',
  });
}

export async function fetchEditorial(signal: AbortSignal) {
  const client = sanityClient();
  const documents = await client.fetch<{
    editorial: SanityArticle[];
    messages: MonthlyMessage[];
    recordings?: SanityRecording[];
    csr?: SanityCsr[];
  }>(query, {}, { signal });
  const entries: Record<EditorialSection, Entry[]> = {
    posts: [],
    pastorDesk: [],
    devotionals: [],
    messages: [],
    recordings: [],
    csr: [],
  };
  const bodies: RichBodies = {};
  for (const doc of documents.editorial) {
    const parsedDate = new Date(`${doc.date}T00:00:00Z`);
    if (
      !entries[doc.kind] ||
      !doc.id ||
      !doc.title ||
      !/^\d{4}-\d{2}-\d{2}$/.test(doc.date) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== doc.date
    ) {
      throw new Error('A published Sanity article has an invalid type, slug, title or date.');
    }
    const url = doc.url && /^https?:\/\//i.test(doc.url) ? doc.url : '';
    const download = pdfDownload(doc.download, doc.downloadName, doc.downloadSize);
    entries[doc.kind].push({
      id: doc.id,
      title: doc.title,
      date: doc.date,
      excerpt: doc.excerpt || '',
      body: '',
      image: doc.image || '',
      imageAlt: doc.imageAlt || '',
      url,
      author: doc.author?.trim() || '',
      download: download?.url ?? '',
      downloadSize: download?.size ?? '',
    });
    if (Array.isArray(doc.body) && doc.body.length) bodies[`${doc.kind}/${doc.id}`] = doc.body;
  }
  // Monthly messages are the pastor's: they're listed with From the pastor's desk.
  for (const message of documents.messages) {
    if (!message.id || !message.title)
      throw new Error('A published monthly message has an invalid ID or title.');
    entries.pastorDesk.push(pastorDeskEntry(message));
    if (Array.isArray(message.body) && message.body.length)
      bodies[`pastorDesk/${message.id}`] = message.body;
  }
  entries.pastorDesk.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  for (const item of documents.recordings ?? []) {
    if (!item.id || !item.title || !/^\d{4}-\d{2}-\d{2}$/.test(item.date ?? '')) continue;
    const safe = (value?: string | null) => (value && /^https:\/\//i.test(value) ? value : '');
    entries.recordings.push({
      id: item.id,
      title: item.title,
      date: item.date as string,
      description: item.description || '',
      speaker: item.speaker || '',
      series: item.series || '',
      category: item.category || 'sermon',
      url: safe(item.youtubeUrl),
      image: safe(item.image),
      audioUrl: safe(item.audioUrl),
      videoUrl: safe(item.videoUrl),
    });
  }
  for (const item of documents.csr ?? []) {
    if (!item.id || !item.title) continue;
    entries.csr.push({
      id: item.id,
      title: item.title,
      summary: item.summary || '',
      description: item.description || '',
      when: item.when || '',
      howToHelp: item.howToHelp || '',
      link: item.link && /^https?:\/\//.test(item.link) ? item.link : '',
      linkLabel: item.linkLabel || '',
      image: item.image && /^https:\/\//.test(item.image) ? item.image : '',
      imageAlt: item.imageAlt || '',
    });
  }
  return { entries, bodies };
}
