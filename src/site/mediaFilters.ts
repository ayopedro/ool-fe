import type { RecordingFilters } from '../content/recordings';

export type MediaFilterValues = Omit<RecordingFilters, 'query'>;

export const noFilters: MediaFilterValues = { format: '', category: '', speaker: '', series: '' };
