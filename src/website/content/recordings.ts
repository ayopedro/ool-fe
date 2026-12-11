import type { Entry } from '../../common/content/schema';

export const RECORDING_CATEGORIES: Record<string, string> = {
  sermon: 'Sunday sermon',
  'bible-study': 'Bible study',
  prayer: 'Prayer',
  special: 'Special service',
  other: 'Other',
};

/** A Sanity file URL that downloads instead of playing, with a tidy file name. */
export function downloadUrl(url: string, title: string, kind: 'audio' | 'video') {
  const name = `${
    title
      .replace(/[^\w\s-]+/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase() || 'recording'
  }-${kind}`;
  return `${url}${url.includes('?') ? '&' : '?'}dl=${encodeURIComponent(name)}`;
}

export type RecordingFilters = {
  query: string;
  format: '' | 'audio' | 'video';
  category: string;
  speaker: string;
  series: string;
};

export function filterRecordings(recordings: Entry[], filters: RecordingFilters) {
  const search = filters.query.trim().toLocaleLowerCase();
  return recordings.filter(
    (item) =>
      (!search ||
        `${item.title} ${item.description} ${item.speaker} ${item.series}`
          .toLocaleLowerCase()
          .includes(search)) &&
      (!filters.format ||
        (filters.format === 'audio'
          ? Boolean(item.audioUrl)
          : Boolean(item.videoUrl || item.url))) &&
      (!filters.category || item.category === filters.category) &&
      (!filters.speaker || item.speaker === filters.speaker) &&
      (!filters.series || item.series === filters.series),
  );
}

/** Distinct, sorted values of a field, for the filter menus. */
export function optionsFor(recordings: Entry[], key: 'speaker' | 'series' | 'category') {
  return [...new Set(recordings.map((item) => item[key]).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}
