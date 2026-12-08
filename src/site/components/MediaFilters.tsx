import { Headphones, PlayCircle } from 'lucide-react';
import { RECORDING_CATEGORIES } from '../../content/recordings';
import { noFilters, type MediaFilterValues } from '../mediaFilters';

type Props = {
  query: string;
  onQuery: (query: string) => void;
  filters: MediaFilterValues;
  onFilters: (filters: MediaFilterValues) => void;
  /** Whether there are recordings to filter at all. */
  hasRecordings: boolean;
  categories: string[];
  speakers: string[];
  series: string[];
};

/** Searching messages, and narrowing recordings by format, type, speaker and series. */
export function MediaFilters({
  query,
  onQuery,
  filters,
  onFilters,
  hasRecordings,
  categories,
  speakers,
  series,
}: Props) {
  const filtered = Boolean(filters.format || filters.category || filters.speaker || filters.series);
  const setFilter = (key: keyof MediaFilterValues, value: string) =>
    onFilters({ ...filters, [key]: value });
  return (
    <div className="media-filters">
      <label className="media-search">
        Search messages
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search by title, speaker or topic"
        />
      </label>
      {hasRecordings && (
        <>
          <div className="media-format" role="group" aria-label="Show">
            {(
              [
                ['', 'Everything'],
                ['audio', 'Audio'],
                ['video', 'Video'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={label}
                type="button"
                aria-pressed={filters.format === value}
                onClick={() => setFilter('format', value)}
              >
                {value === 'audio' ? (
                  <Headphones size={15} aria-hidden="true" />
                ) : value === 'video' ? (
                  <PlayCircle size={15} aria-hidden="true" />
                ) : null}
                {label}
              </button>
            ))}
          </div>
          {categories.length > 1 && (
            <label>
              Type
              <select
                value={filters.category}
                onChange={(event) => setFilter('category', event.target.value)}
              >
                <option value="">All types</option>
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {RECORDING_CATEGORIES[value] ?? value}
                  </option>
                ))}
              </select>
            </label>
          )}
          {speakers.length > 1 && (
            <label>
              Speaker
              <select
                value={filters.speaker}
                onChange={(event) => setFilter('speaker', event.target.value)}
              >
                <option value="">All speakers</option>
                {speakers.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          )}
          {series.length > 0 && (
            <label>
              Series
              <select
                value={filters.series}
                onChange={(event) => setFilter('series', event.target.value)}
              >
                <option value="">All series</option>
                {series.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          )}
          {filtered && (
            <button className="media-clear" type="button" onClick={() => onFilters(noFilters)}>
              Clear filters
            </button>
          )}
        </>
      )}
    </div>
  );
}
