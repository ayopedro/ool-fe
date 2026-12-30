import { apiRequest } from '../../auth/api/auth';
import type { Hymn, HymnSummary } from './types';

/** The longest search the server takes. */
export const MAX_HYMN_SEARCH = 100;

/** Every hymn, or those matching a number, title or words. */
export function getHymns(search: string, signal?: AbortSignal) {
  return apiRequest<HymnSummary[]>(`hymns${search ? `?q=${encodeURIComponent(search)}` : ''}`, {
    signal,
  });
}

export function getHymn(number: string, signal?: AbortSignal) {
  return apiRequest<Hymn>(`hymns/${encodeURIComponent(number)}`, { signal });
}

/** The hymns under their sections, in the order given. */
export function bySection(hymns: HymnSummary[]) {
  const sections = new Map<string, HymnSummary[]>();
  for (const hymn of hymns) {
    const section = sections.get(hymn.section);
    if (section) section.push(hymn);
    else sections.set(hymn.section, [hymn]);
  }
  return [...sections];
}

/** Who wrote the words, e.g. “Martin Luther (died 1546), translated by Thomas Carlyle (died 1881)”. */
export function wordsBy(writers: Hymn['writers']) {
  const names = (role: string) =>
    writers
      .filter((writer) => writer.role === role)
      .map(({ name, died }) => (died ? `${name} (died ${died})` : name))
      .join(' and ');
  const authors = names('author');
  const translators = names('translator');
  if (!translators) return authors;
  return authors ? `${authors}, translated by ${translators}` : `Translated by ${translators}`;
}

/** Each part with its heading: refrains are the chorus, the rest are numbered. */
export function numbered(verses: Hymn['verses']) {
  let number = 0;
  return verses.map((verse) => ({
    ...verse,
    label: verse.refrain ? 'Chorus' : `Verse ${(number += 1)}`,
  }));
}
