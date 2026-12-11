import { useState } from 'react';
import { Search } from 'lucide-react';
import { DIFFICULTY_LABELS } from '../api/trivia';
import type { TriviaDifficulty } from '../api/trivia';

export type TriviaFilterValues = {
  search: string;
  difficulty: TriviaDifficulty | '';
  active: 'true' | 'false' | '';
};

export function TriviaFilters({
  filters,
  filter,
}: {
  filters: TriviaFilterValues;
  filter: (change: Partial<TriviaFilterValues>) => void;
}) {
  const [draft, setDraft] = useState(filters.search);
  return (
    <form
      className="admin-table-tools"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        filter({ search: draft.trim() });
      }}
    >
      <label>
        Search
        <span className="trivia-search">
          <input
            type="search"
            value={draft}
            placeholder="Words or a book, e.g. Ruth"
            onChange={(event) => setDraft(event.target.value)}
          />
          <button className="admin-outline-button" type="submit">
            <Search size={15} aria-hidden="true" />
            Search
          </button>
        </span>
      </label>
      <label>
        Difficulty
        <select
          value={filters.difficulty}
          onChange={(event) =>
            filter({ difficulty: event.target.value as TriviaFilterValues['difficulty'] })
          }
        >
          <option value="">All</option>
          {(Object.keys(DIFFICULTY_LABELS) as TriviaDifficulty[]).map((level) => (
            <option key={level} value={level}>
              {DIFFICULTY_LABELS[level]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Status
        <select
          value={filters.active}
          onChange={(event) =>
            filter({ active: event.target.value as TriviaFilterValues['active'] })
          }
        >
          <option value="">All</option>
          <option value="true">In use</option>
          <option value="false">Retired</option>
        </select>
      </label>
    </form>
  );
}
