import { useState } from 'react';
import type { FormEvent } from 'react';

/** Search by area; the area only changes when the search is submitted or cleared. */
export function FellowshipSearch({
  area,
  onArea: setArea,
}: {
  area: string;
  onArea: (area: string) => void;
}) {
  const [search, setSearch] = useState(area);

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setArea(search.trim());
  }

  return (
    <form className="fellowship-search" onSubmit={submitSearch}>
      <label htmlFor="fellowship-area">Search by area</label>
      <div>
        <input
          id="fellowship-area"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Enter a neighbourhood or town"
        />
        <button className="btn" type="submit">
          Search
        </button>
        {area && (
          <button
            className="fellowship-clear"
            type="button"
            onClick={() => {
              setSearch('');
              setArea('');
            }}
          >
            Clear
          </button>
        )}
      </div>
      {area && <p className="fellowship-search-caption">Showing fellowships near “{area}”.</p>}
    </form>
  );
}
