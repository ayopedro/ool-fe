import { useForm } from 'react-hook-form';
import { Search } from 'lucide-react';

/** Search children by their own or a parent's name. */
export function ChildSearch({ onSearch }: { onSearch: (term: string) => void }) {
  const form = useForm<{ search: string }>({ defaultValues: { search: '' } });
  return (
    <form
      className="access-search-bar"
      role="search"
      onSubmit={form.handleSubmit(({ search }) => onSearch(search.trim()))}
    >
      <label className="access-search-field">
        <span className="sr-only">Search by child or parent name</span>
        <Search size={18} aria-hidden="true" />
        <input
          {...form.register('search')}
          type="search"
          maxLength={100}
          placeholder="Search by child or parent name"
        />
      </label>
    </form>
  );
}
