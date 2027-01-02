import { ApiError, apiRequest } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';
import { errorMessage } from '../../lib/errors';

/** The licence requires showing `copyright` as plain text next to any Bible text. */
export type BibleVersion = {
  id: string | number;
  abbreviation: string;
  title: string;
  copyright: string;
};
export type PassageSegment = { text: string; verse?: string; wj?: true; em?: true };
export type PassageBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; style: string; segments: PassageSegment[] };
export type Passage = {
  passageId: string;
  reference: string;
  text: string;
  blocks: PassageBlock[];
  version: BibleVersion;
};
/** Ids are text: digits for YouVersion, `esv`, or `ab-…` for API.Bible. */
export type VersionOption = { id: string; abbreviation: string; title: string };
export type VersionList = { defaultId: string; versions: VersionOption[] };
export type VerseOfTheDay = Passage & { date: string };
export type Canon = 'old_testament' | 'new_testament' | 'deuterocanon';
export type BibleChapter = { number: string; passageId: string; verseCount: number };
export type BibleBook = { id: string; title: string; canon: Canon; chapters: BibleChapter[] };

export const canonLabels: Record<Canon, string> = {
  old_testament: 'Old Testament',
  new_testament: 'New Testament',
  deuterocanon: 'Deuterocanon',
};

const invalid = () =>
  new Error('The server returned an unexpected Bible response. Please try again.');
const isText = (value: unknown): value is string => typeof value === 'string';

function parseVersion(value: unknown): BibleVersion {
  if (!value || typeof value !== 'object') throw invalid();
  const { id, abbreviation, title, copyright } = value as Record<string, unknown>;
  if (
    (!isText(id) && typeof id !== 'number') ||
    !isText(abbreviation) ||
    !isText(title) ||
    !isText(copyright)
  )
    throw invalid();
  return { id, abbreviation, title, copyright };
}

function parsePassage(value: unknown): Passage {
  if (!value || typeof value !== 'object') throw invalid();
  const { passageId, reference, text, version, blocks } = value as Record<string, unknown>;
  if (!isText(passageId) || !isText(reference) || !isText(text)) throw invalid();
  // Older servers send text only; show it as one paragraph per line.
  const parsedBlocks: PassageBlock[] = Array.isArray(blocks)
    ? (blocks as PassageBlock[])
    : text
        .split('\n')
        .filter(Boolean)
        .map((line) => ({ kind: 'paragraph', style: 'p', segments: [{ text: line }] }));
  return { passageId, reference, text, blocks: parsedBlocks, version: parseVersion(version) };
}

export async function getVerseOfTheDay(signal?: AbortSignal): Promise<VerseOfTheDay> {
  const value = await apiRequest<unknown>('bible/verse-of-the-day', { signal });
  const date = value && typeof value === 'object' && 'date' in value ? value.date : undefined;
  if (!isText(date)) throw invalid();
  return { ...parsePassage(value), date };
}

const withVersion = (path: string, version?: string) =>
  version ? `${path}?version=${encodeURIComponent(version)}` : path;

export async function getVersions(): Promise<VersionList> {
  const value = await authenticatedRequest<unknown>('bible/versions');
  if (
    !value ||
    typeof value !== 'object' ||
    !('versions' in value) ||
    !Array.isArray(value.versions)
  )
    throw invalid();
  // Older servers send number ids.
  const list = value as { defaultId: unknown; versions: Record<string, unknown>[] };
  return {
    defaultId: String(list.defaultId),
    versions: list.versions.map((item) => ({
      id: String(item.id),
      abbreviation: String(item.abbreviation ?? ''),
      title: String(item.title ?? ''),
    })),
  };
}

const VERSION_KEY = 'ool-bible-version';
/** The member's chosen version, remembered on this device. */
export function savedVersion(): string | undefined {
  try {
    return localStorage.getItem(VERSION_KEY) || undefined;
  } catch {
    return undefined;
  }
}
export function saveVersion(version: string | undefined) {
  try {
    if (version) localStorage.setItem(VERSION_KEY, String(version));
    else localStorage.removeItem(VERSION_KEY);
  } catch {
    /* storage unavailable: the choice lasts for this visit only */
  }
}

export async function getBooks(version?: string): Promise<BibleBook[]> {
  const value = await authenticatedRequest<unknown>(withVersion('bible/books', version));
  if (!Array.isArray(value)) throw invalid();
  return value as BibleBook[];
}

export async function getPassage(passageId: string, version?: string): Promise<Passage> {
  return parsePassage(
    await authenticatedRequest<unknown>(
      withVersion(`bible/passages/${encodeURIComponent(passageId)}`, version),
    ),
  );
}

export function bibleReaderPath(passageId?: string) {
  return passageId ? `/portal/bible/${encodeURIComponent(passageId)}` : '/portal/bible';
}

/** "JHN.3.16-18" → "JHN.3". */
export function chapterOf(passageId: string): string {
  return passageId.split('.').slice(0, 2).join('.');
}

/** The chapters before and after this one, crossing into neighbouring books. */
export function adjacentChapters(books: BibleBook[], chapterId: string) {
  const chapters = books.flatMap((book) => book.chapters.map((chapter) => ({ ...chapter, book })));
  const index = chapters.findIndex((chapter) => chapter.passageId === chapterId);
  return {
    current: index === -1 ? null : chapters[index],
    previous: index > 0 ? chapters[index - 1] : null,
    next: index !== -1 && index < chapters.length - 1 ? chapters[index + 1] : null,
  };
}

export function groupByCanon(books: BibleBook[]) {
  const groups = new Map<Canon, BibleBook[]>();
  for (const book of books) groups.set(book.canon, [...(groups.get(book.canon) ?? []), book]);
  return (['old_testament', 'new_testament', 'deuterocanon'] as const)
    .filter((canon) => groups.has(canon))
    .map((canon) => ({ canon, label: canonLabels[canon], books: groups.get(canon) ?? [] }));
}

/** 503: not set up, not licensed or rate limited. 502: YouVersion couldn't be reached. */
export function bibleUnavailable(failure: unknown) {
  return failure instanceof ApiError && (failure.status === 503 || failure.status === 502);
}

export function bibleErrorMessage(failure: unknown, fallback: string) {
  if (failure instanceof ApiError && failure.status === 502)
    return 'The Bible service can’t be reached right now. Please try again in a moment.';
  if (failure instanceof ApiError && failure.status === 404)
    return 'That passage couldn’t be found.';
  if (failure instanceof ApiError && failure.status === 400) return 'That isn’t a valid passage.';
  return errorMessage(failure, fallback);
}
