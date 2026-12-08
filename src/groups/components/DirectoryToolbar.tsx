import { Search } from 'lucide-react';
import type { DirectoryKind } from '../../content/directory';
import { accessFilters } from '../accessFilters';

export type AccessFilter = (typeof accessFilters)[number]['value'];

export function DirectoryToolbar({
  kind,
  query,
  onQuery: setQuery,
  filters: availableFilters,
  access,
  onAccess: setAccess,
  count,
}: {
  kind: DirectoryKind;
  query: string;
  onQuery: (query: string) => void;
  filters: (typeof accessFilters)[number][];
  access: AccessFilter;
  onAccess: (access: AccessFilter) => void;
  count: number;
}) {
  const departments = kind === 'departments';
  const noun = departments ? 'department' : 'group';
  return (
    <div className="directory-toolbar">
      <label className="directory-search">
        <span className="sr-only">Search {kind}</span>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search ${kind}`}
        />
      </label>
      {!departments && availableFilters.length > 2 && (
        <div className="directory-filters" role="group" aria-label="Filter by membership">
          {availableFilters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={access === filter.value}
              onClick={() => setAccess(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      )}
      <p className="directory-count" role="status">
        {count} {count === 1 ? noun : `${noun}s`}
      </p>
    </div>
  );
}
