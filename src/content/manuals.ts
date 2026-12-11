import type { PortableTextProps } from '@portabletext/react';
import type { ManualKind } from '../fellowships/api/types';
import { sanityClient, sanityConfigured } from './sanity';

/** A lesson in a manual, written in the content editor. */
export type ManualEntry = {
  id: string;
  title: string;
  startYear: number;
  position: number;
  createdAt: string;
  body?: PortableTextProps['value'];
};

/** Newest ministry year first, then by order within the year. */
const query = `*[_type == "manualLesson" && manual == $manual && defined(title) && defined(startYear)]
  | order(startYear desc, coalesce(position, 0) asc, _createdAt asc, _id asc) {
  "id": _id, title, startYear, "position": coalesce(position, 0), "createdAt": _createdAt,
  body[]{ ..., _type == "image" => { ..., "url": asset->url } }
}`;

export async function loadManual(kind: ManualKind): Promise<ManualEntry[]> {
  if (!sanityConfigured) return [];
  return sanityClient().fetch<ManualEntry[]>(query, { manual: kind });
}
