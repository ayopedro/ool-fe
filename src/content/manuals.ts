import type { PortableTextProps } from '@portabletext/react';
import { getManualLessons } from '../fellowships/api/fellowships';
import type { ManualKind } from '../fellowships/api/fellowships';
import { sanityClient, sanityConfigured } from './sanity';
import { mergeLessons } from './manualsMerge';

/**
 * A lesson in a manual. New lessons are written in the content editor (`body`); lessons from
 * before the move come from Oasis Connect (`content`) until they've been copied across.
 */
export type ManualEntry = {
  id: string;
  title: string;
  startYear: number;
  position: number;
  createdAt: string;
  body?: PortableTextProps['value'];
  content?: string;
  source: 'editor' | 'oasis-connect';
};

const query = `*[_type == "manualLesson" && manual == $manual && defined(title) && defined(startYear)] {
  "id": _id, title, startYear, "position": coalesce(position, 0), "createdAt": _createdAt,
  body[]{ ..., _type == "image" => { ..., "url": asset->url } }
}`;

export async function loadManual(kind: ManualKind): Promise<ManualEntry[]> {
  const [editor, legacy] = await Promise.allSettled([
    sanityConfigured
      ? sanityClient().fetch<Omit<ManualEntry, 'source'>[]>(query, {
          manual: kind,
        })
      : Promise.resolve([]),
    getManualLessons(kind),
  ]);
  if (editor.status === 'rejected' && legacy.status === 'rejected')
    throw new Error('The manual could not be loaded.');
  const fromEditor: ManualEntry[] =
    editor.status === 'fulfilled'
      ? editor.value.map((lesson) => ({ ...lesson, source: 'editor' as const }))
      : [];
  const fromLegacy: ManualEntry[] =
    legacy.status === 'fulfilled'
      ? legacy.value.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          startYear: lesson.startYear,
          position: lesson.position,
          createdAt: lesson.createdAt,
          content: lesson.content,
          source: 'oasis-connect' as const,
        }))
      : [];
  return mergeLessons(fromEditor, fromLegacy);
}
