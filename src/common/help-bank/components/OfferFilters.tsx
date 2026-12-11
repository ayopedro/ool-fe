import { Search } from 'lucide-react';
import type { HelpBankState } from '../useHelpBank';

/** Category buttons and the search box above the offers. */
export function OfferFilters({ state }: { state: HelpBankState }) {
  const { categories, category, setCategory } = state;
  return (
    <div className="help-bank-toolbar">
      <div className="directory-filters" role="group" aria-label="Filter by category">
        {[
          { name: '', count: categories.reduce((sum, item) => sum + item.count, 0) },
          ...categories,
        ].map((item) => (
          <button
            key={item.name || 'all'}
            type="button"
            aria-pressed={category === item.name}
            onClick={() => {
              if (category !== item.name) setCategory(item.name);
            }}
          >
            {item.name || 'Everything'}
            {categories.length > 0 && <span className="help-filter-count">{item.count}</span>}
          </button>
        ))}
      </div>
      <label className="directory-search">
        <span className="sr-only">Search offers</span>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={state.query}
          onChange={(event) => state.setQuery(event.target.value)}
          placeholder="Search offers or areas"
        />
      </label>
    </div>
  );
}
